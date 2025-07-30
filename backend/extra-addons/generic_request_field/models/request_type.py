import logging

from odoo import models, fields, api, _, exceptions

_logger = logging.getLogger(__name__)


# TODO: Deprecated - need to remove
class RequestType(models.Model):
    _inherit = 'request.type'

    field_ids = fields.One2many(
        'request.field', 'request_type_id', string='Fields', copy=True)
    field_count = fields.Integer(compute='_compute_field_count')

    @api.depends('field_ids')
    def _compute_field_count(self):
        for rec in self:
            rec.field_count = len(rec.field_ids)

    @api.constrains('category_ids')
    def _check_category_in_field_category(self):
        for rec in self:
            type_request_categ = rec.category_ids
            fields_categ = rec.mapped('field_ids.category_ids')
            if not fields_categ <= type_request_categ:
                excepted_category = (
                    fields_categ - type_request_categ
                ).mapped('display_name')
                raise exceptions.ValidationError(
                    _("The request categories %s used in the request fields"
                      " do not belong to the categories allowed"
                      " for the request type '%s'.") % (excepted_category,
                                                        rec.name))

    def _get_request_fields(self, search_context):
        category = search_context.get('category')
        if not category:
            category = self.env['request.category'].browse()
        return self.field_ids.filtered(
            lambda f: not f.category_ids or category in f.category_ids)
