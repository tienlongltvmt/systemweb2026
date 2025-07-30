# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class HrJob(models.Model):
    _inherit = 'hr.job'

    code = fields.Char(string='Mã', required=True)
    start_date = fields.Date()
    active = fields.Boolean(default=True, index=True)
