# -*- coding: utf-8 -*-

from odoo import models, _
import xlrd


class HrEmployee(models.Model):
    _inherit = "hr.employee"

    def _get_model_action_permissions(self):
        published_action_permissions = super(HrEmployee, self)._get_model_action_permissions()
        published_action_permissions.update({
            'show_data': ['sz_user_roles.res_permissions_general_general'],

        })
        return published_action_permissions

    def get_employee_by_related_department(self, department_ids):
        empl_ids = self.env['bas.group.department'].search([('department_id', 'in', department_ids)]).mapped('user_id').mapped('employee_ids').ids
        return empl_ids

    def show_data(self, keyword, department_id, active, page, limit, related_department_flag=False):
        try:
            domain = []
            if keyword and type(keyword) == str:
                domain.append(('name', 'ilike', keyword))
            department_ids = []
            if department_id and isinstance(department_id, int):
                department_ids = [department_id]
            else:
                department_ids = self._get_permission_department()
            if not related_department_flag:
                domain.append(("department_id", "in", department_ids))
            else:
                empl_ids = self.get_employee_by_related_department(department_ids)
                domain.append(("id", "in", empl_ids))
            if active == 'none':
                domain.extend(['|', ('active', '=', True),
                                    ('active', '=', False)])
            elif not active:
                domain.append(("active", "=", False))

            offset = limit * (page - 1)
            recs = self.env['hr.employee'].search(domain, offset=offset, limit=limit)
            result = []
            for rec in recs:
                result.append({
                    'id': rec.id,
                    'name': rec.name,
                    'work_email': rec.work_email,
                    'mobile_phone': rec.mobile_phone,
                    'department_id': {
                        'id': rec.department_id.id,
                        'name': rec.department_id.name
                    },

                    'parent_id': {
                        'id': rec.parent_id.id,
                        'name': rec.parent_id.name
                    },
                    'barcode': rec.barcode,
                    'active': rec.active
                })
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': result
            }
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Đã có lỗi xảy ra'),
                'reason': e.__repr__()
            }

    def import_data_from_file(self, data=None):
        if data:
            book = xlrd.open_workbook(file_contents=data)
            sheet = book.sheets()[0]
            index = 1
            for row in range(sheet.nrows):
                if index == 1:
                    index += 1
                    continue
                department_code = sheet.cell_value(row, 0)
                employee_code = sheet.cell_value(row, 1)
                manager_email = sheet.cell_value(row, 2)
                employee_name = sheet.cell_value(row, 3)
                position_code = sheet.cell_value(row, 4) # Mã vị trí
                work_email = sheet.cell_value(row, 5)
                date_join_company = sheet.cell_value(row, 6)
                birthday = sheet.cell_value(row, 7)
                employee_val = {
                    "MainPernr": employee_code,
                    "Pernr": employee_code,
                    "Name": employee_name,
                    "WorkEmail": work_email,
                    "ManagerAdUser": manager_email,
                    "Position": position_code,
                    "Active": 3, # active
                    "DepartmentID": department_code,
                    # Tạm thời chưa lấy
                    # "Image": "string",
                    # "StaffRank": "string",
                    # "StaffRankGroup": "string",
                    # "PersonalEmail": "string",
                    # "JoinDate": "string",
                    # "Gender": "int",
                    # "Birthday": "string",
                    # "MobilePhone": "string",
                    # "pitCode": "",
                    # "socialInsuranceNo": "",
                    # "addressOffice": ""
                }
                if date_join_company:
                    employee_val['JoinDate'] = date_join_company
                if birthday:
                    employee_val['Birthday'] = birthday
                self.action_update_from_sap(employee_val)
            return {
                'RESULT': 'SUCCESS'
            }

    def import_hr_department_from_file(self, data=None):
        if data:
            record_ids = []
            book = xlrd.open_workbook(file_contents=data)
            sheet = book.sheets()[0]
            index = 1
            for row in range(sheet.nrows):
                if index == 1:
                    index += 1
                    continue
                department_name = sheet.cell_value(row, 0)
                department_code = sheet.cell_value(row, 1)
                parent_code = sheet.cell_value(row, 2) or ''
                org_level = sheet.cell_value(row, 3) or 1
                manager_code = sheet.cell_value(row, 4) or ''
                manager_id = False
                parent_id = False
                if parent_code:
                    parent_record = self.env['hr.department'].search([('code', '=', str(parent_code))], limit=1)
                    if parent_record:
                        parent_id = parent_record.id
                if manager_code:
                    manager = self.env['hr.employee'].search([('barcode', '=', str(manager_code))], limit=1)
                    if manager:
                        manager_id = manager.id
                department_val = {
                    "name": department_name,
                    "code": department_code,
                    "org_level": int(org_level),
                    "manager_id": manager_id,
                    "parent_id": parent_id,
                    "active": True,
                }
                department = self.env['hr.department'].search([('code', '=', department_code)], limit=1)
                if department:
                    department.write(department_val)
                else:
                    department = self.env['hr.department'].create(department_val)
                record_ids.append(department.id)
                index += 1
            return {
                'RESULT': 'SUCCESS',
                'DATA': record_ids
            }

    def import_hr_job_from_file(self, data=None):
        if data:
            book = xlrd.open_workbook(file_contents=data)
            sheet = book.sheets()[0]
            record_ids = []
            index = 1
            for row in range(sheet.nrows):
                if index == 1:
                    index += 1
                    continue
                job_name = sheet.cell_value(row, 0)
                job_code = sheet.cell_value(row, 1)
                department_code = sheet.cell_value(row, 2)
                department_id = False
                if department_code:
                    department = self.env['hr.department'].search([('code', '=', department_code)], limit=1)
                    if department:
                        department_id = department.id
                job_val = {
                    "name": job_name,
                    "code": job_code,
                    "department_id": department_id,
                    "active": True,
                }
                job = self.env['hr.job'].search([('code', '=', job_code)], limit=1)
                if job:
                    job.write(job_val)
                else:
                    job = self.env['hr.job'].create(job_val)
                record_ids.append(job.id)
                index += 1
            return {
                'RESULT': 'SUCCESS',
                'DATA': record_ids
            }