# Created by trananhdung on 13/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class HrEmployee(models.Model):
    _inherit = 'hr.employee'

    def _is_important_delegate(self, department):
        """
        @param department: hr.department()
        @return:
        """
        self.ensure_one()
        if not self.rank:
            return False
        if department.org_level == 4:
            if self.rank == '2A' or self.rank.startswith('1'):
                return True
        if department.org_level == 5:
            if self.rank.startswith('2') or self.rank == '3A':
                return True
        return False

    def _is_delegate(self, department):
        """
        @param department: hr.department()
        @return:
        """
        self.ensure_one()
        if not self.rank:
            return False
        if department.org_level == 4:
            if self.rank in ('2A', '2B'):
                return True
        if department.org_level == 3:
            if self.rank.startswith('2') or self.rank in ('3A', '3B'):
                return True
        return False
