# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import requests
from requests.auth import HTTPBasicAuth
from datetime import datetime, timedelta
import json
import logging
import odoo
from psycopg2 import IntegrityError, OperationalError, errorcodes
from odoo.http import request


class BasImportSap(models.Model):
    _name = 'bas.import.sap'
    _description = 'Bas Import Sap'

    name = fields.Char(string='Path', required=True)
    type = fields.Selection([('department', 'Phòng ban'),
                             ('employee', 'Nhân viên')
                             ], string='Loại đồng bộ', default='department', required=True)
    log = fields.Text(copy=False)
    state = fields.Selection([('draft', 'Nháp'),
                              ('exception', 'Lỗi'),
                              ('done', 'Hoàn thành '),
                              ], string='Trạng thái', default='draft', required=True)

    def action_confirm(self):
        raise PermissionError('Chức năng không còn sử dụng!')
        self.ensure_one()

        department_obj = self.env['hr.department'].with_context(active_test=False).sudo()
        hr_job_obj = self.env['hr.job'].with_context(active_test=False).sudo()
        res_users_obj = self.env['res.users'].with_context(active_test=False).sudo()
        employee_obj = self.env['hr.employee'].with_context(active_test=False).sudo()
        bas_obj = self.env['bas.group.department'].with_context(active_test=False).sudo()

        group_hr_manager = self.env.ref('hr.group_hr_manager')
        group_service = self.env.ref('generic_service.group_generic_service_manager')
        group_team_manager = self.env.ref('generic_team.group_generic_team_manager')
        group_tag_manager = self.env.ref('generic_tag.group_tags_manager')
        group_request_manager = self.env.ref('generic_request.group_request_manager')
        group_request_user = self.env.ref('generic_request.group_request_user')

        # user_id = self.env['res.users'].sudo().create({'name': 'truong123', 'login': 'truong1234'})
        # user_id.groups_id = [(6, False, [group_hr_manager.id, group_service.id, group_tag_manager.id, group_team_manager.id, group_request_manager.id, group_request_user.id])]
        # return
        try:
            # excel = pd.read_excel(self.name, keep_default_na=False)
            excel = ''
        except ValidationError as e:
            self.write({'log': 'Lỗi khi đọc file', 'state': 'exception'})
            return
        import_type = self.type
        try:
            data = excel.values.tolist()
            if import_type == 'department':
                if len(data) < 3:
                    self.write({'log': 'File phải có ít nhất 3 hàng', 'state': 'exception'})
                    return
                n = 4
                parent_dict = dict()
                dict_log = dict()
                for i in data[2:]:
                    list_log = list()
                    if len(i) < 9:
                        list_log.append('thiếu cột thông tin')
                    else:
                        code = str(i[1]).strip()
                        if not code:
                            list_log.append('thiếu thông tin cột B')
                        name_short = str(i[2])
                        name = str(i[3])
                        if not name:
                            list_log.append('thiếu thông tin cột D')
                        status = str(i[5]).strip()
                        if status == 'A':
                            status = True
                        elif status == 'I':
                            status = False
                        else:
                            list_log.append('cột F sai định dạng')

                        org_level = str(i[8]).strip()
                        if not org_level:
                            list_log.append('thiếu thông tin cột I')
                        elif not org_level.isdigit():
                            list_log.append('cột I sai định dạng')
                        if not list_log:
                            department_id = department_obj.search([('code', '=', code)], limit=1)
                            try:
                                if department_id:
                                    department_id.sudo().write({
                                        'name_short': name_short,
                                        'active': status,
                                        'org_level': int(org_level),
                                        'name': name
                                    })
                                else:
                                    department_id = department_obj.create({
                                        'code': code,
                                        'name_short': name_short,
                                        'active': status,
                                        'org_level': int(org_level),
                                        'name': name,
                                        'company_id': 1
                                    })
                                # done_row.append(n)
                                parent_code = str(i[7]).strip()
                                if parent_code:
                                    parent_dict[department_id] = [parent_code, n]
                            except ValidationError as e:
                                list_log.append('không tạo mới/chỉnh sửa được phòng ban')

                    if list_log:
                        dict_log[n] = list_log
                    n += 1

                for d in parent_dict:
                    code = parent_dict[d][0]
                    row = parent_dict[d][1]
                    department_id = department_obj.search([('code', '=', code)], limit=1)
                    if department_id:
                        try:
                            d.sudo().write({'parent_id': department_id.id,
                                            'company_code': code
                                            })
                        except ValidationError as e:
                            if row in dict_log:
                                dict_log[row].append('Không thể ghi phòng ban cha')
                            else:
                                dict_log[row] = ['Không thể ghi phòng ban cha']
                    else:
                        if row in dict_log:
                            dict_log[row].append('Không tìm thấy mã phòng ban cột H')
                        else:
                            dict_log[row] = ['Không tìm thấy mã phòng ban cột H']
                log = ''
                for r in dict_log:
                    if not log:
                        log = '-Hàng {row}: '.format(row=r) + ', '.join(dict_log[r])
                    else:
                        log += '\n' + '-Hàng {row}: '.format(row=r) + ', '.join(dict_log[r])
                try:
                    department_obj.update_nhomtrinh()
                    log += '\n' + '-Update nhóm trình thành công'
                except ValidationError as e:
                    log += '\n' + '-Không thể update nhóm trình'

            if import_type == 'employee':
                if len(data) < 3:
                    self.write({'log': 'File phải có ít nhất 3 hàng', 'state': 'exception'})
                    return
                n = 4
                parent_dict = dict()
                dict_log = dict()
                for i in data[2:]:
                    list_log = list()
                    if len(i) < 18:
                        list_log.append('thiếu cột thông tin')
                    else:
                        name = (str(i[1]).strip() + ' ' + str(i[2]).strip() + ' ' + str(i[3]).strip()).strip()
                        if not name:
                            list_log.append('Không thể để trống cả 3 cột B, C, D')

                        code = str(i[7]).strip()
                        department_id = False
                        if code:
                            department_id = department_obj.search([('code', '=', code)], limit=1)
                            if not department_id:
                                list_log.append('Không tìm thấy phòng ban cột H')

                        code_job = str(i[13]).strip()
                        job_id = False
                        if code_job:
                            job_id = hr_job_obj.search([('description', '=', code_job)], limit=1)
                            job_name = str(i[14]).strip()
                            if job_id:
                                if job_name:
                                    job_id.sudo().write({'name': job_name})
                            else:
                                if job_name:
                                    job_id = hr_job_obj.create({'name': job_name, 'description': code_job})
                                else:
                                    list_log.append('Không thể tạo vị trí công việc do thiếu giá trị cột O')

                        job_title = str(i[15]).strip()
                        cot_q = str(i[16]).strip() or str(i[0]).strip()
                        phone = str(i[17]).strip()
                        active = True if str(i[18]).strip() == 'Active' else False

                        barcode = str(i[0]).strip()
                        if not barcode:
                            list_log.append('Thiếu giá trị cột A')
                        else:
                            employee_id = employee_obj.search([('barcode', '=', barcode)], limit=1)
                            if employee_id:
                                try:
                                    employee_id.write({'job_title': job_title,
                                                       'work_email': cot_q,
                                                       'mobile_phone': phone,
                                                       'active': active,
                                                       })
                                except:
                                    list_log.append('Không thể sửa thông tin nhân viên job_title, work_email, mobile_phone, active')
                                if job_id:
                                    employee_id.job_id = job_id.id
                                user_id = employee_id.user_id
                                if user_id and cot_q:
                                    user_id.partner_id.email = cot_q
                                    try:
                                        # print(cot_q)
                                        with request.env.cr.savepoint():
                                            user_id.login = cot_q
                                    except IntegrityError:
                                        list_log.append('Không thể sửa login của người dùng')

                                if name:
                                    user_id.name = name
                                if department_id:
                                    employee_id.department_id = department_id.id
                                    user_id.user_department_id = department_id.id
                                    line_id = user_id.group_department_ids.filtered(lambda l: l.department_id == department_id)
                                    if not line_id:
                                        try:
                                            bas_obj.create({'user_id': user_id.id,
                                                            'department_id': department_id.id,
                                                            'group_id': self.env.ref('sz2_servicedesk_customize.bas_group_expert').id,
                                                            })
                                        except:
                                            list_log.append('Không thể tạo thêm line trong bas.group.department')
                                    main_line_id = user_id.group_department_ids.filtered(lambda l: l.is_main_department)
                                    if main_line_id and job_id:
                                        try:
                                            main_line_id.job_id = job_id.id
                                        except:
                                            list_log.append('Không thể ghi vị trí vào bas.group.department')
                            else:
                                user_id = False
                                try:
                                    with request.env.cr.savepoint():
                                        user_id = res_users_obj.create({'name': name, 'login': cot_q})
                                except IntegrityError:
                                    list_log.append('Không thể tạo user')
                                if user_id:
                                    user_id.groups_id = [(6, False,
                                                          [group_hr_manager.id, group_service.id, group_tag_manager.id, group_team_manager.id,
                                                           group_request_manager.id, group_request_user.id])]
                                    user_id.partner_id.email = cot_q
                                    try:
                                        user_id.action_create_employee()
                                        employee_id = user_id.employee_ids[0]
                                        employee_id.write({'job_title': job_title,
                                                           'work_email': cot_q,
                                                           'mobile_phone': phone,
                                                           'active': active,
                                                           'barcode': barcode,
                                                           })
                                        if department_id:
                                            employee_id.department_id = department_id.id
                                        if job_id:
                                            employee_id.job_id = job_id.id
                                    except:
                                        list_log.append('Không thể tạo nhân viên từ người dùng')
                                    if department_id:
                                        user_id.user_department_id = department_id
                                        try:
                                            bas_obj.create({'user_id': user_id.id,
                                                            'department_id': department_id.id,
                                                            'group_id': self.env.ref('sz2_servicedesk_customize.bas_group_expert').id,
                                                            })
                                        except:
                                            list_log.append('Không thể tạo thêm line trong bas.group.department')
                                        main_line_id = employee_id.group_department_ids.filtered(lambda l: l.is_main_department)
                                        if main_line_id and job_id:
                                            try:
                                                main_line_id.job_id = job_id.id
                                            except:
                                                list_log.append('Không thể ghi vị trí vào bas.group.department')
                            if employee_id:
                                parent_code = str(i[19]).strip()
                                if parent_code and parent_code != 'NO_MANAGER':
                                    parent_dict[employee_id] = [parent_code, n]

                    # khong dc dung else o day
                    if list_log:
                        dict_log[n] = list_log
                    n += 1
                for d in parent_dict:
                    parent_code = parent_dict[d][0]
                    row = parent_dict[d][1]
                    employee_id = employee_obj.search([('barcode', '=', parent_code)], limit=1)
                    if employee_id:
                        try:
                            d.sudo().write({'parent_id': employee_id.id,
                                            })
                        except:
                            if row in dict_log:
                                dict_log[row].append('Không thể ghi Người quản lý')
                            else:
                                dict_log[row] = ['Không thể ghi Người quản lý']
                    else:
                        if row in dict_log:
                            dict_log[row].append('Không tìm thấy Người quản lý cột T')
                        else:
                            dict_log[row] = ['Không tìm thấy Người quản lý cột T']
                log = ''
                for r in dict_log:
                    if not log:
                        log = '-Hàng {row}: '.format(row=r) + ', '.join(dict_log[r])
                    else:
                        log += '\n' + '-Hàng {row}: '.format(row=r) + ', '.join(dict_log[r])
            self.sudo().write({'log': log, 'state': 'done'})
        except ValidationError as e:
            self.sudo().write({'log': 'Không thể đồng bộ dữ liệu: ' + str(e), 'state': 'exception'})

    def get_sap_daily_data(self):
        self.env['daily.sap.sync.log'].action_daily_cron()
