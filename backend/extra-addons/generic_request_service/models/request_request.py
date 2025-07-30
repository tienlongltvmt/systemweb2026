import json
import logging

from odoo import models, fields, api
from odoo.osv import expression

from odoo.addons.generic_request.models.request_request import (
    TRACK_FIELD_CHANGES,
    KANBAN_READONLY_FIELDS,
)
from odoo.addons.generic_mixin import post_write

_logger = logging.getLogger(__name__)

KANBAN_READONLY_FIELDS.update(['service_id', 'service_level_id'])
TRACK_FIELD_CHANGES.update(['service_id', 'service_level_id'])


class RequestRequest(models.Model):
    _inherit = 'request.request'

    service_id = fields.Many2one(
        'generic.service', string='Service', ondelete='restrict',
        help="Service of request")
    service_level_id = fields.Many2one(
        'generic.service.level', ondelete='restrict',
        string='Service Level', readonly=True,
        help="Service of request. Used to compute SLA for request.")
    can_change_service = fields.Boolean(
        compute='_compute_can_change_service', readonly=True, store=False)

    service_id_domain = fields.Text(
        compute='_compute_service_id_domain', readonly=True, store=False,
        help='Technical field to provide domain to filter available '
             'request services in view.')

    def _get_service_id_domain(self):
        """ This method must return domain for 'service_id' field in request.
            This method could be overridden in other addons.

            Also, if new dependency added to domain, then such dependency have
            to be added also to _compute_service_id_domain method.
        """
        self.ensure_one()
        if not self.is_new_request:
            return [('request_type_ids', '=', self.type_id.id)]
        return []

    @api.depends('is_new_request', 'type_id', 'category_id')
    def _compute_service_id_domain(self):
        """ Compute domain for service_id field in request and encode it as
            json string.

            Later this domain will be handled in name_search method of
            Generic Service model.
        """
        for record in self:
            record.service_id_domain = json.dumps(
                record._get_service_id_domain())

    def _hook_can_change_service(self):
        self.ensure_one()
        return self.stage_id == self.sudo().type_id.start_stage_id

    @api.depends('type_id', 'type_id.start_stage_id', 'stage_id')
    def _compute_can_change_service(self):
        for record in self:
            record.can_change_service = record._hook_can_change_service()

    @classmethod
    def _get_service_level_dependency_fields(cls):
        """ Return list of fields that have to trigger service level
            recomputation.
            Could be extended by other addons
        """
        return ['author_id', 'partner_id']

    @classmethod
    def _init_constraints_onchanges(cls):
        # Overloading this method to dinamically create onchange handler with
        # dynamically computed fields. This is required to be able to add
        # dependency fields in other addons.
        cls._onchange_update_service_level._onchange = tuple(
            cls._get_service_level_dependency_fields())
        return super(RequestRequest, cls)._init_constraints_onchanges()

    def _onchange_update_service_level(self):
        self.service_level_id = self._get_service_level()

    @api.onchange('category_id', 'type_id', 'service_id', 'is_new_request')
    def _onchange_category_type(self):
        res = super(RequestRequest, self)._onchange_category_type()
        # if self.category_id and self.service_id:
        #     if self.service_id not in self.category_id.service_ids:
        #         self.category_id = False
        # elif self.category_id and not self.service_id:
        #     if self.category_id.service_ids:
        #         self.category_id = False

        domain = res.get('domain', {})
        # if self.service_id and self.is_new_request:
        #     if self.type_id not in self.service_id.request_type_ids:
        #         # Clean up type only if self is not saved to database
        #         self.type_id = None

        if self.service_id:
            if domain.get('type_id', False):
                domain['type_id'] = expression.AND([
                    domain['type_id'], [('service_ids', '=', self.service_id.id)]
                ])
            else:
                domain['type_id'] = [('service_ids', '=', self.service_id.id)]
            # domain['category_id'] = expression.AND([
            #     domain['category_id'],
            #     [('service_ids', '=', self.service_id.id)],
            # ])
        else:
            if domain.get('type_id', False):
                domain['type_id'] = expression.AND([
                    domain['type_id'], [('service_ids', '=', False)]
                ])
            else:
                domain['type_id'] = [('service_ids', '=', False)]
            # domain['category_id'] = expression.AND([
            #     domain['category_id'], [('service_ids', '=', False)],
            # ])

        return res

    def _get_service_level(self):
        """ Get service level for this request
        """
        self.ensure_one()
        if self.partner_id:
            return self.partner_id.service_level_id
        return self.author_id.service_level_id

    @api.model
    def create(self, vals):
        request = super(RequestRequest, self).create(vals)
        request.service_level_id = request._get_service_level()
        return request

    @post_write('author_id', 'partner_id')
    def _update_service_level_on_write(self, changes):
        self.service_level_id = self._get_service_level()
