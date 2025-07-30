import logging

from odoo import models, fields

_logger = logging.getLogger(__name__)


class Lead(models.Model):
    _inherit = 'crm.lead'

    request_ids = fields.One2many(
        'request.request',
        'crm_lead_id',
        string='Related requests')  # TODO: Deprecated - need to remove
    request_count = fields.Integer()  # TODO: Deprecated - need to remove

    def _compute_request_count(self):
        for record in self:
            record.request_count = len(record.request_ids)

    def action_view_related_requests(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_request_window',
            context=dict(
                default_author_id=self.partner_id.id,
                default_crm_lead_id=self.id,
            ),
            domain=[('crm_lead_id', '=', self.id)])
