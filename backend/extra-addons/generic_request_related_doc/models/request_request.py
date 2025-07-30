from odoo import models, fields, api


class RequestRequest(models.Model):
    _inherit = "request.request"

    related_doc_ids = fields.One2many(
        'request.related.document', 'request_id', string='Documents')
    related_docs_count = fields.Integer(
        compute='_compute_related_docs', string='Documents Count')
    related_doc_search = fields.Char(
        store=False, search='_search_related_doc')

    @api.depends('related_doc_ids')
    def _compute_related_docs(self):
        for rec in self:
            rec.related_docs_count = len(rec.related_doc_ids)

    def _search_related_doc(self, operator, value):
        try:
            doc_type_id, doc_id = value.split(',')
            doc_type_id, doc_id = int(doc_type_id), int(doc_id)
        except (TypeError, ValueError, AttributeError):
            return []
        related_docs = self.env['request.related.document'].search([
            ('doc_type_id', '=', doc_type_id),
            ('doc_id', '=', doc_id),
        ])
        return [('id', 'in', related_docs.mapped('request_id').ids)]
