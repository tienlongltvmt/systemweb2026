import logging

from odoo import api, fields, models, _, exceptions

_logger = logging.getLogger(__name__)


# TODO: Deprecated - need to remove
class RequestField(models.Model):
    _name = "request.field"
    _inherit = [
        'generic.mixin.name_with_code',
    ]
    _order = "sequence"
    _description = "Request Field"

    # Defined in generic.mixin.name_with_code
    name = fields.Char()
    code = fields.Char(help="System field name, not translateble, ASCII-only")

    sequence = fields.Integer(default=5, index=True)
    mandatory = fields.Boolean(index=True)
    default = fields.Char()
    request_type_id = fields.Many2one(
        'request.type', 'Request Type', ondelete='cascade',
        required=True, index=True)
    category_ids = fields.Many2many(
        'request.category', 'request_field_request_category_rel',
        string='Request Categories', index=True)
    position = fields.Selection(selection=[
        ('before', 'Before request text'),
        ('after', 'After request text')], default='before', required=True)
    grid_classes = fields.Char(
        default='col-md-4',
        help="You can use bootstrap grid classes, "
             "that could be applied to this field")
    active = fields.Boolean(default=True, index=True)

    _sql_constraints = [
        ('name_uniq',
         'UNIQUE (request_type_id, name)',
         'Field name must be unique.'),
        ('code_uniq',
         'UNIQUE (request_type_id, code)',
         'Field code must be unique.'),
    ]

    @api.constrains('category_ids')
    def _check_category_in_request_type_category(self):
        for rec in self:
            fields_categ = rec.category_ids
            type_request_categ = rec.request_type_id.category_ids
            if not fields_categ <= type_request_categ:
                excepted_category = (
                    fields_categ - type_request_categ
                ).mapped('display_name')
                raise exceptions.ValidationError(
                    _("The request categories %s used in the '%s' field"
                      " do not belong to the categories allowed for"
                      " the request type '%s'.") % (excepted_category,
                                                    rec.name,
                                                    rec.request_type_id.name))

    def name_get(self):
        res = []
        for rec in self:
            res += [(
                rec.id,
                "%s (%s)" % (rec.sudo().request_type_id.name, rec.name)
            )]
        return res
