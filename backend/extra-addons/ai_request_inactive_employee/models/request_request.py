# -*- coding: utf-8 -*-

from odoo import models


class RequestRequest(models.Model):
    _inherit = "request.request"

    def get_user_id_status(self):
        self.ensure_one()

        if not self.user_id:
            return {
                'code': 'Null',
                'value': 'Chưa tiếp nhận',
            }

        if not self.user_id.employee_id.active:
            return {
                'code': 'De-Active',
                'value': 'Đã nghỉ',
            }

        if not self.assign_department:
            return {
                'code': 'Active',
                'value': 'Đang hoạt động',
                }

        assign_department_positions = self.user_id.department_role_ids.filtered(
            lambda g: g.department_id.id == self.assign_department.id
        )

        if not assign_department_positions:
            return {
                'code': 'Re-Position',
                'value': 'Điều chuyển',
            }

        return {
            'code': 'Active',
            'value': 'Đang hoạt động',
        }

    def create_subrequests(self):
        sub_requests = super().create_subrequests()
        for sub_request in sub_requests:
            if sub_request.user_id:
                employee = self.env['hr.employee'].search([('user_id', '=', sub_request.user_id.id),
                                                           ('active', '=', False)], limit=1)
                if employee and sub_request.assign_department.manager_id:
                    self.env['bas.push.noti'].action_push_noti(action_type='inactive_employee_assigned',
                                                               res_id=sub_request.id, option=2)
        return sub_requests
