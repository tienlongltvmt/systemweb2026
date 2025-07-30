from odoo import models, fields, api
# TODO: Deprecated - Need to remove


class BasWorklistLine(models.Model):
    _inherit = "bas.worklist.line"

    # request_id = fields.Many2one('request.request', string='Request')
