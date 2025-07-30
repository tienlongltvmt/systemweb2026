from odoo import models, fields, api, _


class ResUsers(models.Model):
    _inherit = "res.users"

    _response_fields = ['id', 'name', 'department_id', 'employee_id']

    project_ids = fields.Many2many('bas.project.management', 'bas_project_employee', 'user_id', 'project_management_id',
                                   readonly=True, copy=False)


class HrEmployee(models.Model):
    _inherit = "hr.employee"

    _response_fields = ['id', 'name', 'work_email']

