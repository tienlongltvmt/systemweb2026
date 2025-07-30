from odoo import models, fields, api


class RequestField(models.Model):
    _inherit = "request.field"

    website_name = fields.Char(
        compute='_compute_website_name', readonly=True,
        help='Name of field in website form. Based on field code. '
             'This is helper field to simplify code that will process '
             'request fields on website.')

    @api.depends('code')
    def _compute_website_name(self):
        for record in self:
            record.website_name = "request_field_%s_%d" % (
                record.code.lower(), record.id)
