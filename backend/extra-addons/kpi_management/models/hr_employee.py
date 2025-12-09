# -*- coding:utf-8 -*-
from odoo import fields, models, api


class HrEmployee(models.Model):
    _inherit = "hr.employee"

    working_hours_type = fields.Selection(
        selection=[('ew', 'EW'), ('ewh', 'EWH')],
        string='Loại thời gian làm việc')
    employee_factor = fields.Float(string="Hệ số nhân sự", default=1)


class HrEmployeeBase(models.AbstractModel):
    _inherit = "hr.employee.base"

    working_hours_type = fields.Selection(
        selection=[('ew', 'EW'), ('ewh', 'EWH')],
        string='Loại thời gian làm việc')
    employee_factor = fields.Float(string="Hệ số nhân sự", default=1)
