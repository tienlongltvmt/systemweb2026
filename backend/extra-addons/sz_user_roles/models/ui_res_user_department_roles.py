# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class ResUserDepartmentRoles(models.Model):
    _inherit = 'res.user.department_roles'
    _name = 'ui.res.user.department_roles'
    _description = 'Cấu hình giao diện nhóm quyền theo phòng ban kiêm nghiệm'