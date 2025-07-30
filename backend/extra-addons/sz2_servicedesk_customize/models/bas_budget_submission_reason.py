# -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class BudgetSubmissionReason(models.Model):
    _name = 'budget.submission.reason'
    _description = "Budget submission reason"
    _order = 'id desc'

    name = fields.Char(string="Budget Submission Reason", required=True)
    # from_active = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    # to_active = fields.Date(string="To active", default="9998-12-31")
    active = fields.Boolean(default=True, index=True)

    # @api.constrains('from_active', 'to_active')
    # def _from_active_lower_to_active(self):
    #     if self.from_active > self.to_active:
    #         raise ValidationError(_("The from active must be lower than to active."))
    #     if self.to_active < fields.Date.today():
    #         raise ValidationError(_("The to active must be greater than to day."))