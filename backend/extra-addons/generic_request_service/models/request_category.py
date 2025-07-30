from odoo import models, fields, api


class RequestCategory(models.Model):
    _inherit = 'request.category'

    service_ids = fields.Many2many(
        'generic.service', 'service_category_rel',
        'category_id', 'service_id', string='Services')

    @api.depends('name', 'code')
    def name_get(self):
        res = []
        for record in self:
            value = '[' + (record.code or '') + ']' + ' ' + (record.name or '')
            res.append((record.id, value))
        return res
