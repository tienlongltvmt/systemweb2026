# Created by trananhdung on 29/06/2023
# -*- coding: utf-8 -*-

from odoo import models, api, fields


class DepartmentService(models.Model):
    _name = 'hr.department.service'

    name = fields.Char(string='Name')
    code = fields.Char(string='Code')
    department_id = fields.Many2one(comodel_name='hr.department', string='Department')
    active = fields.Boolean(string='is Active', default=True)

    def _get_general_info(self):
        self.ensure_one()
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code
            # 'name_service': self.name_service,
            # 'code_service': self.code_service,
        }
