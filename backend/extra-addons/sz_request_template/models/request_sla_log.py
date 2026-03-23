from odoo import models, fields, api


class RequestSlaLog(models.Model):
    _inherit = 'request.sla.log'

    template_id = fields.Many2one(
        'request.template', ondelete='cascade')
