# Created by trananhdung on 31/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
import logging

_logger = logging.getLogger(__name__)


class WizardUserDepartmentPermission(models.TransientModel):
    _name = 'wizard.user.department.permission'
    _description = _('Permit User on Department Wizard')

    def action_apply(self):
        """
        Auto apply default department access right for all users in system
        @return:
        """
        employees = self.env['hr.employee'].search([])
        for emp in employees:
            self._set_default_department_role(emp)

    def _prepare_user_group_department_vals(self, employee):
        """

        @param employee: hr.employee()
        @return:
        """

        return {
            'group_id': self.env.ref('sz2_servicedesk_customize.bas_group_expert').id,
            'department_id': employee.department_id.id,
            'user_id': employee.user_id.id,
            'is_main_department': True
        }

    def _set_default_department_role(self, employee):
        """

        @param employee: hr.employee()
        @return:
        """
        user = employee.user_id
        if not user.id or not user.department_id.id:
            return
        if employee.department_id.id not in user.department_role_ids.mapped('department_id').ids:
            user.department_role_ids.write({'is_main_department': False})
            self.env['bas.group.department'].create(self._prepare_user_group_department_vals(employee))
            _logger.info('Apply department %s for %s successful' % (employee.department_id, user.login))
        if not (user.current_department_id.id and user.current_department_id.id not in user.department_role_ids.mapped('department_id').ids):
            # Using orm is very slow, so we decide to run sql directly, it's make this transaction faster 1000x
            # employee.user_id.current_department_id = employee.department_id

            self.env.cr.execute("""
            UPDATE res_users SET current_department_id = %s WHERE id = %s
            """, (employee.department_id.id, user.id))
            _logger.info('Set default department %s for %s successful' % (employee.department_id, user.login))
