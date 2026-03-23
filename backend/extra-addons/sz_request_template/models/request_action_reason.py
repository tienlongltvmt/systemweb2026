from odoo import models, fields, api, tools, _, exceptions, SUPERUSER_ID

class RequestActionReason(models.Model):
    _inherit = "request.action.reason"

    template_id = fields.Many2one('request.template', string='Mã template công việc')
