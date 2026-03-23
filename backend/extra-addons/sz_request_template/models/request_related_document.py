from odoo import models, fields, api


class RequestRelatedDocument(models.Model):
    _inherit = 'request.related.document'

    template_id = fields.Many2one(
        'request.template', string='Request Template',
        index=True, ondelete='cascade')
