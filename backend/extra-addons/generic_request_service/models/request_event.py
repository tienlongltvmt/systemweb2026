from odoo import models, fields


class RequestEvent(models.Model):
    _inherit = 'request.event'

    old_service_id = fields.Many2one('generic.service', readonly=True)
    new_service_id = fields.Many2one('generic.service', readonly=True)
