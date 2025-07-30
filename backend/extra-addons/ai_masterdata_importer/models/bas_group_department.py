# -*- coding: utf-8 -*-

from odoo import models, _


class BasGroupDepartment(models.Model):
    _inherit = "bas.group.department"

    # chọn phòng ban phân quyền để truy cập
    # Inherit from bas_group_department in module sz2_mobile_app_api
    def post_concurrently_department(self, user, group_department_id):
        group_department_obj = self.env['bas.group.department'].search([('id', '=', group_department_id)])
        if not group_department_obj:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm thấy thông tin phòng ban được phân quyền!'),
            }
            return return_data
        try:
            # write phong ban phân quyền dưới BE = phòng ban chọn trên FE
            user_group = self.env['res.users'].search([('id', '=', group_department_obj.user_id.id)])
            if user_group.id != user.id:
                return_data = {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Lựa chọn phòng ban thất bại!'),
                }
                return return_data
            user_group.sudo().write({'user_department_id': group_department_obj.department_id.id})

            if group_department_obj.group_id.id == self.env.ref('sz2_servicedesk_customize.bas_group_expert').id:
                flag_position = 0
            elif group_department_obj.group_id.id == self.env.ref(
                    'sz2_servicedesk_customize.bas_group_department_manager').id:
                flag_position = 1
            else:
                flag_position = -1

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lựa chọn phòng ban thành công!'),
                'name': group_department_obj.user_id.name or '',
                'login': group_department_obj.user_id.login or '',
                'uid': group_department_obj.user_id.id or -1,
                'department_id': group_department_obj.department_id.id if group_department_obj.department_id else -1,
                'department_name': group_department_obj.department_id.name or '',
                'flag_position': flag_position,
                'service_id': group_department_obj.department_id.service_ids[
                    0].id if group_department_obj.department_id.service_ids else '',
                'service_name': group_department_obj.department_id.service_ids[
                    0].name if group_department_obj.department_id.service_ids else '',
                'position': {
                    'employee_id': group_department_obj.user_id.employee_id.id,
                    'employee_potision': group_department_obj.user_id.employee_id.job_title
                }
            }
        except Exception as e:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Lựa chọn phòng ban không thành công!'),
            }

        return return_data
