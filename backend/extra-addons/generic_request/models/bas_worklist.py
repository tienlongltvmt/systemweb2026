from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


# TODO: Deprecated - need to remove this class model
class BasWorklist(models.Model):
    _name = "bas.worklist"
    _description = 'Bas Worklist'
    _inherit = [
        'mail.thread',
        'mail.activity.mixin',
    ]

    name = fields.Char(string='Name', required=True)
    code = fields.Char(string='Code', required=True)
    request_type_ids = fields.Many2many('request.type', 'worklist_request_type_rel', 'worklist_id', 'request_type_id', required=False, string='Request Type')
    line_ids = fields.One2many('bas.worklist.line', 'worklist_id')
    # time_active = fields.Date(string="Time active")
    from_active = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    to_active = fields.Date(string="To active", default="9998-12-31")
    active = fields.Boolean(default=True, index=True)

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
            if len(self.env['bas.worklist'].search([('code', '=', line.code)])) > 1:
                raise ValidationError(_("Code must be unique."))


class BasWorklistLine(models.Model):
    _name = "bas.worklist.line"
    _description = 'Bas Worklist Line'

    name = fields.Char(string='Worklist Name', required=True)
    code = fields.Char(string='Code', required=True)
    worklist_id = fields.Many2one('bas.worklist')
    result = fields.Char(string='Worklist Result')
    completed = fields.Boolean(default=False, string="Completed")

