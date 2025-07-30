from odoo import models, fields, api,_
from odoo.exceptions import ValidationError

# TODO: Deprecated - Need to remove
#       bas.deliverables & bas.deliverables.line


class BasDeliverables(models.Model):
    _name = "bas.deliverables"
    _description = 'Bas Deliverables'
    _inherit = [
        'mail.thread',
        'mail.activity.mixin',
    ]

    name = fields.Char(string='Name', required=True)
    code = fields.Char(string='Code', required=True)
    bas_worklist_ids = fields.Many2many('bas.worklist', 'bas_deliverables_worklist_ref', 'deliverables_id', 'worklist_id', required=True, string='Worklist')
    line_ids = fields.One2many('bas.deliverables.line', 'deliverables_id')
    # time_active = fields.Date(string="Time active")
    from_active = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    to_active = fields.Date(string="To active", default="9998-12-31")
    active = fields.Boolean(default=True, index=True)
    request_type_ids = fields.Many2many('request.type', 'deliverables_request_type_rel', 'deliverables_id', 'request_type_id', required=False, string='Request Type')

    @api.depends('name', 'code')
    def name_get(self):
        res = []
        for record in self:
            value = '[' + (record.code or '') + ']' + ' ' + (record.name or '')
            res.append((record.id, value))
        return res

    @api.constrains('from_active', 'to_active')
    def _from_active_lower_to_active(self):
        if self.from_active > self.to_active:
            raise ValidationError(_("The from active must be lower than to active."))
        if self.to_active < fields.Date.today():
            raise ValidationError(_("The to active must be greater than to day."))

    @api.constrains('code')
    def _check_unique_code(self):
        for line in self:
            if len(self.env['bas.deliverables'].search([('code', '=', line.code)])) > 1:
                raise ValidationError(_("Code must be unique."))


class BasDeliverablesLine(models.Model):
    _name = "bas.deliverables.line"
    _description = 'Bas Deliverables Line'

    name = fields.Char(string='Deliverables Line Name', required=True)
    code = fields.Char(string='Code', required=True)
    deliverables_id = fields.Many2one('bas.deliverables')
    result = fields.Char(string='Result')
    require_complete = fields.Boolean(string='Require Complete', default=False)
    completed = fields.Boolean(string='Completed', default=False)

