# Created by trananhdung on 12/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class HrEmployee(models.Model):
    _inherit = 'hr.employee'

    delegate_detail_ids = fields.One2many(comodel_name='voc.delegate.detail',
                                          inverse_name='confirmed_employee_id',
                                          string=_('Delegation Info'))

    def _is_important_delegate(self, department):
        """
        TODO: implement this logic in submodule
        @param department: hr.department()
        @return:
        """
        self.ensure_one()
        return False

    def _is_delegate(self, department):
        """
        TODO: implement this logic in submodule
        @param department: hr.department()
        @return:
        """
        self.ensure_one()
        return False
