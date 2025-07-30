# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class ResUserDepartmentRoles(models.Model):
    _inherit = 'res.user.department_roles'

    position_employee_id = fields.Many2one('hr.employee.position', string='Position Employee')
