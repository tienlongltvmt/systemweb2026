from odoo import models, api, fields, _
from odoo.exceptions import ValidationError
import datetime
import pytz
import os
import base64
from odoo import addons
import logging

_logger = logging.getLogger(__name__ + ' [SYNC EMPLOYEE]')
EMPLOYEE_TRACKING_FIELDS = ['active', 'employee_position_ids']


class HrEmployeePosition(models.Model):
    _inherit = "hr.employee.position"

    def _get_published_model_action(self):
        published_model_action = super(HrEmployeePosition, self)._get_published_model_action()
        published_model_action.extend([
            'get_user_avatar_by_employee_code'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(HrEmployeePosition, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_user_avatar_by_employee_code': ['sz2_servicedesk_customize.res_permissions_request_general']
        })
        return published_action_permissions

    @api.model
    def create(self, vals):
        res = super(HrEmployeePosition, self).create(vals)
        res.create_assignment_rule_code()
        return res

    def write(self, vals):
        res = super(HrEmployeePosition, self).write(vals)
        for rec in self:
            rec.create_assignment_rule_code()
        return res

    def unlink(self):
        for rec in self:
            self.env['assignment.rule.code'].search([('department_id', '=', rec.department_id.id),
                                                     ('employee_id', '=', rec.employee_id.id),
                                                     '|', ('active', '=', True),
                                                     ('active', '=', False)]).unlink()
        return super().unlink()

    def create_assignment_rule_code(self):
    # Xét theo từng position của nhân viên để tránh lọt mất trường hợp kiêm nhiệm nhiều chức vụ
        _logger.info('Start create_assignment_rule_code for employee_position, employee_code ===' + self.employee_code)
        rule_obj = self.env['assignment.rule.code']
        # Theo yêu cầu mới thì thêm cả điều kiện:
        # Buộc phải có cả 3 thuộc tính: employee_id, department_id, job_id mới tạo
        if self.employee_id and self.department_id and self.job_id:
            already_exist_rule = rule_obj.search([('department_id', '=', self.department_id.id),
                                                   ('employee_id', '=', self.employee_id.id),
                                                   ('prefix_code', '=', self.job_id.code),
                                                   '|', ('active', '=', True),
                                                   ('active', '=', False)], limit=1)
            if not already_exist_rule:
                # Tìm mã tuần tự lớn nhất của job_code
                a_r_c = rule_obj.search([('prefix_code', '=', self.job_id.code), ('stt', '!=', False),
                                         '|', ('active', '=', True), ('active', '=', False)
                                         ], order='stt DESC', limit=1)

                sequence = a_r_c.stt + 1 if a_r_c else 1
                code = f'{self.job_id.code}_{sequence}'
                vals = {
                    'code': code,
                    'stt': sequence,
                    'prefix_code': self.job_id.code,
                    'department_id': self.department_id.id,
                    'employee_id': self.employee_id.id,
                    'employee_position_id': self.id
                }
                already_exist_rule = rule_obj.create(vals)
            is_active = True
            # Nếu 1 trong 3 điều kiện k thóa mãi => Inactive
            if self.employee_status != '3' \
                or not self.job_id.active \
                    or not self.department_id.active:
                is_active = False
                _logger.info(
                    'Inactive create_assignment_rule_code for employee_position, employee_code ===' + self.employee_code)
            already_exist_rule.write({
                'employee_position_id': self.id,
                'active': is_active
            })
            _logger.info(
                'Done create_assignment_rule_code for employee_position, employee_code ===' + self.employee_code)
        else:
            _logger.info('Error create_assignment_rule_code for employee_position, employee_code ===',
                         self.employee_code, 'not enough information (employee_id/department_id/job_id) to create')


    def get_user_avatar_by_employee_code(self, employee_code):
        if not isinstance(employee_code, str):
            employee_code = str(employee_code)

        if len(employee_code) != 8:
            raise ValidationError(_('The Length Of The Employee Code Must Equal 8!'))

        employee = self.env['hr.employee.position'].sudo().search([('employee_code', '=', employee_code)], limit=1)
        if not employee:
            return ValidationError(_('Can Not Find Employee In System!'))

        user = employee.employee_id.user_id
        if not user:
            return ValidationError(_('Can Not Find User In System!'))

        return user.get_avatar_url()


class HrEmployee(models.Model):
    _inherit = 'hr.employee'

    def _get_permission_department(self):
        user = self.env.user
        department_ids = []

        if user.has_permission("sz2_servicedesk_customize.res_permissions_request_access_child_department_request"):

            department_ids += [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids

        elif user.has_permission("sz2_servicedesk_customize.res_permissions_request_access_department_request") or user.has_permission(
                "sz2_servicedesk_customize.res_permissions_request_general"):
            department_ids += [self.env.user.current_department_id.id]

        return department_ids

