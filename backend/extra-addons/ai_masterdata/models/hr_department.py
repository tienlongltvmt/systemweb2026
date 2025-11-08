# Created by trananhdung on 04/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class HrDepartment(models.Model):
    _inherit = 'hr.department'
    _parent_name = 'parent_id'

    org_level_4 = fields.Many2one('hr.department', string="Org level 4", compute="_compute_org_level_4")

    def _compute_org_level_4(self):
        for department in self:
            department.org_level_4 = self.get_org_level_4(department)

    def get_org_level_4(self, department):
        if department.org_level <= 4:
            department.org_level_4 = department
        else:
            department.org_level_4 = self.get_org_level_4(department.parent_id)

        return department.org_level_4

    def get_org_level_3(self, department):
        if department.org_level <= 3:
            org_level_3 = department
        else:
            org_level_3 = self.get_org_level_3(department.parent_id)
        return org_level_3


