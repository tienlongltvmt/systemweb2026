from odoo import fields, models, _


# TODO: Deprecated - need to remove
class RequestFieldValue(models.Model):
    _inherit = "request.field.value"

    template_id = fields.Many2one(
        'request.template', 'Request Template', ondelete='cascade',
        index=True)
