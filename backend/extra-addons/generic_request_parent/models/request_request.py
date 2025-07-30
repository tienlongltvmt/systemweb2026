import logging
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
from odoo.addons.generic_mixin import post_write
from odoo.addons.generic_request.models.request_request import (
    TRACK_FIELD_CHANGES,
)

_logger = logging.getLogger(__name__)

TRACK_FIELD_CHANGES.update(['parent_id'])


class RequestRequest(models.Model):
    _inherit = "request.request"

    _parent_store = True
    _parent_order = 'name'

    parent_id = fields.Many2one(
        'request.request', 'Parent', index=True,
        ondelete='restrict', readonly=True,
        tracking=True,
        help="Parent request")
    parent_path = fields.Char(index=True)
    child_ids = fields.One2many(
        'request.request', 'parent_id', 'Subrequests', readonly=True)
    child_count = fields.Integer(
        'Subrequest Count', compute='_compute_child_count')

    @api.constrains('parent_id')
    def _recursion_constraint(self):
        if not self._check_recursion():
            raise ValidationError(_(
                'Error! You cannot create recursive requests.'))

    @api.depends('child_ids')
    def _compute_child_count(self):
        for rec in self:
            rec.child_count = len(rec.child_ids)

    def action_open_parent(self):
        self.ensure_one()
        return {
            "type": "ir.actions.act_window",
            "res_model": "request.request",
            "name": "Parent Request",
            "view_mode": "form",
            "target": "new",
            "res_id": self.parent_id.id
        }
