from odoo import models, fields, api


class RequestRequest(models.Model):
    _inherit = 'request.request'

    schedule_id = fields.Many2one('request.schedule')
