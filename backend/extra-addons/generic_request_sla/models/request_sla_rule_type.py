from odoo import fields, models


# TODO: DELETE
class RequestSlaRuleType(models.Model):
    _name = 'request.sla.rule.type'
    _inherit = [
        'mail.thread',
        'generic.mixin.name_with_code',
        'generic.mixin.uniq_name_code',
    ]
    _description = 'Request SLA rule type'

    # Defined in generic.mixin.name_with_code
    name = fields.Char(tracking=True)
    code = fields.Char(tracking=True)

    description = fields.Text(translate=True)
    active = fields.Boolean(index=True, default=True)
