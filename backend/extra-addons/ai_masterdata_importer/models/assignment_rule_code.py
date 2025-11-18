# -*- coding: utf-8 -*-

from odoo import models, fields, _
import xlrd
from . import common
# from odoo.addons.ai_common_api.models.base import has_authorize


class AssignmentRuleCode(models.Model):
    _inherit = "assignment.rule.code"

    def _get_model_action_permissions(self):
        published_action_permissions = super(AssignmentRuleCode, self)._get_model_action_permissions()
        published_action_permissions.update({
            'import_data_from_file': ['ai_masterdata_importer.res_permissions_masterdata_assignment_code'],
            'export_assignment_code': ['ai_masterdata_importer.res_permissions_masterdata_assignment_code'],
            'show_data': ['ai_masterdata_importer.res_permissions_masterdata_assignment_code'],
            'update_record': ['ai_masterdata_importer.res_permissions_masterdata_assignment_code'],
            'delete_record': ['ai_masterdata_importer.res_permissions_masterdata_assignment_code'],
            # 'export_assignment_code': ['ai_masterdata_importer.res_permissions_masterdata_assignment_code'],

        })
        return published_action_permissions


    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def import_data_from_file(self, data=None):
        if data:
            book = xlrd.open_workbook(file_contents=data)
            sheet = book.sheets()[0]
            if sheet.nrows <= 3:
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Import thất bại!'),
                    'reason': _("Tệp không có dữ liệu!"),
                    'total_records': 0,
                    'legal_records': 0,
                    'illegal_records': 0
                }
            try:
                error_content = {}
                error_msg = []
                last_col = None
                for row in range(sheet.nrows):
                    if row >= 3:
                        row_values = sheet.row_values(row)
                        last_col = len(row_values)
                        check_code = self.env['assignment.rule.code'].search([('code', '=', row_values[0])])
                        row_values[1] = str(row_values[1]).split(".")[0]
                        row_values[3] = str(row_values[3]).split(".")[0]
                        department = self.env['hr.department'].search([('code', '=', row_values[1])], limit=1)
                        employee = self.env['hr.employee'].search([('barcode', '=', row_values[3])], limit=1)

                        if check_code.id:
                            error_msg.append(_(f"Dòng {row+1}: Mã Quy tắc giao việc {row_values[0]} đã tồn tại!"))
                            common.import_error(error_content, row, f"Mã Quy tắc giao việc {row_values[0]} đã tồn tại!")
                        if not department.id:
                            error_msg.append(_(f"Dòng {row+1}: Bộ phận {row_values[1]} chưa tồn tại!"))
                            common.import_error(error_content, row, f"Bộ phận {row_values[1]} chưa tồn tại!")
                        if not employee.id:
                            error_msg.append(_(f"Dòng {row+1}: Nhân viên {row_values[3]} chưa tồn tại!"))
                            common.import_error(error_content, row, f"Nhân viên {row_values[3]} chưa tồn tại!")

                        if error_msg:
                            continue
                        else:
                            self.env['assignment.rule.code'].create({
                                'code': row_values[0],
                                'department_id': department.id,
                                'employee_id': employee.id,
                                'note': row_values[6],
                                'active_from': fields.Date.today()
                            })
                if error_msg:
                    self.env.cr.rollback()
                    error_id_name = common.generate_error_id_name(self.env.user.id)
                    error_id = common.create_error_excel(data, error_content, last_col + 1, error_id_name)
                    return {
                        'RESULT': _('ERROR'),
                        'MESSAGE': _('Đã có lỗi xảy ra'),
                        'reason': error_msg,
                        'error_id': error_id
                    }
                else:
                    return {
                        'RESULT': _('SUCCESS'),
                        'MESSAGE': _('Nhập dữ liệu thành công!')
                    }
            except IndexError:
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Đã có lỗi xảy ra'),
                    'reason': _('Lỗi định dạng tài liệu nhập!')
                }

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def export_assignment_code(self, department, user, active, keyword):
        domain = ['|', ('create_uid', '=', self.env.user.id),
                  ('department_id', 'child_of', self.env.user.current_department_id.id)]
        if department:
            domain.extend([('department_id', '=', department)])
        if user:
            domain.extend([('employee_id', '=', user)])
        if keyword:
            domain.extend([('code', 'ilike', keyword)])
        if active is not None:
            if active:
                domain.extend([('active', '=', True)])
            else:
                domain.extend([('active', '=', False)])
        else:
            domain.extend(['|', ('active', '=', True), ('active', '=', False)])

        records = self.env['assignment.rule.code'].search(domain)
        report_id_name = common.generate_error_id_name(self.env.user.id)
        report_id = common.create_excel_file(records, type='assignment_code', report_id=report_id_name)

        if report_id:
            return True, report_id, 'Tạo file thành công'
        else:
            return False, False, 'Tạo file không thành công'

    def show_data(self, filter=None, limit=100, page=1, sort=False):
        """
        filter = {
            "keyword": string,
            "department_id": int,
            "employee_id": int
        }
        """
        if filter is None:
            filter = {}

        if limit == -1:
            limit = None
            offset = None
        else:
            offset = limit * (page - 1)
        domain = []
        # domain = ['|', ('create_uid', '=', self.env.user.id),
        #           ('department_id', 'child_of', self.env.user.current_department_id.id)]
        if 'keyword' in filter:
            domain.extend(['|', '|', '|', ('code', 'ilike', filter['keyword']), ('employee_id.name', 'ilike', filter['keyword']), ('employee_mail', 'ilike', filter['keyword']), ('employee_position_id.job_id.name', 'ilike', filter['keyword'])])
        if 'department_id' in filter:
            domain.append(('department_id', '=', int(filter['department_id'])))
        if 'employee_id' in filter:
            domain.append(('employee_id', '=', int(filter['employee_id'])))
        if 'active_from' in filter:
            domain.append(("active_from", ">=", filter['active_from']))
        if 'active_to' in filter:
            domain.append(("active_to", "<=", filter['active_to']))
        if 'active' in filter.keys():
            if not filter['active']:
                domain.append(("active", "=", False))
            elif filter['active'] == 'none':
                domain.extend(['|', ('active', '=', True),
                               ('active', '=', False)])
        else:
            domain.extend(['|', ('active', '=', True),
                                ('active', '=', False)])
        records = []
        total_records = self.env['assignment.rule.code'].search_count(domain)
        recs = self.env['assignment.rule.code'].search(domain, offset=offset, limit=limit, order=sort)
        for rec in recs:
            active_from = rec.active_from.strftime('%d-%m-%Y') if rec.active_from else False
            active_to = rec.active_to.strftime('%d-%m-%Y') if rec.active_to else False
            records.append({
                "id": rec.id,
                "code": rec.code,
                "employee": {
                    "id": rec.employee_id.id,
                    "name": rec.employee_id.name,
                    "email": rec.employee_id.work_email
                },
                "department": {
                    "id": rec.department_id.id,
                    "code": rec.department_id.code,
                    "name": rec.department_id.name,
                },
                'position': {
                    'id': rec.employee_position_id.job_id.id or 0,
                    'name': rec.employee_position_id.job_id.name or '',
                    'code': rec.employee_position_id.job_id.code or '',
                },
                "parent_department": {
                    "id": rec.department_id.parent_id.id,
                    "name": rec.department_id.parent_id.name
                },
                "active_from": active_from,
                "active_to": active_to,
                "active": rec.active,
                "note": rec.note,
                "create_uid": {
                    "id": rec.create_uid.id,
                    "name": rec.create_uid.name
                },
                "public": rec.public,
            })
        return records, total_records

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def update_record(self, code_ids, data):
        """
            "ids": []  //list ids
            "data": {
                "note": string,
                "department_id": int,
                "code": string,
                "employee_id": int,
                "active": true | false,
                "active_from": "YYYY-mm-dd" | false,
                "active_to": "YYYY-mm-dd" | false
            }
        """
        if not code_ids or not data:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Thiếu dữ liệu cần thiết!')
            }
        if isinstance(code_ids, int):
            code_ids = [code_ids]
        error_msg = []
        recs = self
        for code_id in code_ids:
            rec = self.search([('id', '=', code_id),
                               '|', ('active', '=', True),
                                    ('active', '=', False)], limit=1)
            if not rec:
                error_msg.append(f"ID Mã quy tắc giao việc {code_id} chưa tồn tại!")
            else:
                recs += rec
                active = data.get('active', False)
                if active:
                    if self.search([('code', '=', rec.code)], limit=1):
                        if not rec.active:
                            error_msg.append(f"Mã quy tắc giao việc {rec.code} đã tồn tại!")
        if 'code' in data:
            check_code = self.env['assignment.rule.code'].search([('code', '=', data['code'])], limit=1)
            if check_code and check_code.id != code_ids[0]:
                error_msg.append(_(f"Mã quy tắc giao việc {data['code']} đã tồn tại!"))

        if not error_msg:
            for rec in recs:
                try:
                    rec.prepare_active_inactive(data)
                    rec.write(data)
                except Exception as e:
                    self.env.cr.rollback()
                    error_msg.append(e.__repr__())
        if error_msg:
            self.env.cr.rollback()
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Đã có lỗi xảy ra'),
                'reason': error_msg
            }
        else:
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Cập nhật dữ liệu thành công!')
            }

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def delete_record(self, code_ids):
        try:
            for code_id in code_ids:
                try:
                    code_id = int(code_id)
                except ValueError:
                    continue
                self.env['assignment.rule.code'].search([('id', '=', code_id)]).unlink()
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Xóa dữ liệu thành công!')
            }
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Đã có lỗi xảy ra'),
                'reason': e.__repr__()
            }

    def prepare_active_inactive(self, vals):
        if 'active_to' in vals.keys() and 'active' in vals.keys():
            if vals['active']:
                if self.active:
                    vals.pop('active_to', None)
            else:
                if not self.active:
                    vals.pop('active_to', None)

    def write(self, vals):
        if self._context.get('from_api', False):
            self.prepare_active_inactive(vals)
        return super(AssignmentRuleCode, self).write(vals)
