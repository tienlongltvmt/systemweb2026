# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class RequestCategory(models.Model):
    _inherit = 'request.category'

    # time_active = fields.Date(string="Time active")
    from_active = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    to_active = fields.Date(string="To active", default="9998-12-31")

    @api.constrains('from_active', 'to_active')
    def _from_active_lower_to_active(self):
        if self.from_active > self.to_active:
            raise ValidationError(_("The from active must be lower than to active."))
        if self.to_active < fields.Date.today():
            raise ValidationError(_("The to active must be greater than to day."))

    @api.constrains('code')
    def _check_unique_code(self):
        for line in self:
            if len(self.env['request.category'].search([('code', '=', line.code)])) > 1:
                raise ValidationError(_("Code must be unique."))