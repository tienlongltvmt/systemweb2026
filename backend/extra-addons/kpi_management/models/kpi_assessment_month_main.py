# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta


class KPIAssessmentMonthMain(models.Model):
    _name = 'kpi.assessment.month.main'
    _rec_name = 'name'
    _description = 'Bảng đánh giá công việc'
    _order = 'create_date DESC, id DESC'

    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('sent', _('Chờ duyệt')),
                                        ('approve', _('Duyệt'))],
                             default='draft', index=True,
                             string=_('Trạng thái'))
    name = fields.Char(string="Tên", required=True)
    code = fields.Char(string='Mã', required=True)
    report_period_id = fields.Many2one('kpi.masterdata.report.period',
                                       string='Kỳ báo cáo', required=True,
                                       index=True)
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch',
                                        related='report_period_id.monthly_period_id',
                                        index=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm',
                                       related='monthly_period_id.yearly_period_id',
                                       store=True, index=True)
    department_id = fields.Many2one('hr.department', 'Đơn vị', index=True)
    item_ids = fields.One2many('kpi.assessment.kpi.month.item',
                               'kpi_assessment_id',
                               string="Chi tiết")
    round_ids = fields.One2many('kpi.assessment.month.round',
                                'kpi_assessment_id',
                                string="Lần đánh giá")
    approve_datetime = fields.Datetime('Ngày duyệt')

    def _get_published_model_action(self):
        published_model_action = super(KPIAssessmentMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_child_department',
            'get_employee_assessment',
            'check_create',
            'get_department_report_summary',
            'apply_department_reports',
            'get_list',
            'get_detail',
            'action_delete',
            'action_submit',
            'action_approve',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIAssessmentMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_child_department': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'check_create': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'action_delete': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'action_submit': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'action_approve': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'get_department_report_summary': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'apply_department_reports': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
            'get_employee_assessment': [
                'kpi_management.res_permissions_kpi_assessment_setting'],
        })
        return published_action_permissions

    def get_child_department(self, filter_conditions, sort="name ASC"):
        department_id = filter_conditions.get('department_id', False)
        keyword = filter_conditions.get('keyword', False)
        # chỉ hiển thị cấp dưới của Khối (org_level > 3)
        domain = [('id', 'child_of', department_id), ('org_level', '>', 3)]
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()),
                           ('code', 'ilike', keyword.strip())])
        child_departments = self.env['hr.department'].search(domain, order=sort)
        data = []
        for department in child_departments:
            data.append({
                'id': department.id,
                'name': department.name or '',
                'code': department.code or '',
            })
        return data

    # lấy dữ liệu báo cáo các đơn vị con
    def get_child_departments_report(self, child_department_ids,
                                     report_period_id):
        domain = [
            ('report_period_id', '=', report_period_id),
            ('report_type', '=', 'department'),
            ('department_id', 'in', child_department_ids),
            ('state', 'in', ['approve', 'sent'])]
        child_departments_reports = self.env['kpi.report.month.main'].search(
            domain)
        return child_departments_reports

    # lấy dữ liệu báo cáo của cá nhân thuộc các đơn vị con
    def get_employee_reports(self, child_department_ids, report_period_id):
        domain = [
            ('report_period_id', '=', report_period_id),
            ('report_type', '=', 'employee'),
            ('employee_id.department_id', 'in', child_department_ids),
            ('state', '=', 'approve')]
        employee_reports = self.env['kpi.report.month.main'].search(domain)
        return employee_reports

    def check_create(self, department_id, report_period_id, name, code):
        report_period = self.env['kpi.masterdata.report.period'].browse(
            report_period_id)
        if not report_period.exists():
            raise ValidationError('Không tồn tại bản ghi Kỳ báo cáo!')
        department = self.env['hr.department'].browse(department_id)
        if not department.exists():
            raise ValidationError('Không tồn tại bản ghi đơn vị!')
        exist_record = self.search([('department_id', '=', department_id),
                                    ('report_period_id', '=',
                                     report_period_id)], limit=1)
        if not exist_record:
            child_department_domain = [('id', 'child_of', department_id)]
            if department.org_level == 3:
                child_department_domain.append(('id', '!=', department_id))
            child_departments = self.env['hr.department'].search(child_department_domain)
            valid_report_count = 0
            child_departments_reports_summary = []
            child_departments_reports = self.get_child_departments_report(
                child_departments.ids, report_period_id)
            for child_department in child_departments:
                department_data = {
                    'department_id': child_department.id,
                    'department_name': child_department.name or '',
                    'department_code': child_department.code or '',
                    'report_id': 0,
                    'report_state': '',
                }
                # SUAP-2268
                # ưu tiên lấy BC hiệu lực, nếu ko có thì lấy BC đang chờ duyệt
                for department_report in child_departments_reports:
                    if child_department.id == department_report.department_id.id:
                        department_data['report_id'] = department_report.id
                        department_data[
                            'report_state'] = department_report.state
                        if department_report.state == 'approve':
                            break
                if department_data['report_state'] in ['approve', 'sent']:
                    valid_report_count += 1
                child_departments_reports_summary.append(department_data)
            if valid_report_count < len(child_departments):
                data = {
                    'case': 3,
                    'case_type': 'error',
                    'child_departments_reports_summary': child_departments_reports_summary
                }
            else:
                assessment_record = self.create({
                    'name': name,
                    'code': code,
                    'report_period_id': report_period_id,
                    'department_id': department_id,
                })
                assessment_round_config = self.env[
                    'kpi.masterdata.assessment.round'].search(
                    [('department_id', '=', department_id), 
                     ('monthly_period_id', '=', report_period.monthly_period_id.id), 
                     ('yearly_period_id', '=', report_period.yearly_period_id.id)],
                    order='sequence ASC')
                if not assessment_round_config:
                    raise ValidationError(
                        'Chưa cấu hình bước đánh giá cho đơn vị!')
                assessment_round_vals = []
                for round_config in assessment_round_config:
                    assessment_round_vals.append({
                        'kpi_assessment_id': assessment_record.id,
                        'assessment_round_id': round_config.id,
                    })
                assessment_rounds = self.env[
                    'kpi.assessment.month.round'].create(assessment_round_vals)
                employee_reports = self.get_employee_reports(
                    child_departments.ids, report_period_id)
                kpi_reports = child_departments_reports | employee_reports
                item_vals = []
                for report_item in kpi_reports.kpi_item_ids:
                    item_val = {
                        'department_id': report_item.kpi_report_id.department_id.id,
                        'employee_id': report_item.kpi_report_id.employee_id.id,
                        'kpi_id': report_item.kpi_id.id,
                        'kpi_report_item_id': report_item.id,
                    }
                    item_round_data = []
                    for assessment_round in assessment_rounds:
                        item_round_val = {
                            'kpi_round_id': assessment_round.id,
                            'assessment_value': 0
                        }
                        item_round_data.append((0, 0, item_round_val))
                    if len(item_round_data) > 0:
                        item_val['assessment_round_ids'] = item_round_data
                    item_vals.append((0, 0, item_val))
                if len(item_vals) > 0:
                    assessment_record.item_ids = item_vals
                data = {
                    'case': 3,
                    'case_type': 'create',
                    'record_data': assessment_record.get_detail()
                }
        else:
            if exist_record.state == 'draft':
                data = {
                    'case': 1,
                    'record_data': exist_record.get_detail()
                }
            else:
                data = {
                    'case': 2,
                    'record_data': exist_record.get_detail()
                }
        return data

    def _get_department_report_domain(self, report_period_id, department_ids):
        domain = [
            ('report_period_id', '=', report_period_id),
            ('report_type', '=', 'department'),
            ('department_id', 'in', department_ids),
            ('state', 'in', ['approve', 'sent'])]
        return domain

    def get_department_report_summary(self, report_period_id, department_ids):
        domain = self._get_department_report_domain(report_period_id, department_ids)
        child_departments_reports = self.env['kpi.report.month.main'].search(
            domain, order='create_date DESC')
        departments_reports_summary = []
        for department_id in department_ids:
            department_data = {
                'department_id': department_id,
                'report_id': 0,
                'report_state': '',
            }
            for department_report in child_departments_reports:
                if department_id == department_report.department_id.id:
                    department_data['report_id'] = department_report.id
                    department_data[
                        'report_state'] = department_report.state
                    break
            departments_reports_summary.append(department_data)
        return departments_reports_summary

    def apply_department_reports(self, department_ids):
        if not self.exists():
            raise ValidationError('Không tồn tại bản ghi!')
        if not department_ids:
            return self.get_detail()
        else:
            domain = self._get_department_report_domain(
                self.report_period_id.id, department_ids)
            department_reports = self.env[
                'kpi.report.month.main'].search(
                domain, order='create_date DESC')
            department_report_data = {}
            for department_id in department_ids:
                department_report_data[department_id] = self.env['kpi.report.month.main']
                # ưu tiên lấy BC hiệu lực, nếu ko có thì lấy BC đang chờ duyệt
                for department_report in department_reports:
                    if department_id == department_report.department_id.id:
                        department_report_data[department_id] = department_report
                        if department_report.state == 'approve':
                            break
            report_items = self.env['kpi.report.kpi.month.item']
            for department_id in department_report_data:
                report_items = report_items | department_report_data[department_id].kpi_item_ids
            item_vals = []
            for report_item in report_items:
                item_val = {
                    'department_id': report_item.kpi_report_id.department_id.id,
                    'employee_id': report_item.kpi_report_id.employee_id.id,
                    'kpi_id': report_item.kpi_id.id,
                    'kpi_report_item_id': report_item.id,
                }
                item_round_data = []
                for assessment_round in self.round_ids:
                    item_round_val = {
                        'kpi_round_id': assessment_round.id,
                        'assessment_value': 0
                    }
                    item_round_data.append((0, 0, item_round_val))
                if len(item_round_data) > 0:
                    item_val['assessment_round_ids'] = item_round_data
                item_vals.append((0, 0, item_val))
            if len(item_vals) > 0:
                # xóa các item cũ đã gán với department_ids
                self.env['kpi.assessment.kpi.month.item'].search(
                    [('kpi_assessment_id', '=', self.id), '|',
                     ('department_id', 'in', department_ids),
                     ('employee_id.department_id', 'in', department_ids)]).unlink()
                self.item_ids = item_vals
            return self.get_detail()

    def get_general_data(self):
        result = {
            'id': self.id,
            'state': self.state or '',
            'name': self.name or '',
            'code': self.code or '',
            'report_period_id': self.report_period_id.get_detail(),
            'monthly_period_id': self.monthly_period_id.get_detail(),
            'yearly_period_id': self.yearly_period_id.get_detail(),
            'create_date': self.create_date or '',
            'create_uid': {
                'id': self.create_uid.id or 0,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login or '',
                'avatar': self.create_uid.get_avatar_url() or '',
            },
            'department_id': {
                'id': self.department_id.id if self.department_id else 0,
                'name': self.department_id.name if self.department_id else '',
                'code': self.department_id.code if self.department_id else '',
            }
        }
        return result

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        report_period_ids = filter_conditions.get('report_period_ids', False)
        state_list = filter_conditions.get('state_list', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        monthly_period_id = filter_conditions.get('monthly_period_id', False)
        yearly_period_id = filter_conditions.get('yearly_period_id', False)
        create_uid = filter_conditions.get('create_uid', [])
        domain = []
        if keyword:
            domain.extend(
                ['|', ('code', 'ilike', keyword.strip()),
                 ('name', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend([('department_id', 'in', department_ids)])
        if report_period_ids:
            domain.extend([('report_period_id', 'in', report_period_ids)])
        if state_list:
            domain.extend([('state', 'in', state_list)])
        if yearly_period_id:
            domain.extend(
                [('report_period_id.monthly_period_id.yearly_period_id', '=',
                  yearly_period_id)])
        if monthly_period_id:
            domain.extend([('report_period_id.monthly_period_id', '=',
                            monthly_period_id)])
        if create_uid:
            domain.extend([('create_uid', 'in', create_uid)])
        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        if from_date_str:
            from_date = datetime.strptime(from_date_str, '%Y-%m-%d') - diff_tz
            domain.extend([('create_date', '>=', from_date)])
        if to_date_str:
            to_date = datetime.strptime(to_date_str,
                                        '%Y-%m-%d') + relativedelta(
                days=1) - diff_tz
            domain.extend([('create_date', '<', to_date)])
        offset = limit * (page - 1)
        records = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)

        records.mapped('department_id')
        records.mapped('report_period_id')
        records.mapped('create_uid')

        data = []
        for record in records:
            record_data = record.get_general_data()
            data.append(record_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    def get_detail(self, department_id=False):
        assessment_rounds = []
        for assessment_round in self.round_ids:
            assessment_rounds.append({
                'id': assessment_round.id,
                'name': assessment_round.assessment_round_id.name or '',
                'description': assessment_round.assessment_round_id.description or '',
                'status': assessment_round.status or '',
                'user_ids': assessment_round.assessment_round_id.assignment_ids.assignment_code_id.employee_id.user_id.ids,
            })
        data = self.get_general_data()
        data['assessment_rounds'] = assessment_rounds

        if not department_id:
            data['report_data'] = self.group_by_items_data(self.item_ids)
        else:
            items = self.env['kpi.assessment.kpi.month.item'].search(
                ['&', ('kpi_assessment_id', '=', self.id), '|',
                 ('department_id', '=', department_id),
                 ('employee_id.department_id', '=', department_id)])
            data['report_data'] = self.group_by_items_data(items)

        total_assign_standard = 0
        total_actual_standard = 0
        report_data = data.get('report_data', [])
        report_dept_ids = [r['department_id']['id'] for r in report_data if r.get('department_id')]
        departments = self.env['hr.department'].browse(report_dept_ids)
        dept_map = {d.id: d for d in departments}
        for report in report_data:
            r_dept_id = report.get('department_id', {}).get('id')
            if not r_dept_id:
                continue

            dept = dept_map.get(r_dept_id)
            if not dept:
                continue
            # Identify if this department is a "top-level" unit in this specific assessment report.
            # We skip aggregation if any parent department (between this one and the main assessment department)
            # also has its own report entry in the list, to avoid double-counting.
            is_top_level = True
            parent = dept.parent_id
            while parent and parent.id != self.department_id.id:
                if parent.id in report_dept_ids:
                    is_top_level = False
                    break
                parent = parent.parent_id

            if is_top_level:
                total_assign_standard += report.get('assign_standard', 0)
                total_actual_standard += report.get('actual_standard', 0)

        data['total_assign_standard'] = total_assign_standard
        data['total_actual_standard'] = total_actual_standard

        return data

    def group_by_items_data(self, items):
        department_data = {}
        department_employee_data = {}
        report_data = []
        for item in items:
            kpi_report = item.kpi_report_item_id.kpi_report_id

            assign_standard = 0
            actual_standard = 0

            if kpi_report:
                # 1. Ưu tiên lấy dữ liệu đã lưu trong DB
                assign_standard = kpi_report.saved_job_standard
                actual_standard = kpi_report.saved_actual_standard

                # 2. FALLBACK: Nếu là Báo cáo Đơn vị mà dữ liệu lưu = 0
                # Tính toán lại từ danh sách công việc chi tiết
                if kpi_report.report_type == 'department' and assign_standard == 0 and actual_standard == 0:
                    if hasattr(kpi_report, 'get_report_work_standard_from_requests'):
                        assign_standard, actual_standard = kpi_report.get_report_work_standard_from_requests()

            item_data = {
                'report_id': item.kpi_report_item_id.kpi_report_id.id or '',
                'report_state': item.kpi_report_item_id.kpi_report_id.state or '',
                'assign_standard': assign_standard,
                'actual_standard': actual_standard,
                'kpi_data': {
                    'professional': [],
                    'personal': [],
                    'management': [],
                }
            }
            if item.department_id:
                item_data['department_id'] = {
                    'id': item.department_id.id,
                    'name': item.department_id.name or '',
                    'code': item.department_id.code or '',
                }
                if item.department_id.id not in department_data:
                    department_data[item.department_id.id] = item_data
                if item.kpi_id.kpi_category_id.category_type == 'professional':
                    department_data[item.department_id.id]['kpi_data'][
                        'professional'].append(
                        self._prepare_kpi_item_data(item))
                if item.kpi_id.kpi_category_id.category_type == 'management':
                    department_data[item.department_id.id]['kpi_data'][
                        'management'].append(
                        self._prepare_kpi_item_data(item))
                kpi_management_percent = 0
                if len(department_data[item.department_id.id]['kpi_data'][
                           'management']) > 0:
                    kpi_management_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_management_percent', 25)
                department_data[item.department_id.id][
                    'kpi_management_percent'] = kpi_management_percent
                department_data[item.department_id.id][
                    'kpi_professional_percent'] = 100 - kpi_management_percent
            if item.employee_id:
                item_data['employee_id'] = {
                    'id': item.employee_id.id,
                    'name': item.employee_id.name or '',
                    'code': item.employee_id.barcode or '',
                }
                if item.employee_id.department_id.id not in department_employee_data:
                    department_employee_data[
                        item.employee_id.department_id.id] = {
                        item.employee_id.id: item_data
                    }
                else:
                    if item.employee_id.id not in department_employee_data[
                        item.employee_id.department_id.id]:
                        department_employee_data[
                            item.employee_id.department_id.id][
                            item.employee_id.id] = item_data
                if item.kpi_id.kpi_category_id.category_type == 'professional':
                    department_employee_data[item.employee_id.department_id.id][
                        item.employee_id.id]['kpi_data']['professional'].append(
                        self._prepare_kpi_item_data(item))
                elif item.kpi_id.kpi_category_id.category_type == 'management':
                    department_employee_data[item.employee_id.department_id.id][
                        item.employee_id.id]['kpi_data']['management'].append(
                        self._prepare_kpi_item_data(item))
                elif item.kpi_id.kpi_category_id.category_type == 'employee':
                    department_employee_data[item.employee_id.department_id.id][
                        item.employee_id.id]['kpi_data']['personal'].append(
                        self._prepare_kpi_item_data(item))
                kpi_personal_percent = 0
                kpi_management_percent = 0
                if len(department_employee_data[
                           item.employee_id.department_id.id][
                           item.employee_id.id]['kpi_data']['personal']) > 0:
                    kpi_personal_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_personal_percent', 20)
                if len(department_employee_data[
                           item.employee_id.department_id.id][
                           item.employee_id.id]['kpi_data']['management']) > 0:
                    kpi_management_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_management_percent', 25)
                department_employee_data[item.employee_id.department_id.id][
                    item.employee_id.id][
                    'kpi_personal_percent'] = kpi_personal_percent
                department_employee_data[item.employee_id.department_id.id][
                    item.employee_id.id][
                    'kpi_management_percent'] = kpi_management_percent
                department_employee_data[item.employee_id.department_id.id][
                    item.employee_id.id][
                    'kpi_professional_percent'] = 100 - kpi_management_percent - kpi_personal_percent
        for department_id in department_data:
            employee_data = []
            if department_id in department_employee_data:
                for employee_id in department_employee_data[department_id]:
                    employee_data.append(
                        department_employee_data[department_id][employee_id])
            department_info = department_data[department_id]
            department_info['employee_data'] = employee_data
            report_data.append(department_info)
        return report_data

    def _prepare_kpi_item_data(self, item):
        assessment_ids = []
        for assessment_round in item.assessment_round_ids:
            assessment_ids.append({
                "assessment_record_id": assessment_round.id,
                "assessment_round_id": assessment_round.kpi_round_id.id,
                "assessment_value": assessment_round.assessment_value,
                "note": assessment_round.note
            })
        # Với KPI Quản lý và Cá nhân, assign_ratio/assign_amount không được lưu
        # trong kpi.report.kpi.month.item (Personal Report đọc trực tiếp từ master KPI).
        # → Fallback về kpi_id.ratio để nhất quán với Báo cáo cá nhân.
        category_type = item.kpi_id.kpi_category_id.category_type
        if category_type in ['employee', 'management']:
            assign_ratio = item.assign_ratio or item.kpi_id.ratio
            assign_amount = item.assign_amount or item.kpi_id.ratio
        else:
            assign_ratio = item.assign_ratio
            assign_amount = item.assign_amount
        return {
            "kpi_id": {
                "id": item.kpi_id.id,
                "name": item.kpi_id.kpi_name or '',
                "code": item.kpi_id.kpi_code or '',
                "kpi_type": item.kpi_id.kpi_type or '',
                "uom": {
                    "id": item.kpi_id.kpi_unit_id.id or 0,
                    "name": item.kpi_id.kpi_unit_id.name or ''
                }
            },
            "assign_ratio": assign_ratio,
            "target_amount": item.target_amount,
            "assign_amount": assign_amount,
            "progress": item.request_progress,
            "system_amount": item.system_amount,
            "actual_amount": item.actual_amount,
            "completion_rate": item.completion_rate,
            "assessment_ids": assessment_ids
        }

    def action_delete(self, record_id):
        """
            Delete a draft record.
            Uses browse() instead of search() for better performance.
        """
        if not record_id:
            raise ValidationError('Thiếu dữ liệu ID bản ghi!')

        record = self.browse(record_id)
        if not record.exists():
            raise ValidationError('Không tồn tại bản ghi!')

        if record.state != 'draft':
            raise ValidationError('Chỉ có thể xóa bản ghi đang soạn thảo!')

        record.unlink()
        return record_id

    def action_submit(self):
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể Trình duyệt bản ghi ở trạng thái đang soạn thảo!')

        self.write({
            'state': 'sent',
        })
        self.round_ids[0].status = 'to_assessment'
        return self.id

    def action_approve(self, assessment_data=[]):
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state != 'sent':
            raise ValidationError(
                'Chỉ có thể Duyệt bản ghi ở trạng thái Chờ duyệt!')

        # cập nhật dữ liệu đánh giá
        assessment_item_round_records = {item.id: item for item in
                                         self.item_ids.assessment_round_ids}
        assessment_item_round_to_update = []

        for data in assessment_data:
            assessment_record_id = data.get('assessment_record_id', False)
            item_update_val = {
                'note': data.get('note', False),
                'assessment_value': data.get('assessment_value', 0),
            }
            assessment_item_round_to_update.append(
                (assessment_record_id, item_update_val))
        for assessment_item_id, vals in assessment_item_round_to_update:
            assessment_item_round_records[assessment_item_id].write(vals)

        # tìm lần duyệt => nếu là lần duyệt cuối cùng thì cập nhật trạng thái bản ghi
        # nếu ko phải lần cuối thì đánh dấu Lần hiện tại đã được đánh giá => active lần tiếp theo
        current_round = self.env['kpi.assessment.month.round'].search(
            [('status', '=', 'to_assessment'),
             ('kpi_assessment_id', '=', self.id)], limit=1)
        if not current_round:
            raise ValidationError(
                'Không còn lần đánh giá nào cần được thực hiện!')

        if not current_round.is_manager_assessment_round:
        # Check cấu hình đánh giá có đúng kỳ kế hoạch/đơn vị/năm không
            config_mismatch = (
                current_round.assessment_round_id.monthly_period_id != self.monthly_period_id or
                current_round.assessment_round_id.department_id != self.department_id or
                current_round.assessment_round_id.yearly_period_id != self.yearly_period_id
            )
        else:
            config_mismatch = False

        if config_mismatch:
            # Kiểm tra xem đã có vòng chờ quản lý đánh giá chưa
            existing_manager_round = self.env['kpi.assessment.month.round'].search([
                ('kpi_assessment_id', '=', self.id),
                ('status', '=', 'wait_manager_assessment'),
                ('is_manager_assessment_round', '=', True)
            ], limit=1)

            if existing_manager_round:
                raise ValidationError(
                    'Đã có vòng đánh giá chờ quản lý xử lý. '
                    f'Vui lòng chờ {existing_manager_round.user_id.name} thực hiện đánh giá!')

            # Lấy quản lý trực tiếp của trưởng đơn vị
            department_manager = self.department_id.manager_id
            if not department_manager or not department_manager.parent_id:
                raise ValidationError(
                    'Không tìm thấy quản lý trực tiếp của trưởng đơn vị. '
                    'Vui lòng kiểm tra cấu hình nhân sự!')

            manager_user = department_manager.parent_id.user_id
            if not manager_user:
                raise ValidationError(
                    f'Quản lý trực tiếp ({department_manager.parent_id.name}) '
                    'chưa có tài khoản người dùng!')

            # Cập nhật vòng hiện tại thành trạng thái chờ quản lý
            current_round.write({
                'status': 'wait_manager_assessment',
            })

            # Tạo vòng đánh giá mới cho quản lý
            manager_round_vals = {
                'kpi_assessment_id': self.id,
                'assessment_round_id': current_round.assessment_round_id.id,
                'status': 'to_assessment',
                'user_id': manager_user.id,
                'is_manager_assessment_round': True,
                'parent_round_id': current_round.id,
                'sequence': current_round.sequence + 1,
                'manager_assessment_reason': (
                    f'Vòng đánh giá được tạo do cấu hình không khớp: '
                    f'Kỳ kế hoạch ({current_round.assessment_round_id.monthly_period_id.description} '
                    f'!= {self.monthly_period_id.description}), '
                    f'Đơn vị ({current_round.assessment_round_id.department_id.complete_name} '
                    f'!= {self.department_id.complete_name}), '
                    f'Kỳ năm ({current_round.assessment_round_id.yearly_period_id.description} '
                    f'!= {self.yearly_period_id.description})'
                ),
            }
            manager_round = self.env['kpi.assessment.month.round'].create(manager_round_vals)

            # Tạo chi tiết đánh giá cho vòng quản lý
            for item in self.item_ids:
                self.env['kpi.assessment.kpi.month.item.round'].create({
                    'assessment_item_id': item.id,
                    'kpi_round_id': manager_round.id,
                    'assessment_value': 0,
                    'note': f'Đánh giá của quản lý {manager_user.name}',
                })

            # return f'Cấu hình đánh giá không đúng kỳ kế hoạch/đơn vị/năm. Đã chuyển vòng hiện tại sang trạng thái chờ và tạo vòng đánh giá mới cho {manager_user.name}.'
            return self.id

        # Cập nhật vòng hiện tại thành đã đánh giá
        # if self.env.user != current_round.user_id:
        #     raise ValidationError(
        #         f'Bạn không có quyền thực hiện đánh giá!'
        #     )
        current_round.write({
            'status': 'assessed',
            'user_id': self.env.user.id,
            'assessment_datetime': datetime.now(),
        })

        # Nếu đây là vòng đánh giá của quản lý, cập nhật cả vòng gốc
        if current_round.is_manager_assessment_round and current_round.parent_round_id:
            parent_round = current_round.parent_round_id
            parent_round.write({
                'status': 'assessed',
                'assessment_datetime': datetime.now(),
            })

        # Tìm vòng tiếp theo
        next_round = self.env['kpi.assessment.month.round'].search(
            [('status', '=', 'pending'),
                ('sequence', '>', current_round.sequence),
                ('kpi_assessment_id', '=', self.id)],
            order="sequence ASC", limit=1)
        if not next_round:
            self.write({
                'state': 'approve',
                'approve_datetime': datetime.now(),
            })
        else:
            next_round.write({'status': 'to_assessment'})
        return self.id

    def get_employee_assessment(self, employee_id, report_period_id):
        employee = self.env['hr.employee'].browse(employee_id)
        if not employee.exists():
            raise ValidationError('Không tồn tại nhân viên!')
        # tìm Đánh giá của khối
        division_department = employee.department_id.get_org_level_3(
            employee.department_id)
        if not division_department:
            raise ValidationError('Không tìm thấy Khối!')
        else:
            employee_kpi_data = {
                'professional': [],
                'personal': [],
                'management': [],
            }
            approve_datetime = ''
            assessment_item_record = self.env[
                'kpi.assessment.kpi.month.item'].search(
                [('kpi_assessment_id.report_period_id', '=', report_period_id),
                 ('kpi_assessment_id.state', '=', 'approve'),
                 ('employee_id', '=', employee_id),
                 ('kpi_assessment_id.department_id', '=',
                  division_department.id)])
            assign_standard = 0
            actual_standard = 0
            assessment_rounds = []
            if assessment_item_record:
                kpi_report = assessment_item_record[0].kpi_report_item_id.kpi_report_id
                if kpi_report:
                    assign_standard = kpi_report.saved_job_standard or 0
                    actual_standard = kpi_report.saved_actual_standard or 0
                assessment_record = assessment_item_record[0].kpi_assessment_id
                approve_datetime = assessment_record.approve_datetime or ''
                for assessment_round in assessment_record.round_ids:
                    assessment_rounds.append({
                        'id': assessment_round.id,
                        'name': assessment_round.assessment_round_id.name or '',
                        'description': assessment_round.assessment_round_id.description or '',
                        'status': assessment_round.status or '',
                        'user_ids': assessment_round.assessment_round_id.assignment_ids.assignment_code_id.employee_id.user_id.ids,
                    })
                for item in assessment_item_record:
                    if item.kpi_id.kpi_category_id.category_type == 'professional':
                        employee_kpi_data['professional'].append(
                            self._prepare_kpi_item_data(item))
                    elif item.kpi_id.kpi_category_id.category_type == 'management':
                        employee_kpi_data['management'].append(
                            self._prepare_kpi_item_data(item))
                    elif item.kpi_id.kpi_category_id.category_type == 'employee':
                        employee_kpi_data['personal'].append(
                            self._prepare_kpi_item_data(item))
            kpi_personal_percent = 0
            kpi_management_percent = 0
            if len(employee_kpi_data.get('personal', [])) > 0:
                kpi_personal_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_personal_percent', 20)
            if len(employee_kpi_data.get('management', [])) > 0:
                kpi_management_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_management_percent', 25)
            return {
                "employee_id": {
                    "id": employee.id,
                    "name": employee.name,
                    "code": employee.barcode
                },
                "assign_standard": assign_standard,
                "actual_standard": actual_standard,
                "approve_datetime": approve_datetime,
                "assessment_rounds": assessment_rounds,
                "kpi_personal_percent": kpi_personal_percent,
                "kpi_management_percent": kpi_management_percent,
                'kpi_professional_percent': 100 - kpi_management_percent - kpi_personal_percent,
                "kpi_data": employee_kpi_data,
            }
