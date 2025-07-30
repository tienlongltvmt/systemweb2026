from odoo import models, fields, api
from odoo.addons.generic_request.models.request_request import (
    AVAILABLE_PRIORITIES,
    AVAILABLE_URGENCIES,
)


class RequestSLARule(models.Model):
    _inherit = 'request.sla.rule'

    priority = fields.Selection(related='request_type_id.default_urgency', store=True, depends=['request_type_id'])


class RequestSLAPriority(models.Model):
    _inherit = 'request.sla.rule.line'

    priority = fields.Selection(selection=AVAILABLE_URGENCIES, required=True, default='1', index=True)

