from odoo import fields, models, api, _

class RequestRating(models.Model):
    _inherit = "request.rating"

    template_id = fields.Many2one('request.template', domain=[('status', '=', 'closed')])
