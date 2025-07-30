# -*- coding:utf-8 -*-

from odoo import fields, models, api, _

class BasGroupDepartmentPP(models.Model):
    _name = 'bas.group.department.pp'

    group_id = fields.Many2one('res.groups', required=True, string="Group")
    department_id = fields.Many2one('hr.department', required=True, string="Department")
    user_id = fields.Many2one('res.users', required=True, string="User")
    is_main_department = fields.Boolean(default=False, string="Main department", readonly=True)
    job_id = fields.Many2one('hr.job', string="Vị trí")
    is_manual = fields.Boolean(default=False, string="Cấu hình tay")
    position_employee_id = fields.Many2one('hr.employee.position', string='Position Employee')
