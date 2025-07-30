from odoo import models, fields


class RequestType(models.Model):
    _inherit = 'request.type'

    service_ids = fields.Many2many(
        'generic.service', 'generic_service_request_type_rel',
        'type_id', 'service_id', string='Service')
