from odoo import models, fields, _


class RequestType(models.Model):
    _inherit = "request.type"

    _response_fields = ['id', 'name', 'code', 'is_fund']

    categ_ids = fields.Many2many(
        'request.category',
        'request_type_category_rel', 'type_id', 'category_id',
        'Loại công việc', required=False, index=True)
    is_fund = fields.Boolean(string=_('Use for Fund Request'), default=False)
    key_topic = fields.Boolean(string=_('Key Topic'), default=False)
