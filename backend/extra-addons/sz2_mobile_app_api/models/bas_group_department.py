# -*- coding: utf-8 -*-
from odoo import models, _


class BasGroupDepartment(models.Model):
    _inherit = "bas.group.department"

    # def get_concurrently_department(self, user=False, is_department_request=False):
    #     try:
    #         list_department = []
    #         departments = self.env['hr.department']
    #         group_department_ids = self.env['bas.group.department'].search([('user_id', '=', user.id)])
    #         if is_department_request and user and group_department_ids:
    #             department_ids = self.env['hr.department']
    #             for line in user.group_department_ids:
    #                 if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
    #                 # if self.env.ref('sz2_request_security.rule_systemz_danhsachnhanvieccuatatcadonviduoi1orglevel') in user.get_rule(line.department_id.id):
    #                     department_ids |= line.department_id
    #             departments = self.env['hr.department'].search([('parent_id', 'in', department_ids.ids)])
    #             group_department_ids = group_department_ids.filtered(lambda l: l.department_id not in departments)
    #
    #         for d in group_department_ids:
    #             if d.group_id.id == self.env.ref('sz2_servicedesk_customize.bas_group_expert').id:
    #                 flag_position = 0
    #             elif d.group_id.id == self.env.ref('sz2_servicedesk_customize.bas_group_department_manager').id:
    #                 flag_position = 1
    #             else:
    #                 flag_position = -1
    #
    #             # if flag_position == -1:
    #             #     return_data = {
    #             #         'RESULT': _('ERROR'),
    #             #         'MESSAGE': _('Cấu hình phân quyền sai!'),
    #             #     }
    #             #     return return_data
    #             val = {
    #                 'group_department_id': d.id or -1,
    #                 'department_id': d.department_id.id if d.department_id else -1,
    #                 'department_name': d.department_id.name or '',
    #                 'position': d.job_id.name or '',
    #                 'flag_position': flag_position
    #             }
    #             list_department.append(val)
    #         if is_department_request:
    #             for r in departments:
    #                 val = {
    #                     'group_department_id': -1,
    #                     'department_id': r.id,
    #                     'department_name': r.name or '',
    #                     'position': '',
    #                     'flag_position': 1
    #                 }
    #                 list_department.append(val)
    #     except Exception as e:
    #         return_data = {
    #             'RESULT': _('ERROR'),
    #             'MESSAGE': _('Lấy danh sách phòng ban được phân quyền không thành công!'),
    #         }
    #         return return_data
    #     if not list_department:
    #         return_data = {
    #             'RESULT': _('ERROR'),
    #             'MESSAGE': _('Bạn chưa được phân quyền cho phòng ban nào!'),
    #             'list': list_department,
    #         }
    #     else:
    #         return_data = {
    #             'RESULT': _('SUCCESS'),
    #             'MESSAGE': _('Lấy danh sách phòng ban được phân quyền thành công!'),
    #             'list': list_department,
    #             'total_record': len(list_department),
    #         }
    #     return return_data
    #
    # # chọn phòng ban phân quyền để truy cập
    # def post_concurrently_department(self, user, group_department_id):
    #     group_department_obj = self.env['bas.group.department'].search([('id', '=', group_department_id)])
    #     if group_department_obj:
    #         try:
    #             # write phong ban phân quyền dưới BE = phòng ban chọn trên FE
    #             user_group = self.env['res.users'].search([('id', '=', group_department_obj.user_id.id)])
    #             if user_group.id != user.id:
    #                 return_data = {
    #                     'RESULT': _('ERROR'),
    #                     'MESSAGE': _('Lựa chọn phòng ban thất bại!'),
    #                 }
    #                 return return_data
    #             user_group.sudo().write({'current_department_id': group_department_obj.department_id.id})
    #
    #             if group_department_obj.group_id.id == self.env.ref('sz2_servicedesk_customize.bas_group_expert').id:
    #                 flag_position = 0
    #             elif group_department_obj.group_id.id == self.env.ref('sz2_servicedesk_customize.bas_group_department_manager').id:
    #                 flag_position = 1
    #             else:
    #                 flag_position = -1
    #
    #             # if flag_position == -1:
    #             #     return_data = {
    #             #         'RESULT': _('ERROR'),
    #             #         'MESSAGE': _('Cấu hình phân quyền sai!'),
    #             #     }
    #             #     return return_data
    #
    #             return_data = {
    #                 'RESULT': _('SUCCESS'),
    #                 'MESSAGE': _('Lựa chọn phòng ban thành công!'),
    #                 'name': group_department_obj.user_id.name or '',
    #                 'login': group_department_obj.user_id.login or '',
    #                 'uid': group_department_obj.user_id.id or -1,
    #                 'department_id': group_department_obj.department_id.id if group_department_obj.department_id else -1,
    #                 'department_name': group_department_obj.department_id.name or '',
    #                 'flag_position': flag_position,
    #                 'service_id': group_department_obj.department_id.service_ids[0].id if group_department_obj.department_id.service_ids else '',
    #                 'service_name': group_department_obj.department_id.service_ids[0].name if group_department_obj.department_id.service_ids else ''
    #             }
    #             return return_data
    #
    #         except Exception as e:
    #             return_data = {
    #                 'RESULT': _('ERROR'),
    #                 'MESSAGE': _('Lựa chọn phòng ban không thành công!'),
    #             }
    #             return return_data
    #
    #     return_data = {
    #         'RESULT': _('ERROR'),
    #         'MESSAGE': _('Không tìm thấy thông tin phòng ban được phân quyền!'),
    #     }
    #     return return_data