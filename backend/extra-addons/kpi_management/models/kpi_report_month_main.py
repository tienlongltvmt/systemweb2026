# -*- coding:utf-8 -*-
import logging

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models
from datetime import date, datetime
from openpyxl import Workbook
from openpyxl.styles import (
    Font, PatternFill, Alignment, Border, Side
)
from openpyxl.utils import get_column_letter
import io
import os
import base64
from copy import copy
from openpyxl import load_workbook, Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.drawing.image import Image as XLImage
import shutil
import tempfile
import unicodedata
import re

# ===========================================================================
#  HELPER – style & border dùng chung
# ===========================================================================

def _thin_border():
    thin = Side(style='thin')
    return Border(left=thin, right=thin, top=thin, bottom=thin)


def _center_align(wrap=True):
    return Alignment(horizontal='center', vertical='center', wrap_text=wrap)


def _left_align(wrap=True):
    return Alignment(horizontal='left', vertical='center', wrap_text=wrap)

def nowrap_left_align(wrap=True):
    return Alignment(horizontal='left', vertical='center', wrap_text=wrap)


def _header_font(bold=True, size=10):
    return Font(name='Times New Roman', bold=bold, size=size)


def _cell_font(bold=False, size=10):
    return Font(name='Times New Roman', bold=bold, size=size)


def _green_fill():
    return PatternFill('solid', start_color='92D050', end_color='92D050')


def _light_green_fill():
    return PatternFill('solid', start_color='E2EFDA', end_color='E2EFDA')


def _gray_fill():
    return PatternFill('solid', start_color='D9D9D9', end_color='D9D9D9')


def _apply_style(cell, font=None, fill=None, alignment=None, border=None):
    if font:      cell.font = font
    if fill:      cell.fill = fill
    if alignment: cell.alignment = alignment
    if border:    cell.border = border


def _write_and_merge(ws, row, col_start, col_end, value,
                     font=None, fill=None, alignment=None, border=None):
    """Ghi giá trị vào ô đầu rồi merge từ col_start đến col_end."""
    cell = ws.cell(row=row, column=col_start, value=value)
    _apply_style(cell, font=font, fill=fill, alignment=alignment)
    if col_end > col_start:
        ws.merge_cells(
            start_row=row, start_column=col_start,
            end_row=row, end_column=col_end
        )
        # Áp border cho toàn bộ ô được merge
        if border:
            for c in range(col_start, col_end + 1):
                ws.cell(row=row, column=c).border = border
    elif border:
        cell.border = border
    return cell


def _fmt_hours(h):
    if not h:
        return ''
    total_min = int(round(float(h) * 60))
    return f'{total_min // 60} giờ {total_min % 60:02d} phút'


def _fmt_date(d):
    if not d:
        return ''
    if hasattr(d, 'strftime'):
        return d.strftime('%d/%m/%Y')
    try:
        from datetime import datetime
        return datetime.strptime(str(d)[:10], '%Y-%m-%d').strftime('%d/%m/%Y')
    except Exception:
        return str(d)[:10]


def _dark_green_fill():
    return PatternFill('solid', start_color='375623', end_color='375623')


def _blue_fill():
    return PatternFill('solid', start_color='D9E1F2', end_color='D9E1F2')


def normalize_filename(text):
    if not text:
        return 'unknown'

    # Bỏ dấu
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')

    # Đổi đ -> d
    text = text.replace('đ', 'd').replace('Đ', 'D')

    # Lowercase
    text = text.lower()

    # Replace ký tự không hợp lệ -> _
    text = re.sub(r'[^a-z0-9]+', '_', text)

    # Remove _ dư ở đầu/cuối
    text = text.strip('_')

    return text


class KPIReportMonthMain(models.Model):
    _name = 'kpi.report.month.main'
    _rec_name = 'name'
    _description = 'Báo cáo công việc'
    _order = 'create_date DESC, id DESC'

    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('sent', _('Chờ duyệt')),
                                        ('reject', _('Từ chối')),
                                        ('cancel', _('Hủy')),
                                        ('approve', _('Duyệt'))],
                             default='draft', index=True,
                             string=_('Trạng thái'))
    name = fields.Char(string="Tên", required=True)
    code = fields.Char(string='Mã', required=True)
    version = fields.Char(string='Version')
    old_version_id = fields.Many2one('kpi.report.month.main',
                                     'Phiên bản cũ',
                                     index=True)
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
    employee_id = fields.Many2one('hr.employee', 'Nhân viên', index=True)
    report_type = fields.Selection(
        [('employee', 'Cá nhân'), ('department', 'Đơn vị')],
        string='Loại báo cáo', required=True)
    kpi_assign_target_id = fields.Many2one('kpi.assign.target.month.main',
                                           string='Bảng giao việc chi tiết',
                                           index=True)
    kpi_assign_employee_id = fields.Many2one('kpi.assign.employee.month.main',
                                             string='Bảng phân bổ chỉ tiêu cá nhân',
                                             index=True)

    request_item_ids = fields.One2many('kpi.report.request.month.item',
                                       'kpi_report_id',
                                       string="Chi tiết công việc")
    kpi_item_ids = fields.One2many('kpi.report.kpi.month.item',
                                   'kpi_report_id',
                                   string="Chi tiết chỉ tiêu")

    # Lưu định mức tại thời điểm tạo/duyệt báo cáo (do định mức có thể biến thiên)
    saved_job_standard = fields.Float(string="Tổng định mức giao đã lưu", default=0)
    saved_actual_standard = fields.Float(string="Tổng định mức thực tế đã lưu", default=0)
    days_off = fields.Float(string="Số ngày nghỉ", default=0, help="Số ngày nghỉ ốm, nghỉ phép")

    def get_employee_work_standard(self, employee_id, kpi_assign_target_id):
        """
        Lấy định mức của nhân viên từ Bảng giao việc chi tiết.
        Trả về total_job_standard và total_actual_standard.
        """
        kpi_assign_target = self.env['kpi.assign.target.month.main'].browse(kpi_assign_target_id)
        if not kpi_assign_target.exists():
            raise ValidationError('Không tồn tại bản ghi Giao việc chi tiết!')

        employee = self.env['hr.employee'].browse(employee_id)
        if not employee.exists():
            raise ValidationError('Không tồn tại bản ghi Nhân viên!')

        work_detail = kpi_assign_target.get_employee_work_detail(employee_id)
        employee_data = work_detail.get('employee', {})

        return {
            'total_job_standard': employee_data.get('total_job_standard', 0),
            'total_actual_standard': employee_data.get('total_actual_standard', 0),
        }

    def _get_published_model_action(self):
        published_model_action = super(KPIReportMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'check_create_employee_report',
            'check_create_department_report',
            'create_report',
            'get_detail',
            'action_delete',
            'action_submit',
            'action_approve',
            'action_reject',
            'action_update',
            'get_list',
            'action_cancel',
            'update_lastest_kpi_assign_target',
            'get_lastest_kpi_assign_target',
            'get_month_report',
            'export_report_detail',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIReportMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'check_create_employee_report': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'check_create_department_report': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'create_report': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_report_user',
                'kpi_management.res_permissions_kpi_report_setting'],
            'action_delete': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'action_submit': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'action_approve': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'action_reject': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'action_update': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_report_user',
                'kpi_management.res_permissions_kpi_report_setting'],
            'action_cancel': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'update_lastest_kpi_assign_target': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'get_lastest_kpi_assign_target': [
                'kpi_management.res_permissions_kpi_report_setting'],
            'get_month_report': [
                'kpi_management.res_permissions_kpi_report_user',
                'kpi_management.res_permissions_kpi_report_setting'],
        })
        return published_action_permissions

    def check_create_employee_report(self, employee_id=False,
                                     report_period_id=False):
        report_period_env = self.env['kpi.masterdata.report.period']
        employee = self.env['hr.employee'].browse(employee_id)
        current_period = report_period_env.browse(report_period_id)
        if not employee.exists() or not current_period.exists():
            raise ValidationError('Nhân viên hoặc Kỳ báo cáo không tồn tại!')
        if employee.department_id != self.env.user.department_id:
            raise ValidationError('Bạn không có quyền thực hiện hành động này!')
        kpi_assign_domain = [('state', '=', 'active'),
                             ('department_id', '=', employee.department_id.id),
                             ('monthly_period_id', '=',
                              current_period.monthly_period_id.id)]
        assign_target = self.env['kpi.assign.target.month.main'].search(
            kpi_assign_domain, limit=1,
            order='create_date DESC')
        if not assign_target:
            raise ValidationError('Chưa tồn tại bảng giao việc Hiệu lực của đơn vị tại kỳ kế hoạch!')
        assign_employee = self.env['kpi.assign.employee.month.main'].search(
            kpi_assign_domain, limit=1,
            order='create_date DESC')
        if not assign_employee:
            raise ValidationError(
                'Chưa có Bảng phân bổ chỉ tiêu cá nhân hiệu lực của đơn vị!')
        exist_record = self.search([('employee_id', '=', employee_id),
                                    ('report_type', '=', 'employee'),
                                    ('report_period_id', '=',
                                     report_period_id)], limit=1,
                                   order='create_date DESC')
        if not exist_record:
            prev_period = report_period_env.search(
                [('sequence', '<', current_period.sequence),
                 ('monthly_period_id', '=', current_period.monthly_period_id.id)],
                order='sequence desc',
                limit=1
            )
            next_period = report_period_env.search(
                [('sequence', '>', current_period.sequence),
                 ('monthly_period_id', '=', current_period.monthly_period_id.id)],
                order='sequence asc',
                limit=1
            )
            requests_data = self.get_employee_requests(assign_target,
                                                       employee.user_id.id,
                                                       prev_period,
                                                       current_period,
                                                       next_period)
            kpi_data = self.get_kpi_list(assign_employee,
                                         employee.id, employee.user_id.id,
                                         employee.department_id.id,
                                         requests_data.get('request_ids', []),
                                         report_period_id)
            kpi_personal_percent = 0
            kpi_management_percent = 0
            if len(kpi_data.get('personal', [])) > 0:
                kpi_personal_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_personal_percent', 20)
            if len(kpi_data.get('management', [])) > 0:
                kpi_management_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_management_percent', 25)

            # Tính toán các chỉ số định mức công việc cho báo cáo cá nhân (case 3)
            try:
                work_standard = self.get_employee_work_standard(employee.id, assign_target.id)
                total_job_standard = work_standard.get('total_job_standard', 0)
                total_actual_standard = work_standard.get('total_actual_standard', 0)
            except:
                total_job_standard = 0
                total_actual_standard = 0

            # Tính % tiến độ công việc từ danh sách công việc
            request_list = requests_data.get('current_period', [])
            total_progress = sum(item.get('request_id', {}).get('request_progress', 0) for item in request_list)
            work_progress_percent = round(total_progress / len(request_list), 2) if len(request_list) > 0 else 0

            # Số ngày nghỉ mặc định = 0 khi tạo mới
            days_off = 0

            # Tính các chỉ số định mức công việc
            work_standard_indicators = self._calculate_work_standard_indicators(
                total_job_standard,
                total_actual_standard,
                days_off,
                work_progress_percent
            )

            # Tính Tổng KPI kỳ báo cáo
            kpi_professional_percent = 100 - int(kpi_management_percent) - int(kpi_personal_percent)
            total_kpi_report_percent = self._calculate_total_kpi_report(
                kpi_data,
                int(kpi_professional_percent),
                int(kpi_personal_percent),
                int(kpi_management_percent)
            )

            data = {
                'case': 3,
                'approver_ids': employee.parent_id.user_id.ids,
                'kpi_assign_target_id': assign_target.id,
                'kpi_assign_target_data': {
                    'name': assign_target.name or '',
                    'code': assign_target.code or '',
                    'version': assign_target.version or '',
                    'state': assign_target.state or '',
                },
                'kpi_assign_employee_id': assign_employee.id,
                'kpi_personal_percent': kpi_personal_percent,
                'kpi_management_percent': kpi_management_percent,
                'kpi_professional_percent': kpi_professional_percent,
                'requests_data': requests_data,
                'kpi_data': kpi_data,
                # Các trường định mức công việc
                'total_job_standard': total_job_standard,
                'total_actual_standard': total_actual_standard,
                'days_off': work_standard_indicators.get('days_off', 0),
                'work_progress_percent': work_standard_indicators.get('work_progress_percent', 0),
                'reduced_standard_by_leave': work_standard_indicators.get('reduced_standard_by_leave', 0),
                'total_actual_work_standard': work_standard_indicators.get('total_actual_work_standard', 0),
                'standard_percentage': work_standard_indicators.get('standard_percentage', 0),
                'assigned_standard_percentage': work_standard_indicators.get('assigned_standard_percentage', 0),
                'actual_efficiency_percentage': work_standard_indicators.get('actual_efficiency_percentage', 0),
                # Tổng KPI kỳ báo cáo
                'total_kpi_report_percent': total_kpi_report_percent,
            }
        else:
            if exist_record.state == 'draft':
                data = {
                    'case': 1,
                    'lastest_kpi_assign_target': {
                        'id': assign_target.id,
                        'name': assign_target.name or '',
                        'code': assign_target.code or '',
                        'version': assign_target.version or '',
                        'state': assign_target.state or '',
                    },
                    'record_id': exist_record.get_detail()
                }
            else:
                data = {
                    'case': 2,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    def check_create_department_report(self, department_id=False,
                                       report_period_id=False):
        report_period_env = self.env['kpi.masterdata.report.period']
        department = self.env['hr.department'].browse(department_id)
        current_period = report_period_env.browse(report_period_id)
        if not department.exists() or not current_period.exists():
            raise ValidationError('Đơn vị hoặc Kỳ báo cáo không tồn tại!')
        exist_record = self.search([('department_id', '=', department_id),
                                    ('report_type', '=', 'department'),
                                    ('report_period_id', '=',
                                     report_period_id)], limit=1,
                                   order='create_date DESC')
        if not exist_record:
            case_type = 'create'
            employee_reports_summary = {}
            child_department_report_summary = {}
            # Nếu đơn vị có con thì load từ báo cáo đơn vị con, nếu ko có con thì load từ báo cáo nhân viên
            if not department.child_ids:
                members = department.member_ids
                employee_need_report_count = 0
                for member in members:
                    if member.id == department.manager_id.id:
                        continue
                    employee_need_report_count += 1
                employee_reports_summary, employee_approve_report_count, employee_reports = self.get_employee_reports(
                    report_period_id, members, False)
                if employee_approve_report_count != employee_need_report_count:
                    case_type = 'error'
                report_request_items = employee_reports.request_item_ids
                report_kpi_items = employee_reports.kpi_item_ids
            else:
                child_department_report_summary, valid_report_count, child_department_reports = self.get_child_department_reports(
                    report_period_id, department.child_ids, False)
                if valid_report_count != len(department.child_ids):
                    case_type = 'error'
                report_request_items = child_department_reports.request_item_ids
                report_kpi_items = child_department_reports.kpi_item_ids

            objective_month_item_data = {}  # cache objective item data
            prev_period_requests = []
            current_period_requests = []
            next_period_requests = []
            request_ids = []

            # prefetch
            report_request_items.mapped('objective_month_item_id')
            report_request_items.mapped('request_id')
            report_request_items.mapped('report_period_id')
            report_kpi_items.mapped('kpi_id')

            for request_item in report_request_items:
                if request_item.request_id.status in ['flag_cancel', 'cancelled', 'flag_reject', 'rejected']:
                    continue
                request_ids.append(request_item.request_id.id)
                if request_item.objective_month_item_id.id not in objective_month_item_data:
                    objective_month_item_data[
                        request_item.objective_month_item_id.id] = {
                        'id': request_item.objective_month_item_id.id,
                        'name': request_item.objective_month_item_id.month_objective_name or '',
                        'code': request_item.objective_month_item_id.month_objective_code or '',
                    }
                request_general_data = self._get_request_general_data(
                    request_item.request_id)
                request_general_data['unplanned'] = request_item.unplanned
                item_data = {
                    'request_id': request_general_data,
                    'objective_month_item_id': objective_month_item_data[
                        request_item.objective_month_item_id.id],
                }
                if request_item.report_period_type == 'current':
                    current_period_requests.append(item_data)
                elif request_item.report_period_type == 'pre':
                    prev_period_requests.append(item_data)
                elif request_item.report_period_type == 'next':
                    next_period_requests.append(item_data)

            kpi_unit_data = {}  # cache kpi uom data
            professional_kpi_data = []
            management_kpi_data = []
            # trọng số, chỉ tiêu, giá trị lấy từ bảng giao đơn vị hiệu lực mới nhất
            kpi_metrics_data = {}
            kpi_assign_record = self.get_lastest_kpi_assign_record(department_id, current_period.monthly_period_id.id)
            for assign_item in kpi_assign_record.item_ids:
                if assign_item.kpi_id.id not in kpi_metrics_data:
                    period_item = assign_item.period_report_ids.filtered(
                        lambda p: p.report_period_id.id == current_period.id)
                    kpi_metrics_data[assign_item.kpi_id.id] = {
                        'assign_ratio': assign_item.assign_ratio,
                        'assign_amount': period_item and period_item[0].amount or assign_item.assign_amount,
                        'target_amount': assign_item.amount,
                    }
            kpi_ids = report_kpi_items.kpi_id.ids
            kpi_progress_detail = self.get_kpi_request_progress(
                kpi_ids, False, department_id, request_ids,
                report_period_id)
            inserted_kpi_ids = []
            for kpi_item in report_kpi_items:
                if kpi_item.kpi_id.id in inserted_kpi_ids:
                    continue
                inserted_kpi_ids.append(kpi_item.kpi_id.id)
                if kpi_item.kpi_id.kpi_unit_id.id not in kpi_unit_data:
                    kpi_unit_data[kpi_item.kpi_id.kpi_unit_id.id] = {
                        'id': kpi_item.kpi_id.kpi_unit_id.id,
                        'name': kpi_item.kpi_id.kpi_unit_id.name,
                    }
                if kpi_item.kpi_id.kpi_category_id.category_type == 'professional':
                    kpi_metric = kpi_metrics_data.get(kpi_item.kpi_id.id, {})
                    professional_kpi_data.append({
                        'id': kpi_item.kpi_id.id,
                        'name': kpi_item.kpi_id.kpi_name or '',
                        'code': kpi_item.kpi_id.kpi_code or '',
                        'formula': kpi_item.kpi_id.formula or '',
                        'kpi_type': kpi_item.kpi_id.kpi_type or '',
                        'is_kpi_assigned': kpi_item.is_kpi_assigned,
                        'assign_ratio': kpi_metric.get('assign_ratio', 0),
                        'target_amount': kpi_metric.get('target_amount', 0),
                        'assign_amount': kpi_metric.get('assign_amount', 0),
                        'system_amount': 0,
                        'progress': kpi_progress_detail.get(kpi_item.kpi_id.id,
                                                            0),
                        'completion_rate': 0,
                        'uom': kpi_unit_data[kpi_item.kpi_id.kpi_unit_id.id]
                    })
            management_kpi_records = self.env['kpi.masterdata.kpi'].search(
                [('kpi_category_id.category_type', '=', 'management')])
            for kpi in management_kpi_records:
                management_kpi_data.append(self.prepare_kpi_data(kpi))
            kpi_management_percent = 0
            if len(management_kpi_data) > 0:
                kpi_management_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_management_percent', 25)
            manager_requests = self.get_manager_requests(department,
                                                         current_period)
            prev_period_requests += manager_requests.get('prev_period', [])
            current_period_requests += manager_requests.get('current_period',
                                                            [])
            next_period_requests += manager_requests.get('next_period', [])

            # Tính toán các chỉ số định mức công việc cho trường hợp tạo mới
            total_job_standard = 0
            total_actual_standard = 0

            if employee_reports_summary:
                # Đơn vị không có con: Tính trung bình từ báo cáo nhân viên
                for emp_summary in employee_reports_summary:
                    total_job_standard += emp_summary.get('total_job_standard', 0)
                    total_actual_standard += emp_summary.get('total_actual_standard', 0)

                employee_count = len(employee_reports_summary)
                avg_job_standard = round(total_job_standard / employee_count, 2) if employee_count > 0 else 0
                avg_actual_standard = round(total_actual_standard / employee_count, 2) if employee_count > 0 else 0

                # Tính trung bình số ngày nghỉ và tiến độ công việc từ các báo cáo đã duyệt
                avg_days_off, avg_work_progress = self._get_department_averages(employee_reports_summary)

            elif child_department_report_summary:
                # Đơn vị có con: Tính từ báo cáo đơn vị con
                total_days_off = 0
                total_work_progress = 0
                approved_reports_count = 0

                for dept_summary in child_department_report_summary:
                    if dept_summary.get('report_id', 0) > 0 and dept_summary.get('report_state') == 'approve':
                        dept_report = self.browse(dept_summary['report_id'])
                        if dept_report.exists():
                            total_job_standard += dept_report.saved_job_standard or 0
                            total_actual_standard += dept_report.saved_actual_standard or 0
                            total_days_off += dept_report.days_off or 0
                            dept_progress = dept_report._get_employee_work_progress()
                            total_work_progress += dept_progress
                            approved_reports_count += 1

                dept_count = len(child_department_report_summary)
                avg_job_standard = round(total_job_standard / dept_count, 2) if dept_count > 0 else 0
                avg_actual_standard = round(total_actual_standard / dept_count, 2) if dept_count > 0 else 0
                avg_days_off = round(total_days_off / approved_reports_count, 2) if approved_reports_count > 0 else 0
                avg_work_progress = round(total_work_progress / approved_reports_count,
                                          2) if approved_reports_count > 0 else 0

            else:
                avg_job_standard = 0
                avg_actual_standard = 0
                avg_days_off = 0
                avg_work_progress = 0

            # Tính các chỉ số định mức công việc
            work_standard_indicators = self._calculate_work_standard_indicators(
                avg_job_standard,
                avg_actual_standard,
                avg_days_off,
                avg_work_progress
            )

            # Tính Tổng KPI kỳ báo cáo
            kpi_professional_percent = 100 - int(kpi_management_percent)
            kpi_data = {
                'professional': professional_kpi_data,
                'management': management_kpi_data,
            }
            total_kpi_report_percent = self._calculate_total_kpi_report(
                kpi_data,
                int(kpi_professional_percent),
                0,  # kpi_personal_percent = 0 cho báo cáo đơn vị
                int(kpi_management_percent)
            )

            data = {
                'case': 3,
                'case_type': case_type,
                'approver_ids': department.manager_id.parent_id.user_id.ids,
                'employee_reports_summary': employee_reports_summary,
                'child_department_report_summary': child_department_report_summary,
                'kpi_personal_percent': 0,
                'kpi_management_percent': kpi_management_percent,
                'kpi_professional_percent': kpi_professional_percent,
                'requests_data': {
                    'prev_period': prev_period_requests,
                    'current_period': current_period_requests,
                    'next_period': next_period_requests,
                },
                'kpi_data': kpi_data,
                # Các trường định mức công việc
                'days_off': work_standard_indicators.get('days_off', 0),
                'work_progress_percent': work_standard_indicators.get('work_progress_percent', 0),
                'reduced_standard_by_leave': work_standard_indicators.get('reduced_standard_by_leave', 0),
                'total_actual_work_standard': work_standard_indicators.get('total_actual_work_standard', 0),
                'standard_percentage': work_standard_indicators.get('standard_percentage', 0),
                'assigned_standard_percentage': work_standard_indicators.get('assigned_standard_percentage', 0),
                'actual_efficiency_percentage': work_standard_indicators.get('actual_efficiency_percentage', 0),
                # Tổng KPI kỳ báo cáo
                'total_kpi_report_percent': total_kpi_report_percent,
            }
        else:
            if exist_record.state == 'draft':
                data = {
                    'case': 1,
                    'record_id': exist_record.get_detail()
                }
            else:
                data = {
                    'case': 2,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    def get_lastest_kpi_assign_record(self, department_id, monthly_period_id):
        kpi_assign_record = self.env['kpi.assign.month.main'].search([
            ('department_id', '=', department_id),
            ('monthly_period_id', '=',
             monthly_period_id)], limit=1,
            order='create_date DESC')
        return kpi_assign_record

    def _get_request_general_data(self, request):
        job_standard, actual_standard = request.get_job_standard_data()
        if request.child_ids:
            actual_standard = 0
        return {
            'id': request.id,
            'name': request.name or '',
            'name_request': request.name_request or '',
            'date_assigned': request.date_assigned or request.create_date,
            'deadline_date': request.deadline_date or '',
            'employee_actual_complete_date': request.employee_actual_complete_date or '',
            'type': request.type or '',
            "user_id": {
                "id": request.user_id.id or 0,
                "name": request.user_id.name or '',
                'avatar': request.user_id.get_avatar_url(),
                'email': request.user_id.email,
            },
            "parent_id": {
                "id": request.parent_id.id or 0,
                "name": request.parent_id.name or '',
                'name_request': request.parent_id.name_request or '',
                'deadline_date': request.parent_id.deadline_date or '',
                'request_progress': request.parent_id.get_display_request_progress() if request.parent_id else 0,
                "user_id": {
                    "id": request.parent_id.user_id.id or 0,
                    "name": request.parent_id.user_id.name or '',
                    'avatar': request.parent_id.user_id.get_avatar_url(),
                    'email': request.parent_id.user_id.email or '',
                },
            },
            'expect_work_result': request.expect_work_result or '',
            'request_progress': request.get_display_request_progress(),
            'state': request.get_style_by_status(),
            'job_standard': job_standard,
            'kpi_id': {
                'id': request.kpi_id.id or 0,
                'name': request.kpi_id.kpi_name or '',
                'code': request.kpi_id.kpi_code or '',
            },
            'actual_standard': actual_standard,
            'display_type': request.display_type or ''
        }

    def get_employee_requests(self, kpi_assign_target, user_id, prev_period,
                              current_period, next_period):
        # danh sách công việc phân công cho nhân sự, nhóm theo loại kỳ báo cáo
        if not kpi_assign_target.kpi_plan_id:
            raise ValidationError('Không có dữ liệu Kế hoạch công việc!')
        plan_request_obj_month_item_rel = {}
        plan_request_ids = []
        for item in kpi_assign_target.kpi_plan_id.item_ids:
            plan_request_ids.append(item.request_id.id)
            if item.request_id.parent_id:
                plan_request_ids.append(item.request_id.parent_id.id)
            plan_request_obj_month_item_rel[
                item.request_id.id] = {
                'id': item.objective_month_item_id.id,
                'name': item.objective_month_item_id.month_objective_name,
                'code': item.objective_month_item_id.month_objective_code,
            }
        domain = [
            ('user_id', '=', user_id), '|',
            ('id', 'in', plan_request_ids),
            ('parent_id', 'in', plan_request_ids),
            ('status', 'not in', ['flag_cancel', 'flag_reject'])
        ]

        # Loại bỏ: Công việc sinh tờ trình tự động (Mục tiêu, Kế hoạch, Bảng giao)
        domain.extend([
            ('kpi_objective_year_main_id', '=', False),
            ('kpi_plan_id', '=', False),
            ('kpi_assign_id', '=', False)
        ])
        domain.extend([
            '|',
            ('parent_id', '=', False),
            '&', ('parent_id.kpi_objective_year_main_id', '=', False),
            '&', ('parent_id.kpi_plan_id', '=', False),
            ('parent_id.kpi_assign_id', '=', False)
        ])

        employee_requests = self.env['request.request'].search(domain)

        report_period_ids = [current_period.id]
        if next_period:
            report_period_ids.append(next_period.id)
        if prev_period:
            report_period_ids.append(prev_period.id)
        assign_target_items = self.env['kpi.assign.target.month.item'].search(
            [('kpi_assign_target_id', '=', kpi_assign_target.id),
             ('request_id.user_id', '=', user_id)])

        request_report_period_rel = {}
        for target_item in assign_target_items:
            if target_item.report_period_id:
                request_report_period_rel[
                    target_item.request_id.id] = target_item.report_period_id.id
        prev_period_requests = []
        current_period_requests = []
        next_period_requests = []
        for request in employee_requests:
            request_obj_month_item = {}
            if request.id in plan_request_obj_month_item_rel:
                request_obj_month_item = plan_request_obj_month_item_rel.get(
                    request.id, {})
            elif request.parent_id.id in plan_request_obj_month_item_rel:
                request_obj_month_item = plan_request_obj_month_item_rel.get(
                    request.parent_id.id, {})
            request_general_data = self._get_request_general_data(request)
            unplanned = False
            if request.id not in kpi_assign_target.kpi_plan_id.item_ids.request_id.ids:
                unplanned = True
            request_general_data['unplanned'] = unplanned
            item_data = {
                'request_id': request_general_data,
                'objective_month_item_id': request_obj_month_item,
            }
            request_report_period = request_report_period_rel.get(request.id,
                                                                  False)
            if request_report_period:
                if request_report_period == current_period.id:
                    current_period_requests.append(item_data)
                elif request_report_period == prev_period.id:
                    prev_period_requests.append(item_data)
                elif request_report_period == next_period.id:
                    next_period_requests.append(item_data)
            else:
                if request.deadline_date.date() > current_period.to_date:
                    next_period_requests.append(item_data)
                elif current_period.start_date <= request.deadline_date.date() <= current_period.to_date:
                    current_period_requests.append(item_data)
                elif request.deadline_date.date() < current_period.start_date or (
                        request.request_progress == 100 and request.employee_actual_complete_date and current_period.start_date <= request.employee_actual_complete_date.date() <= current_period.to_date):
                    prev_period_requests.append(item_data)
        return {
            'prev_period': prev_period_requests,
            'current_period': current_period_requests,
            'next_period': next_period_requests,
            'request_ids': employee_requests.ids,
        }

    def get_manager_requests(self, department, current_period):
        # lấy danh sách công việc nằm trong kế hoạch hiệu lực mới nhất của đơn vị
        # công việc được gán với kỳ báo cáo
        prev_period_requests = []
        current_period_requests = []
        next_period_requests = []
        request_ids = []
        if department.manager_id.user_id and current_period:
            plan = self.env['kpi.plan.month.main'].search(
                [('state', '=', 'active'), ('monthly_period_id', '=',
                                            current_period.monthly_period_id.id),
                 ('department_id', '=', department.id)],
                order='create_date DESC', limit=1)
            if plan:
                objective_month_item_data = {}
                plan_request_obj_month_item_rel = {}
                plan_request_ids = []
                plan.item_ids.mapped('objective_month_item_id')
                for item in plan.item_ids:
                    # if item.request_id.status in ['flag_cancel', 'cancelled', 'flag_reject', 'rejected']:
                    #     continue

                    if item.request_id.status in ['flag_cancel', 'flag_reject']:
                        continue
                    if item.objective_month_item_id.id not in objective_month_item_data:
                        objective_month_item_data[
                            item.objective_month_item_id.id] = {
                            'id': item.objective_month_item_id.id,
                            'name': item.objective_month_item_id.month_objective_name,
                            'code': item.objective_month_item_id.month_objective_code,
                        }
                    plan_request_ids.append(item.request_id.id)
                    if item.request_id.parent_id:
                        plan_request_ids.append(item.request_id.parent_id.id)
                        plan_request_obj_month_item_rel[
                            item.request_id.parent_id.id] = \
                            objective_month_item_data[
                                item.objective_month_item_id.id]
                    plan_request_obj_month_item_rel[
                        item.request_id.id] = objective_month_item_data[
                        item.objective_month_item_id.id]
                # danh sách công việc của đơn vị và nằm trong kế hoạch công việc của đơn vị
                # SUAP-2822
                domain = [('user_id', '=', department.manager_id.user_id.id),
                          '|', '|', ('id', 'in', plan_request_ids),
                          ('parent_id', 'in', plan_request_ids),
                          ('status', 'not in', ['flag_cancel', 'flag_reject']),
                          ('report_period_id', '=', current_period.id)]

                # Loại bỏ: Công việc sinh tờ trình tự động (Mục tiêu, Kế hoạch, Bảng giao)
                domain.extend([
                    ('kpi_objective_year_main_id', '=', False),
                    ('kpi_plan_id', '=', False),
                    ('kpi_assign_id', '=', False)
                ])
                domain.extend([
                    '|',
                    ('parent_id', '=', False),
                    '&', ('parent_id.kpi_objective_year_main_id', '=', False),
                    '&', ('parent_id.kpi_plan_id', '=', False),
                    ('parent_id.kpi_assign_id', '=', False)
                ])

                request_records = self.env['request.request'].search(domain)
                request_records.mapped('user_id')
                for request in request_records:
                    if request.status in ['flag_cancel', 'flag_reject']:
                        continue
                    request_data = self._get_request_general_data(request)
                    unplanned = False
                    if request.id not in plan_request_ids:
                        unplanned = True
                    request_data['unplanned'] = unplanned
                    request_obj_month_item_data = {
                        'id': 0,
                        'name': '',
                        'code': '',
                    }
                    if request.id in plan_request_obj_month_item_rel:
                        request_obj_month_item_data = \
                            plan_request_obj_month_item_rel[request.id]
                    elif request.parent_id.id in plan_request_obj_month_item_rel:
                        request_obj_month_item_data = \
                            plan_request_obj_month_item_rel[request.parent_id.id]
                    report_item = {
                        'request_id': request_data,
                        'objective_month_item_id': objective_month_item_data.get(
                            request.id, request_obj_month_item_data),
                    }
                    if request.deadline_date.date() > current_period.to_date:
                        next_period_requests.append(report_item)
                    elif current_period.start_date <= request.deadline_date.date() <= current_period.to_date:
                        current_period_requests.append(report_item)
                    elif request.deadline_date.date() < current_period.start_date or (
                            request.request_progress == 100 and request.employee_actual_complete_date and current_period.start_date <= request.employee_actual_complete_date.date() <= current_period.to_date):
                        prev_period_requests.append(report_item)
        return {
            'prev_period': prev_period_requests,
            'current_period': current_period_requests,
            'next_period': next_period_requests,
            'request_ids': request_ids,
        }

    def get_kpi_list(self, kpi_assign_employee_id, employee_id, user_id,
                     department_id, request_ids, report_period_id):
        kpi_data = {'professional': []}
        assign_employee_items = self.env[
            'kpi.assign.employee.month.item'].search(
            [('kpi_employee_id', '=', kpi_assign_employee_id.id),
             ('employee_id', '=', employee_id)])
        # Trọng số và Chỉ tiêu giao lấy từ Bảng giao KPI đơn vị
        kpi_assign_ratio_data = {}
        kpi_target_amount_data = {}
        for assign_item in kpi_assign_employee_id.kpi_assign_id.item_ids:
            if assign_item.kpi_id.id not in kpi_assign_ratio_data:
                kpi_assign_ratio_data[
                    assign_item.kpi_id.id] = assign_item.assign_ratio
            if assign_item.kpi_id.id not in kpi_target_amount_data:
                kpi_target_amount_data[
                    assign_item.kpi_id.id] = assign_item.amount
        kpi_unit_data = {}  # cache kpi unit
        has_employee_kpi = False
        has_manager_kpi = False
        kpi_progress_detail = self.get_kpi_request_progress(
            assign_employee_items.kpi_id.ids, user_id, department_id,
            request_ids,
            report_period_id)
        for item in assign_employee_items:
            if item.kpi_id:
                period_item = item.period_report_ids.filtered(lambda p: p.report_period_id.id == report_period_id)
                if item.kpi_id.kpi_unit_id.id not in kpi_unit_data:
                    kpi_unit_data[item.kpi_id.kpi_unit_id.id] = {
                        'id': item.kpi_id.kpi_unit_id.id,
                        'name': item.kpi_id.kpi_unit_id.name,
                    }
                kpi_data['professional'].append({
                    'id': item.kpi_id.id,
                    'name': item.kpi_id.kpi_name or '',
                    'code': item.kpi_id.kpi_code or '',
                    'kpi_type': item.kpi_id.kpi_type or '',
                    'assign_ratio': kpi_assign_ratio_data.get(item.kpi_id.id,
                                                              0),
                    'target_amount': kpi_target_amount_data.get(item.kpi_id.id,
                                                                0),
                    'assign_amount': period_item and period_item[0].assign_amount or item.assign_amount,
                    'is_kpi_assigned': item.is_kpi_assigned,
                    'system_amount': 0,
                    'progress': kpi_progress_detail.get(item.kpi_id.id, 0),
                    'completion_rate': 0,
                    'uom': kpi_unit_data[item.kpi_id.kpi_unit_id.id]
                })
            else:
                has_employee_kpi = item.is_employee_kpi
                has_manager_kpi = item.is_manager_kpi
        if has_employee_kpi:
            kpi_data['personal'] = []
            employee_kpi_records = self.env['kpi.masterdata.kpi'].search(
                [('kpi_category_id.category_type', '=', 'employee')])
            for kpi in employee_kpi_records:
                kpi_data['personal'].append(self.prepare_kpi_data(kpi))
        if has_manager_kpi:
            kpi_data['management'] = []
            management_kpi_records = self.env['kpi.masterdata.kpi'].search(
                [('kpi_category_id.category_type', '=', 'management')])
            for kpi in management_kpi_records:
                kpi_data['management'].append(
                    self.prepare_kpi_data(kpi))
        return kpi_data

    def prepare_kpi_data(self, kpi):
        return {
            'id': kpi.id,
            'name': kpi.kpi_name or '',
            'code': kpi.kpi_code or '',
            'formula': kpi.formula or '',
            'kpi_type': kpi.kpi_type or '',
            'ratio': kpi.ratio,
            'completion_rate': 0,
            'uom': {
                'id': kpi.kpi_unit_id.id or 0,
                'name': kpi.kpi_unit_id.name or '',
            }
        }

    def create_report(self, data, submit=False, upgrade=False):
        report_period_id = data.get('report_period_id', False)
        employee_id = data.get('employee_id', False)
        department_id = data.get('department_id', False)
        report_type = data.get('report_type', False)
        if report_type not in ['employee', 'department']:
            raise ValidationError('Dữ liệu loại báo cáo không hợp lệ!')
        if report_type == 'employee':
            department_id = False
            action_case = self.check_create_employee_report(employee_id,
                                                            report_period_id)
            if not upgrade and action_case.get('case', 0) != 3:
                raise ValidationError(
                    'Không thể tạo mới Báo cáo công việc cá nhân!')
            if upgrade and action_case.get('case', 0) != 2:
                raise ValidationError('Không thể nâng phiên bản!')
        else:
            employee_id = False
            action_case = self.check_create_department_report(department_id,
                                                              report_period_id)
            if not upgrade and (
                    action_case.get('case', 0) != 3 or action_case.get(
                'case_type',
                '') != 'create'):
                raise ValidationError(
                    'Không thể tạo mới Báo cáo công việc đơn vị!')
            if upgrade and action_case.get('case', 0) != 2:
                raise ValidationError('Không thể nâng phiên bản!')
        create_val = {
            'code': data.get('code', False),
            'name': data.get('name', False),
            'version': data.get('version', False),
            'old_version_id': data.get('old_version_id', False),
            'report_type': report_type,
            'report_period_id': report_period_id,
            'kpi_assign_target_id': data.get('kpi_assign_target_id', False),
            'kpi_assign_employee_id': data.get('kpi_assign_employee_id', False),
            'employee_id': employee_id,
            'department_id': department_id,
        }
        request_vals = []
        kpi_vals = []
        requests_data = data.get('requests_data', [])
        kpi_data = data.get('kpi_data', [])
        for request_item in requests_data:
            request_id_val = request_item.get('request_id', False)
            if request_id_val:
                request_id = self.env['request.request'].search([('id', '=', request_id_val)])
                if request_id and request_id.status in ('flag_cancel', 'flag_reject'):
                    continue
            item_val = {
                'request_id': request_item.get('request_id', False),
                'objective_month_item_id': request_item.get(
                    'objective_month_item_id', False),
                'report_period_id': request_item.get('report_period_id', False),
                'note': request_item.get('note', False),
                'unplanned': request_item.get('unplanned', False),
                'report_period_type': request_item.get('report_period_type',
                                                       'current'),
            }
            request_vals.append((0, 0, item_val))
        for kpi_item in kpi_data:
            item_val = {
                'kpi_id': kpi_item.get('kpi_id', False),
                'actual_amount': kpi_item.get('actual_amount', 0),
                'completion_rate': kpi_item.get('completion_rate', 0),
                'assign_ratio': kpi_item.get('assign_ratio', 0),
                'target_amount': kpi_item.get('target_amount', 0),
                'assign_amount': kpi_item.get('assign_amount', 0),
                'system_amount': kpi_item.get('system_amount', 0),
                'note': kpi_item.get('note', False),
                'is_kpi_assigned': kpi_item.get('is_kpi_assigned', False),
            }
            kpi_vals.append((0, 0, item_val))
        create_val['request_item_ids'] = request_vals
        create_val['kpi_item_ids'] = kpi_vals
        record = self.create(create_val)
        if submit:
            record.action_submit()
        return {
            'record': record.get_detail()
        }

    def get_general_data(self):
        result = {
            'id': self.id,
            'state': self.state or '',
            'name': self.name or '',
            'code': self.code or '',
            'version': self.version or '',
            'report_type': self.report_type,
            'report_period_id': self.report_period_id.get_detail(),
            'monthly_period_id': self.monthly_period_id.get_detail(),
            'yearly_period_id': self.monthly_period_id.yearly_period_id.get_detail(),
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
            },
            'employee_id': {
                'id': self.employee_id.id if self.employee_id else 0,
                'name': self.employee_id.name if self.employee_id else '',
                'code': self.employee_id.barcode if self.employee_id else '',
                'work_email': self.employee_id.work_email if self.employee_id and self.employee_id.work_email else '',
            },
            'kpi_assign_target_id': self.kpi_assign_target_id.id if self.kpi_assign_target_id else 0,
            'kpi_assign_target_data': {
                'name': self.kpi_assign_target_id.name or '',
                'code': self.kpi_assign_target_id.code or '',
                'version': self.kpi_assign_target_id.version or '',
                'state': self.kpi_assign_target_id.state or '',
            },
            'kpi_assign_employee_id': self.kpi_assign_employee_id.id if self.kpi_assign_employee_id else 0,
        }
        if self.old_version_id:
            result['old_version_id'] = {
                'id': self.old_version_id.id,
                'version': self.old_version_id.version or '',
                'name': self.old_version_id.name or '',
                'code': self.old_version_id.code or '',
            }
        else:
            result['old_version_id'] = {'id': 0, 'version': '', 'name': '',
                                        'code': ''}

        if not self.department_id and self.employee_id and self.employee_id.department_id:
            result['department_id'] = {
                'id': self.employee_id.department_id.id,
                'name': self.employee_id.department_id.name or '',
                'code': self.employee_id.department_id.code or '',
            }
        return result

    def _calculate_work_standard_indicators(self, total_job_standard, total_actual_standard, days_off,
                                            work_progress_percent):
        """
        Tính toán các chỉ số định mức công việc
        Args:
            total_job_standard: (6) Tổng định mức công việc
            total_actual_standard: (5) Tổng định mức giao
            days_off: Số ngày nghỉ
            work_progress_percent: % tiến độ công việc
        Returns:
            dict: Các chỉ số tính toán
        """
        hours_per_day = 8.0

        # (7a) Giảm trừ định mức theo thời gian nghỉ = Số ngày nghỉ * 8 giờ
        reduced_standard_by_leave = days_off * hours_per_day

        # (7) Tổng định mức thực tế = (5) * (% tiến độ công việc) / 100
        total_actual_work_standard = total_actual_standard * (work_progress_percent / 100)

        # (8) Tỷ lệ % định mức = (7) / (6) * 100%
        standard_percentage = round((total_actual_work_standard / total_job_standard) * 100,
                                    2) if total_job_standard > 0 else 0

        # (9) Tỷ lệ % giao định mức = (5) / ((6) - (7a)) * 100%
        denominator = total_job_standard - reduced_standard_by_leave
        assigned_standard_percentage = round((total_actual_standard / denominator) * 100, 2) if denominator > 0 else 0

        # (10) Tỷ lệ % hiệu suất thực tế = (7) / (5) * 100%
        actual_efficiency_percentage = round((total_actual_work_standard / total_actual_standard) * 100,
                                             2) if total_actual_standard > 0 else 0

        return {
            'days_off': days_off,
            'work_progress_percent': work_progress_percent,
            'reduced_standard_by_leave': reduced_standard_by_leave,  # (7a)
            'total_actual_work_standard': total_actual_work_standard,  # (7)
            'standard_percentage': standard_percentage,  # (8)
            'assigned_standard_percentage': assigned_standard_percentage,  # (9)
            'actual_efficiency_percentage': actual_efficiency_percentage,  # (10)
        }

    def _calculate_completion_percentage_by_kpi_type(self, actual_amount, assign_amount, kpi_type):
        if not kpi_type:
            return 0
        if kpi_type == 'qualitative':
            if actual_amount > 0:
                return 100
            return 0
        if not assign_amount or assign_amount == 0:
            return 0
        if kpi_type == 'positive':
            return (actual_amount / assign_amount) * 100
        return ((1 - (actual_amount / assign_amount)) + 1) * 100

    def _calculate_total_kpi_report(self, kpi_data, kpi_professional_percent, kpi_personal_percent,
                                    kpi_management_percent):
        """
        Tính Tổng KPI kỳ báo cáo
        Công thức: Σ[(Trọng số % * % hoàn thành) / (100 * Chỉ tiêu nhóm %)]
        Thực tế tính lại
            KPI nhóm = Σ(Trọng số % * % hoàn thành) / 100
            KPI tổng = Σ(KPI nhóm * Chỉ tiêu nhóm) / 100
        Args:
            kpi_data: Dict chứa danh sách KPI theo nhóm (professional, personal, management)
            kpi_professional_percent: Trọng số nhóm KPI chuyên môn (%)
            kpi_personal_percent: Trọng số nhóm KPI cá nhân (%)
            kpi_management_percent: Trọng số nhóm KPI quản lý (%)
        Returns:
            float: Tổng KPI kỳ báo cáo (%)
        """
        total_kpi = 0
        # KPI Chuyên môn (professional)
        professional_kpis = kpi_data.get('professional', [])
        professional_kpi = 0
        if kpi_professional_percent > 0:
            for kpi in professional_kpis:
                assign_ratio = kpi.get('assign_ratio', 0) or 0
                completion_rate = self._calculate_completion_percentage_by_kpi_type(
                    kpi.get('actual_amount', 0),
                    kpi.get('assign_amount', 0),
                    kpi.get('kpi_type', 0),
                )
                professional_kpi += assign_ratio * completion_rate

        # KPI Cá nhân (personal)
        personal_kpis = kpi_data.get('personal', [])
        personal_kpi = 0
        if kpi_personal_percent > 0:
            for kpi in personal_kpis:
                assign_ratio = kpi.get('ratio', 0) or 0
                completion_rate = self._calculate_completion_percentage_by_kpi_type(
                    kpi.get('actual_amount', 0),
                    assign_ratio,
                    kpi.get('kpi_type', 0),
                )
                personal_kpi += assign_ratio * completion_rate

        # KPI Quản lý (management)
        management_kpis = kpi_data.get('management', [])
        management_kpi = 0
        if kpi_management_percent > 0:
            for kpi in management_kpis:
                assign_ratio = kpi.get('ratio', 0) or 0
                completion_rate = self._calculate_completion_percentage_by_kpi_type(
                    kpi.get('actual_amount', 0),
                    assign_ratio,
                    kpi.get('kpi_type', 0),
                )
                management_kpi += assign_ratio * completion_rate

        total_kpi = (
                                professional_kpi * kpi_professional_percent + personal_kpi * kpi_personal_percent + management_kpi * kpi_management_percent) / 10000

        return round(total_kpi, 2)

    def _get_employee_work_progress(self):
        """Tính % tiến độ công việc trung bình cho báo cáo cá nhân"""
        if not self.request_item_ids:
            return 0

        total_progress = sum(
            item.request_id.get_display_request_progress() for item in self.request_item_ids if item.request_id)
        return round(total_progress / len(self.request_item_ids), 2) if len(self.request_item_ids) > 0 else 0

    def _get_department_averages(self, employee_reports_summary):
        """Tính trung bình days_off và work_progress cho báo cáo đơn vị"""
        total_days_off = 0
        total_work_progress = 0
        approved_reports_count = 0

        for emp_summary in employee_reports_summary:
            if emp_summary.get('report_id', 0) > 0:
                emp_report = self.browse(emp_summary['report_id'])
                if emp_report.exists() and emp_report.state == 'approve':
                    total_days_off += emp_report.days_off or 0
                    # Tính work_progress cho từng báo cáo
                    emp_progress = emp_report._get_employee_work_progress()
                    total_work_progress += emp_progress
                    approved_reports_count += 1

        avg_days_off = round(total_days_off / approved_reports_count, 2) if approved_reports_count > 0 else 0
        avg_work_progress = round(total_work_progress / approved_reports_count, 2) if approved_reports_count > 0 else 0

        return avg_days_off, avg_work_progress

    def get_detail(self):
        data = self.get_general_data()

        self.request_item_ids.mapped('request_id')
        self.request_item_ids.mapped('objective_month_item_id')
        self.request_item_ids.mapped('report_period_id')
        self.kpi_item_ids.mapped('kpi_id')

        objective_month_item_data = {}  # cache objective item data
        prev_period_requests = []
        approver_ids = []
        if self.employee_id and self.employee_id.parent_id and self.employee_id.parent_id.user_id:
            approver_ids.append(self.employee_id.parent_id.user_id.id)
        if self.department_id and self.department_id.manager_id and self.department_id.manager_id.parent_id:
            approver_ids.append(self.department_id.manager_id.parent_id.user_id.id)
        data['approver_ids'] = approver_ids
        current_period_requests = []
        next_period_requests = []
        for request_item in self.request_item_ids:
            if self.state in ('draft', 'sent') and request_item.request_id and request_item.request_id.status in (
            'flag_cancel', 'flag_reject'):
                request_item.unlink()
                continue
            if request_item.objective_month_item_id.id not in objective_month_item_data:
                objective_month_item_data[
                    request_item.objective_month_item_id.id] = {
                    'id': request_item.objective_month_item_id.id,
                    'name': request_item.objective_month_item_id.month_objective_name or '',
                    'code': request_item.objective_month_item_id.month_objective_code or '',
                }
            request_general_data = self._get_request_general_data(
                request_item.request_id)
            request_general_data['unplanned'] = request_item.unplanned
            # if self.state == 'approve':
            if self.state in ('sent', 'approve'):
                request_general_data['request_progress'] = request_item.request_progress
            item_data = {
                'request_id': request_general_data,
                'objective_month_item_id': objective_month_item_data[
                    request_item.objective_month_item_id.id],
                'note': request_item.note or '',
                'item_id': request_item.id,
            }
            if request_item.report_period_type == 'current':
                current_period_requests.append(item_data)
            elif request_item.report_period_type == 'pre':
                prev_period_requests.append(item_data)
            elif request_item.report_period_type == 'next':
                next_period_requests.append(item_data)
        data['requests_data'] = {
            "prev_period": prev_period_requests,
            "current_period": current_period_requests,
            "next_period": next_period_requests,
        }
        professional_kpi_data = []
        personal_kpi_data = []
        management_kpi_data = []
        kpi_unit_data = {}  # cache kpi unit
        kpi_progress_detail = self.get_kpi_request_progress(
            self.kpi_item_ids.kpi_id.ids, self.employee_id.user_id.id,
            self.department_id.id, self.request_item_ids.request_id.ids,
            self.report_period_id.id)
        for kpi_item in self.kpi_item_ids:
            if kpi_item.kpi_id.kpi_unit_id.id not in kpi_unit_data:
                kpi_unit_data[kpi_item.kpi_id.kpi_unit_id.id] = {
                    'id': kpi_item.kpi_id.kpi_unit_id.id,
                    'name': kpi_item.kpi_id.kpi_unit_id.name,
                }
            if kpi_item.kpi_id.kpi_category_id.category_type == 'professional':
                kpi_item_data = {
                    'item_id': kpi_item.id,
                    'id': kpi_item.kpi_id.id,
                    'name': kpi_item.kpi_id.kpi_name or '',
                    'code': kpi_item.kpi_id.kpi_code or '',
                    'formula': kpi_item.kpi_id.formula or '',
                    'kpi_type': kpi_item.kpi_id.kpi_type or '',
                    'assign_ratio': kpi_item.assign_ratio,
                    'target_amount': kpi_item.target_amount,
                    'assign_amount': kpi_item.assign_amount,
                    'is_kpi_assigned': kpi_item.is_kpi_assigned,
                    'system_amount': kpi_item.system_amount,
                    'progress': kpi_progress_detail.get(kpi_item.kpi_id.id, 0),
                    'completion_rate': kpi_item.completion_rate,
                    'uom': kpi_unit_data[kpi_item.kpi_id.kpi_unit_id.id],
                    'actual_amount': kpi_item.actual_amount,
                    'note': kpi_item.note or '',
                }
                # if self.state == 'approve':
                if self.state in ('sent', 'approve'):
                    kpi_item_data['progress'] = kpi_item.request_progress
                professional_kpi_data.append(kpi_item_data)
            elif kpi_item.kpi_id.kpi_category_id.category_type in ['employee',
                                                                   'management']:
                kpi_data = self.prepare_kpi_data(kpi_item.kpi_id)
                kpi_data['actual_amount'] = kpi_item.actual_amount
                kpi_data['completion_rate'] = kpi_item.completion_rate
                kpi_data['note'] = kpi_item.note or ''
                kpi_data['item_id'] = kpi_item.id
                if kpi_item.kpi_id.kpi_category_id.category_type == 'employee':
                    personal_kpi_data.append(kpi_data)
                else:
                    management_kpi_data.append(kpi_data)

        data['kpi_data'] = {
            "professional": professional_kpi_data,
            "personal": personal_kpi_data,
            "management": management_kpi_data,
        }
        kpi_personal_percent = 0
        kpi_management_percent = 0
        if len(personal_kpi_data) > 0:
            kpi_personal_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_personal_percent', 20)
        if len(management_kpi_data) > 0:
            kpi_management_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_management_percent', 25)
        data['kpi_personal_percent'] = kpi_personal_percent
        data['kpi_management_percent'] = kpi_management_percent
        data[
            'kpi_professional_percent'] = 100 - kpi_personal_percent - kpi_management_percent
        employee_reports_summary = []
        if self.report_type == 'department':
            members = self.department_id.member_ids
            employee_reports_summary, employee_approve_report_count, employee_reports = self.get_employee_reports(
                self.report_period_id.id, members, True)
        data['employee_reports_summary'] = employee_reports_summary

        # Map dữ liệu từ màn Kiểm soát khối lượng công việc
        if self.report_type == 'employee' and self.employee_id and self.kpi_assign_target_id:
            # Báo cáo cá nhân: Ưu tiên lấy từ DB nếu đã lưu
            if self.saved_job_standard > 0 or self.saved_actual_standard > 0:
                data['total_job_standard'] = self.saved_job_standard
                data['total_actual_standard'] = self.saved_actual_standard
            else:
                # Nếu chưa lưu, tính động từ API
                try:
                    work_standard = self.get_employee_work_standard(self.employee_id.id, self.kpi_assign_target_id.id)
                    data['total_job_standard'] = work_standard.get('total_job_standard', 0)
                    data['total_actual_standard'] = work_standard.get('total_actual_standard', 0)
                except:
                    data['total_job_standard'] = 0
                    data['total_actual_standard'] = 0

            total_job_standard = data.get('total_job_standard', 0)
            total_actual_standard = data.get('total_actual_standard', 0)
            days_off = self.days_off or 0
            work_progress_percent = self._get_employee_work_progress()
            data.update(
                self._calculate_work_standard_indicators(
                    total_job_standard,
                    total_actual_standard,
                    days_off,
                    work_progress_percent
                )
            )

        elif self.report_type == 'department' and employee_reports_summary:
            # Báo cáo đơn vị: Trung bình cộng từ các báo cáo cá nhân
            total_job_standard = 0
            total_actual_standard = 0
            for emp_report in employee_reports_summary:
                total_job_standard += emp_report.get('total_job_standard', 0)
                total_actual_standard += emp_report.get('total_actual_standard', 0)
            # Chia trung bình theo số nhân viên
            employee_count = len(employee_reports_summary)
            data['total_job_standard'] = round(total_job_standard / employee_count, 2) if employee_count > 0 else 0
            data['total_actual_standard'] = round(total_actual_standard / employee_count,
                                                  2) if employee_count > 0 else 0

            avg_job_standard = data.get('total_job_standard', 0)
            avg_actual_standard = data.get('total_actual_standard', 0)
            avg_days_off, avg_work_progress = self._get_department_averages(employee_reports_summary)
            data.update(
                self._calculate_work_standard_indicators(
                    avg_job_standard,
                    avg_actual_standard,
                    avg_days_off,
                    avg_work_progress
                )
            )
        else:
            data['total_job_standard'] = 0
            data['total_actual_standard'] = 0
            data.update(self._calculate_work_standard_indicators(0, 0, 0, 0))
        # Tính Tổng KPI kỳ báo cáo
        data['total_kpi_report_percent'] = self._calculate_total_kpi_report(
            data.get('kpi_data', {}),
            int(data.get('kpi_professional_percent', 0)),
            int(data.get('kpi_personal_percent', 0)),
            int(data.get('kpi_management_percent', 0))
        )

        return data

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

    def get_notification_body_content(self, action_type):
        self.ensure_one()
        start_date = self.report_period_id.start_date.strftime('%d/%m/%Y') if self.report_period_id.start_date else ''
        end_date = self.report_period_id.to_date.strftime('%d/%m/%Y') if self.report_period_id.to_date else ''
        date_range = f"{start_date} - {end_date}"

        prefix = ""
        name = ""
        if self.report_type == 'employee':
            prefix = "Báo cáo cá nhân"
            name = self.employee_id.name
        else:
            prefix = "Báo cáo đơn vị"
            name = self.department_id.name

        suffix = ""
        if action_type == 'start_cms':
            suffix = "chờ phê duyệt"
        elif action_type == 'approved':
            suffix = "đã được phê duyệt"
        elif action_type == 'refuse':
            suffix = "bị từ chối"

        return f"{prefix} {name} từ {date_range} {suffix}"

    def get_receivers_submit(self):
        """Trả về danh sách ID người nhận (string) cho hành động Gửi duyệt"""
        receiver_ids = []
        if self.report_type == 'employee':
            # Trưởng đơn vị của cá nhân
            dept = self.department_id or (self.employee_id.department_id if self.employee_id else False)
            if dept and dept.manager_id and dept.manager_id.user_id:
                receiver_ids.append(dept.manager_id.user_id.id)
        elif self.report_type == 'department':
            # Quản lý trực tiếp của trưởng đơn vị
            if self.department_id and self.department_id.manager_id and self.department_id.manager_id.parent_id:
                if self.department_id.manager_id.parent_id.user_id:
                    receiver_ids.append(self.department_id.manager_id.parent_id.user_id.id)

        valid_ids = list(set([str(uid) for uid in receiver_ids if uid]))
        return ','.join(valid_ids)

    def get_receivers_approve(self):
        """Trả về danh sách ID người nhận (string) cho hành động Duyệt"""
        receiver_ids = []
        if self.report_type == 'employee':
            # Đối tượng trong báo cáo (Employee)
            if self.employee_id:
                receiver_ids.append(self.employee_id.user_id.id)
        elif self.report_type == 'department':
            # Trưởng đơn vị báo cáo
            if self.department_id and self.department_id.manager_id:
                receiver_ids.append(self.department_id.manager_id.user_id.id)

        valid_ids = list(set([str(uid) for uid in receiver_ids if uid]))
        return ','.join(valid_ids)

    def get_receivers_refuse(self):
        """Trả về danh sách ID người nhận (string) cho hành động Từ chối"""
        # Logic giống phê duyệt
        return self.get_receivers_approve()

    def _send_kpi_notification(self, action_type):
        """
        Gửi thông báo sử dụng bas.push.noti
        action_type: 'start_cms' (Gửi duyệt), 'approved' (Duyệt), 'refuse' (Từ chối)
        """
        self.ensure_one()

        # Không cần tính toán user_ids ở đây nữa, template sẽ tự gọi các hàm get_receivers_*
        try:
            self.env['bas.push.noti'].action_push_noti(
                action_type=action_type,
                res_id=self.id,
                user_ids=None,  # Để template tự tính toán dựa trên partner_to
                model=self._name
            )
        except Exception as e:
            import logging
            _logger = logging.getLogger(__name__)
            _logger.error(
                f'Failed to send notification {action_type} for report {self.id}: {str(e)}')

    def get_report_work_standard_from_requests(self):
        """
        Tính tổng định mức dựa trên danh sách công việc (request_item_ids) của chính báo cáo đó.
        Dùng cho Báo cáo Đơn vị lấy số liệu từ các đầu việc trực tiếp (Request).
        """
        total_job = 0
        total_actual = 0

        for item in self.request_item_ids:
            # Lấy job_standard từ công việc gốc
            job, _ = item.request_id.get_job_standard_data()

            # Lấy tiến độ:
            # Nếu báo cáo đã duyệt (approve), ưu tiên lấy tiến độ đã chốt trên item
            # Nếu chưa duyệt, lấy tiến độ hiện tại (realtime)
            if self.state == 'approve' and item.request_progress > 0:
                progress = item.request_progress
            else:
                progress = item.request_id.get_display_request_progress()

            # Nếu request cha (có task con) thì không tính actual (giống logic _get_request_general_data)
            if item.request_id.child_ids:
                actual = 0
            else:
                # Tính actual theo công thức: Job * Progress %
                actual = job * (progress / 100.0)

            total_job += job
            total_actual += actual

        return round(total_job, 2), round(total_actual, 2)

    def action_submit(self):
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể Trình duyệt bản ghi ở trạng thái đang soạn thảo!')

        for request_item in self.request_item_ids:
            if request_item.request_id:
                request_item.write({'request_progress': request_item.request_id.get_display_request_progress()})

        kpi_progress_detail = self.get_kpi_request_progress(
            self.kpi_item_ids.kpi_id.ids, self.employee_id.user_id.id,
            self.department_id.id, self.request_item_ids.request_id.ids,
            self.report_period_id.id)
        for kpi_item in self.kpi_item_ids:
            progress = kpi_progress_detail.get(kpi_item.kpi_id.id, 0)
            kpi_item.write({'request_progress': progress})

        self.write({
            'state': 'sent',
        })

        # Gửi thông báo gửi duyệt
        self._send_kpi_notification('start_cms')

        return self.id

    def action_approve(self, progress_data={}):
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state != 'sent':
            raise ValidationError(
                'Chỉ có thể Duyệt bản ghi ở trạng thái Chờ duyệt!')

        self.write({
            'state': 'approve',
        })
        existing_request_items = {item.request_id.id: item for item in
                                  self.request_item_ids}
        existing_kpi_items = {item.kpi_id.id: item for item in
                              self.kpi_item_ids}
        # lưu lại tiến độ công việc tại thời điểm xác nhận
        requests_progress = progress_data.get('requests_progress', [])
        kpi_requests_progress = progress_data.get('kpi_requests_progress', [])
        for request_progress in requests_progress:
            request_id = request_progress.get('request_id', False)
            progress = request_progress.get('progress', 0)
            if request_id in existing_request_items:
                existing_request_items[request_id].write(
                    {'request_progress': progress})
        for kpi_request_progress in kpi_requests_progress:
            kpi_id = kpi_request_progress.get('kpi_id', False)
            progress = kpi_request_progress.get('progress', 0)
            if kpi_id in existing_kpi_items:
                existing_kpi_items[kpi_id].write({'request_progress': progress})

        # Lưu định mức tại thời điểm xác nhận (cho báo cáo cá nhân)
        vals_to_write = {}

        if self.report_type == 'employee' and self.employee_id and self.kpi_assign_target_id:
            work_standard = self.get_employee_work_standard(self.employee_id.id, self.kpi_assign_target_id.id)
            vals_to_write.update({
                'saved_job_standard': work_standard.get('total_job_standard', 0),
                'saved_actual_standard': work_standard.get('total_actual_standard', 0),
            })

        elif self.report_type == 'department':
            job_std, actual_std = self.get_report_work_standard_from_requests()
            vals_to_write.update({
                'saved_job_standard': job_std,
                'saved_actual_standard': actual_std,
            })

        if vals_to_write:
            self.write(vals_to_write)

        # Gửi thông báo phê duyệt thành công
        self._send_kpi_notification('approved')

        return self.id

    def action_cancel(self):
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state not in ['sent', 'draft']:
            raise ValidationError(
                'Chỉ có thể hủy bản ghi ở trạng thái Chờ duyệt hoặc nháp!')

        self.write({
            'state': 'cancel',
        })
        return self.id

    def action_reject(self):
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state != 'sent':
            raise ValidationError(
                'Chỉ có thể Từ chối bản ghi ở trạng thái Chờ duyệt!')

        self.write({
            'state': 'reject',
        })

        # Gửi thông báo từ chối
        self._send_kpi_notification('refuse')

        return self.id

    def get_employee_reports(self, report_period_id, members,
                             get_approved=True):
        employee_reports_summary = []
        report_records = self
        employee_approve_report_count = 0
        domain = [('employee_id', 'in', members.ids),
                  ('report_type', '=', 'employee'),
                  ('report_period_id', '=',
                   report_period_id)]
        if get_approved:
            domain.append(('state', '=', 'approve'))
        employee_reports = self.search(domain, order='create_date DESC')
        for member in members:
            if member.id == member.department_id.manager_id.id:
                continue
            has_report = False
            for report in employee_reports:
                if report.employee_id.id == member.id:
                    employee_reports_summary.append({
                        'report_id': report.id,
                        'employee_id': report.employee_id.id,
                        'employee_name': report.employee_id.name or '',
                        'employee_code': report.employee_id.barcode or '',
                        'report_state': report.state,
                        'total_job_standard': report.saved_job_standard or 0,
                        'total_actual_standard': report.saved_actual_standard or 0,
                    })
                    has_report = True
                    report_records = report_records | report
                    if report.state == 'approve':
                        employee_approve_report_count += 1
                    break
            if not has_report:
                employee_reports_summary.append({
                    'report_id': 0,
                    'employee_id': member.id,
                    'employee_name': member.name or '',
                    'employee_code': member.barcode or '',
                    'report_state': '',
                    'total_job_standard': 0,
                    'total_actual_standard': 0,
                })
        return employee_reports_summary, employee_approve_report_count, report_records

    def get_child_department_reports(self, report_period_id, child_departments,
                                     get_approved=True):
        child_department_report_summary = []
        valid_report_count = 0
        domain = [('department_id', 'in', child_departments.ids),
                  ('report_type', '=', 'department'),
                  ('report_period_id', '=',
                   report_period_id)]
        if get_approved:
            domain.append(('state', '=', 'approve'))
        child_department_reports = self.search(domain, order='create_date DESC')
        for department in child_departments:
            # ưu tiên lấy BC hiệu lực, nếu ko có thì lấy BC đang chờ duyệt, chờ duyệt vẫn cho tạo báo cáo cấp trên (SUAP-2713)
            department_data = {
                'department_id': department.id,
                'department_name': department.name or '',
                'department_code': department.code or '',
                'report_id': 0,
                'report_state': '',
            }
            for report in child_department_reports:
                if report.department_id.id == department.id:
                    department_data['report_id'] = report.id
                    department_data['report_state'] = report.state
                    if report.state == 'approve':
                        break
            if department_data['report_state'] in ['approve', 'sent']:
                valid_report_count += 1
            child_department_report_summary.append(department_data)
        return child_department_report_summary, valid_report_count, child_department_reports

    def action_update(self, data, submit=False):
        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể chỉnh sửa bản ghi ở trạng thái đang soạn thảo!')
        requests_data_vals = data.get('requests_data', [])
        kpi_data_vals = data.get('kpi_data', [])

        request_item_records = {item.id: item for item in self.request_item_ids}
        kpi_item_records = {item.id: item for item in self.kpi_item_ids}
        request_items_to_update = []
        kpi_items_to_update = []

        for request_item_val in requests_data_vals:
            item_id = request_item_val.get('item_id', False)
            item_update_val = {
                'note': request_item_val.get('note', False)
            }
            request_items_to_update.append((item_id, item_update_val))

        for kpi_item_val in kpi_data_vals:
            item_id = kpi_item_val.get('item_id', False)
            actual_amount = kpi_item_val.get('actual_amount', 0)

            # Tự động tính completion_rate dựa trên actual_amount và assign_amount
            kpi_item = kpi_item_records.get(item_id)
            completion_rate = 0
            if kpi_item and kpi_item.assign_amount > 0:
                completion_rate = round((actual_amount / kpi_item.assign_amount) * 100, 2)

            item_update_val = {
                'actual_amount': actual_amount,
                'completion_rate': completion_rate,
                'note': kpi_item_val.get('note', False),
            }
            kpi_items_to_update.append((item_id, item_update_val))

        for r_item_id, vals in request_items_to_update:
            request_item_records[r_item_id].write(vals)
        for k_item_id, vals in kpi_items_to_update:
            kpi_item_records[k_item_id].write(vals)

        if submit:
            self.action_submit()
        return {
            'record': self.get_detail()
        }

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        employee_ids = filter_conditions.get('employee_ids', False)
        report_period_ids = filter_conditions.get('report_period_ids', False)
        monthly_period_id = filter_conditions.get('monthly_period_id', False)
        yearly_period_id = filter_conditions.get('yearly_period_id', False)
        state_list = filter_conditions.get('state_list', False)
        report_type = filter_conditions.get('report_type', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        create_uid = filter_conditions.get('create_uid', [])
        domain = []
        if keyword:
            domain.extend(
                ['|', ('code', 'ilike', keyword.strip()),
                 ('name', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend(['|', ('department_id', 'in', department_ids),
                           ('employee_id.department_id', 'in', department_ids)])
        if employee_ids:
            domain.extend([('employee_id', 'in', employee_ids)])
        if report_type:
            domain.extend([('report_type', '=', report_type)])
        if yearly_period_id:
            domain.extend(
                [('report_period_id.monthly_period_id.yearly_period_id', '=',
                  yearly_period_id)])
        if monthly_period_id:
            domain.extend([('report_period_id.monthly_period_id', '=',
                            monthly_period_id)])
        if report_period_ids:
            domain.extend([('report_period_id', 'in', report_period_ids)])
        if state_list:
            domain.extend([('state', 'in', state_list)])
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
        records.mapped('employee_id')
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

    def get_kpi_request_progress(self, kpi_ids, user_id, department_id,
                                 request_ids, report_period_id):
        if not kpi_ids or (
                not user_id and not department_id) or not request_ids or not report_period_id:
            return {}
        assign_target_item_domain = [('request_id', 'in', request_ids),
                                     ('kpi_assign_target_id.state', '=',
                                      'active'),
                                     ('kpi_id', 'in', kpi_ids),
                                     ('report_period_id', '=',
                                      report_period_id), ]
        if user_id:
            assign_target_item_domain.append(
                ('request_id.user_id', '=', user_id))
        if department_id:
            assign_target_item_domain.append(
                ('request_id.assign_department', 'child_of', department_id))
        assign_target_items = self.env['kpi.assign.target.month.item'].search(
            assign_target_item_domain)
        kpi_total_progress = {}
        kpi_progress_detail = {}
        for assign_target_item in assign_target_items:
            if assign_target_item.request_id.child_ids:
                continue
            request_progress = assign_target_item.request_id.get_display_request_progress()
            if assign_target_item.kpi_id.id not in kpi_total_progress:
                kpi_total_progress[assign_target_item.kpi_id.id] = {
                    'total_progress': request_progress,
                    'count': 1
                }
            else:
                kpi_total_progress[assign_target_item.kpi_id.id]['count'] += 1
                kpi_total_progress[assign_target_item.kpi_id.id][
                    'total_progress'] += request_progress
        for kpi in kpi_ids:
            kpi_progress = 0
            if kpi in kpi_total_progress:
                total_progress = kpi_total_progress[kpi].get(
                    'total_progress', 0)
                kpi_request_count = kpi_total_progress[kpi].get('count', 1)
                if kpi_request_count != 0:
                    kpi_progress = round(total_progress / kpi_request_count,
                                         2)
            kpi_progress_detail[kpi] = kpi_progress
        return kpi_progress_detail

    def update_lastest_kpi_assign_target(self, lastest_kpi_assign_target_id):
        # update kpi_assign_target_id và tab danh sách công việc
        if self.report_type != 'employee':
            return self.get_detail()
        self.kpi_assign_target_id = lastest_kpi_assign_target_id
        prev_period = self.env['kpi.masterdata.report.period'].search(
            [('sequence', '<', self.report_period_id.sequence),
             ('monthly_period_id', '=', self.report_period_id.monthly_period_id.id)],
            order='sequence desc',
            limit=1
        )
        next_period = self.env['kpi.masterdata.report.period'].search(
            [('sequence', '>', self.report_period_id.sequence),
             ('monthly_period_id', '=', self.report_period_id.monthly_period_id.id)],
            order='sequence asc',
            limit=1
        )
        employee_requests = self.get_employee_requests(
            self.kpi_assign_target_id, self.employee_id.user_id.id, prev_period,
            self.report_period_id, next_period)
        prev_period_requests = employee_requests.get('prev_period', [])
        current_period_requests = employee_requests.get('current_period', [])
        next_period_requests = employee_requests.get('next_period', [])
        request_vals = self._prepare_request_item_val(prev_period_requests,
                                                      'pre')
        request_vals += self._prepare_request_item_val(current_period_requests,
                                                       'current')
        request_vals += self._prepare_request_item_val(next_period_requests,
                                                       'next')
        self.request_item_ids.unlink()
        self.request_item_ids = request_vals
        return self.get_detail()

    def _prepare_request_item_val(self, request_item_data, period_type):
        request_item_vals = []
        for item in request_item_data:
            request_data = item.get('request_id', {})
            objective_month_item_data = item.get('objective_month_item_id', {})
            item_val = {
                'request_id': request_data.get('id', False),
                'objective_month_item_id': objective_month_item_data.get('id',
                                                                         False),
                'unplanned': request_data.get('unplanned', False),
                'report_period_type': period_type,
            }
            request_item_vals.append((0, 0, item_val))
        return request_item_vals

    def get_lastest_kpi_assign_target(self):
        kpi_assign_domain = [('state', '=', 'active'),
                             ('department_id', '=', self.employee_id.department_id.id),
                             ('monthly_period_id', '=',
                              self.monthly_period_id.id)]
        assign_target = self.env['kpi.assign.target.month.main'].search(
            kpi_assign_domain, limit=1,
            order='create_date DESC')
        return {
            'id': assign_target.id or 0,
            'name': assign_target.name or '',
            'code': assign_target.code or '',
            'version': assign_target.version or '',
            'state': assign_target.state or '',
        }

    def get_month_report(self, monthly_period_id, department_id):
        monthly_period = self.env['kpi.masterdata.monthly.period'].browse(monthly_period_id)
        if not monthly_period.exists():
            raise ValidationError(f'Không tìm thấy kỳ kế hoạch với ID {monthly_period_id}')
        approve_reports = self.search([('department_id', '=', department_id),
                                       ('state', '=', 'approve'),
                                       ('report_type', '=', 'department'),
                                       ('report_period_id.monthly_period_id', '=', monthly_period_id)])
        if len(approve_reports) != len(monthly_period.report_period_ids):
            raise ValidationError('Chưa có đủ báo cáo theo kỳ báo cáo!')
        else:
            approve_reports = approve_reports.sorted(key=lambda r: r.report_period_id.to_date)
            kpi_personal_percent = 0
            kpi_management_percent = 0
            report_list = []

            # Biến tích lũy để tính toán định mức công việc
            total_job_standard = 0
            total_actual_standard = 0
            total_days_off = 0

            for report in approve_reports:
                report_list.append({
                    'id': report.id,
                    'name': report.name or '',
                    'code': report.code or '',
                    'version': report.version or '',
                    'report_period_id': report.report_period_id.get_detail(),
                })
                # Cộng dồn các chỉ số từ các báo cáo con
                total_job_standard += report.saved_job_standard or 0
                total_actual_standard += report.saved_actual_standard or 0
                total_days_off += report.days_off or 0

            # Tab công việc (tổng hợp từ danh sách công việc của các báo cáo tuần, %tiến độ công việc lấy ở báo cáo cuối cùng
            month_request_report = []
            request_report_group_data = {}
            request_items = approve_reports.request_item_ids
            kpi_items = approve_reports.kpi_item_ids
            objective_month_item_data = {}
            for request_item in request_items:
                if request_item.objective_month_item_id.id not in objective_month_item_data:
                    objective_month_item_data[
                        request_item.objective_month_item_id.id] = {
                        'id': request_item.objective_month_item_id.id,
                        'name': request_item.objective_month_item_id.month_objective_name or '',
                        'code': request_item.objective_month_item_id.month_objective_code or '',
                    }
                if request_item.request_id.id in request_report_group_data:
                    request_report_group_data[request_item.request_id.id]['data'][
                        'request_progress'] = request_item.request_progress
                else:
                    request_general_data = self._get_request_general_data(request_item.request_id)
                    request_general_data['unplanned'] = request_item.unplanned
                    request_general_data['request_progress'] = request_item.request_progress
                    request_report_group_data[request_item.request_id.id] = {
                        'data': request_general_data,
                        'objective_month_item': objective_month_item_data[
                            request_item.objective_month_item_id.id],
                    }
            for request_id in request_report_group_data:
                month_request_report.append({
                    'request_id': request_report_group_data[request_id]['data'],
                    'objective_month_item_id': request_report_group_data[request_id]['objective_month_item'],
                })

            # Tab chỉ tiêu (tổng hợp từ danh sách chỉ tiêu của các báo cáo tuần, %tiến độ công việc lấy ở báo cáo cuối cùng
            kpi_unit_data = {}
            month_kpi_report = {}
            kpi_report_group_data = {
                'professional': {},
                'management': {},
                'personal': {},
            }
            for kpi_item in kpi_items:
                if kpi_item.kpi_id.kpi_unit_id.id not in kpi_unit_data:
                    kpi_unit_data[kpi_item.kpi_id.kpi_unit_id.id] = {
                        'id': kpi_item.kpi_id.kpi_unit_id.id,
                        'name': kpi_item.kpi_id.kpi_unit_id.name,
                    }
                if kpi_item.kpi_id.kpi_category_id.category_type == 'professional':
                    if kpi_item.kpi_id.id not in kpi_report_group_data['professional']:
                        kpi_item_data = {
                            'id': kpi_item.kpi_id.id,
                            'name': kpi_item.kpi_id.kpi_name or '',
                            'code': kpi_item.kpi_id.kpi_code or '',
                            'formula': kpi_item.kpi_id.formula or '',
                            'kpi_type': kpi_item.kpi_id.kpi_type or '',
                            'assign_ratio': kpi_item.assign_ratio,
                            'target_amount': kpi_item.target_amount,
                            'assign_amount': kpi_item.assign_amount,
                            'system_amount': kpi_item.system_amount,
                            'progress': kpi_item.request_progress,
                            'completion_rate': kpi_item.completion_rate,
                            'uom': kpi_unit_data[kpi_item.kpi_id.kpi_unit_id.id],
                            'actual_amount': kpi_item.actual_amount,
                            'note': kpi_item.note or '',
                        }
                        kpi_report_group_data['professional'][kpi_item.kpi_id.id] = kpi_item_data
                    else:
                        kpi_report_group_data['professional'][kpi_item.kpi_id.id][
                            'actual_amount'] = kpi_item.actual_amount
                        kpi_report_group_data['professional'][kpi_item.kpi_id.id][
                            'progress'] = kpi_item.request_progress
                        kpi_report_group_data['professional'][kpi_item.kpi_id.id][
                            'completion_rate'] = kpi_item.completion_rate
                        kpi_report_group_data['professional'][kpi_item.kpi_id.id][
                            'system_amount'] = kpi_item.system_amount
                        kpi_report_group_data['professional'][kpi_item.kpi_id.id]['note'] = kpi_item.note or ''
                elif kpi_item.kpi_id.kpi_category_id.category_type in ['employee', 'management']:
                    if kpi_item.kpi_id.id in kpi_report_group_data['personal']:
                        kpi_report_group_data['personal'][kpi_item.kpi_id.id]['actual_amount'] = kpi_item.actual_amount
                        kpi_report_group_data['personal'][kpi_item.kpi_id.id][
                            'completion_rate'] = kpi_item.completion_rate
                        kpi_report_group_data['personal'][kpi_item.kpi_id.id]['note'] = kpi_item.note or ''
                    elif kpi_item.kpi_id.id in kpi_report_group_data['management']:
                        kpi_report_group_data['management'][kpi_item.kpi_id.id][
                            'actual_amount'] = kpi_item.actual_amount
                        kpi_report_group_data['management'][kpi_item.kpi_id.id][
                            'completion_rate'] = kpi_item.completion_rate
                        kpi_report_group_data['management'][kpi_item.kpi_id.id]['note'] = kpi_item.note or ''
                    else:
                        kpi_data = self.prepare_kpi_data(kpi_item.kpi_id)
                        kpi_data['actual_amount'] = kpi_item.actual_amount
                        kpi_data['completion_rate'] = kpi_item.completion_rate
                        kpi_data['note'] = kpi_item.note or ''
                        if kpi_item.kpi_id.kpi_category_id.category_type == 'employee':
                            kpi_report_group_data['personal'][kpi_item.kpi_id.id] = kpi_data
                        else:
                            kpi_report_group_data['management'][kpi_item.kpi_id.id] = kpi_data
            for kpi_type in kpi_report_group_data:
                month_kpi_report[kpi_type] = []
                for kpi_id in kpi_report_group_data[kpi_type]:
                    month_kpi_report[kpi_type].append(kpi_report_group_data[kpi_type][kpi_id])

            if len(kpi_report_group_data['personal']) > 0:
                kpi_personal_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_personal_percent', 20)
            if len(kpi_report_group_data['management']) > 0:
                kpi_management_percent = self.env['ir.config_parameter'].sudo().get_param('kpi_management_percent', 25)

            kpi_professional_percent = 100 - kpi_management_percent - kpi_personal_percent

            # --- TÍNH TOÁN CÁC CHỈ SỐ BỔ SUNG ---

            # 1. Tính % tiến độ công việc trung bình từ danh sách công việc đã tổng hợp
            total_progress = sum(item['request_id'].get('request_progress', 0) for item in month_request_report)
            work_progress_percent = round(total_progress / len(month_request_report), 2) if len(
                month_request_report) > 0 else 0

            # 2. Tính các chỉ số định mức (bao gồm actual_efficiency_percentage và assigned_standard_percentage)
            work_standard_indicators = self._calculate_work_standard_indicators(
                total_job_standard,
                total_actual_standard,
                total_days_off,
                work_progress_percent
            )

            # 3. Tính Tổng KPI kỳ báo cáo
            total_kpi_report_percent = self._calculate_total_kpi_report(
                month_kpi_report,
                int(kpi_professional_percent),
                int(kpi_personal_percent),
                int(kpi_management_percent)
            )

            return {
                'report_list': report_list,
                'requests_data': month_request_report,
                'kpi_data': month_kpi_report,
                'kpi_personal_percent': kpi_personal_percent,
                'kpi_management_percent': kpi_management_percent,
                'kpi_professional_percent': kpi_professional_percent,
                # Các trường mới bổ sung
                'actual_efficiency_percentage': work_standard_indicators.get('actual_efficiency_percentage', 0),
                'assigned_standard_percentage': work_standard_indicators.get('assigned_standard_percentage', 0),
                'total_kpi_report_percent': total_kpi_report_percent,
            }

    # ===================== Xuất báo cáo ============================
    # ------------------------------------------------------------------ #
    #  PUBLIC ENTRY POINT                                                  #
    # ------------------------------------------------------------------ #
    def export_report_detail(self):
        record = self
        if not record.exists():
            raise ValidationError('Không tìm thấy bản ghi!')
        data = record.get_detail()

        if record.report_type == 'employee':
            file_bytes = record._build_employee_report(data)

            name = record.employee_id.name or 'employee'
            name = normalize_filename(name)

            file_name = f'bc_ca_nhan_{name}.xlsx'

        else:
            file_bytes = record._build_department_report(data)

            name = record.department_id.name or 'department'
            name = normalize_filename(name)

            file_name = f'bc_don_vi_{name}.xlsx'

        if not file_bytes:
            raise ValidationError('Không thể tạo file báo cáo!')

        return base64.b64encode(file_bytes), file_name

    def _build_employee_report(self, data):
        module_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        template_path = os.path.join(module_dir, 'templates', 'bao_cao_ca_nhan.xlsx')

        if not os.path.isfile(template_path):
            raise FileNotFoundError(
                'Không tìm thấy file template báo cáo cá nhân.\n'
                f'Đường dẫn cần đặt file: {template_path}'
            )

        tmp = tempfile.NamedTemporaryFile(suffix='.xlsx', delete=False)
        tmp.close()
        shutil.copy2(template_path, tmp.name)

        # ===========================================================================
        #  Config cột – A=1 … P=16
        # ===========================================================================
        COL_START = 1  # A
        COL_END = 16  # P
        C_STT = 1  # A
        C_CONGVIEC = 2  # B
        C_DINHMUC = 3  # C
        C_DEADLINE = 4  # D
        C_KETQUA = 5  # E
        C_PCT_SELF = 6  # F
        C_PCT_BOSS = 7  # G
        C_DINHMUCT = 8  # H
        C_GHICHU_S = 9  # I
        C_GHICHU_E = 16  # P

        # Row cố định trong template
        ROW_SECTION1 = 11
        ROW_HDR1 = 12
        ROW_DATA = 13

        title_size = 16

        try:
            wb = load_workbook(tmp.name)
            ws = wb.active

            today_str = date.today().strftime('%d/%m/%Y')

            # Lấy thông tin nhân viên trực tiếp từ record
            emp = self.employee_id
            parent_emp = emp.parent_id if emp else None  # quản lý trực tiếp

            emp_name = emp.name or '' if emp else ''
            emp_code = emp.barcode or '' if emp else ''
            emp_job = emp.job_id.name or '' if emp else ''
            emp_dept = emp.department_id.name or '' if emp else ''

            parent_name = parent_emp.name or '' if parent_emp else ''
            parent_job = parent_emp.job_id.name or '' if parent_emp else ''

            # ── Row 5: Ngày báo cáo (đã merge A→P trong template) ────────────
            cell_date = ws.cell(row=5, column=1)
            cell_date.value = f'Ngày: {today_str}'
            _apply_style(cell_date,
                         font=_cell_font(size=11),
                         alignment=_center_align())

            # ── Row 6: Người nhận | Vị trí công việc (người nhận) ────────────
            ws.cell(row=6, column=1).value = f'Người nhận báo cáo: {parent_name}'
            _apply_style(ws.cell(row=6, column=1),
                         font=_cell_font(size=10), alignment=_left_align(False))

            ws.cell(row=6, column=8).value = f'Vị trí công việc: {parent_job}'
            _apply_style(ws.cell(row=6, column=8),
                         font=_cell_font(size=10), alignment=_left_align(False))

            # ── Row 7: Người báo cáo | Vị trí công việc (nhân viên) ─────────
            ws.cell(row=7, column=1).value = f'Người báo cáo: {emp_name}'
            _apply_style(ws.cell(row=7, column=1),
                         font=_cell_font(size=10), alignment=_left_align(False))

            ws.cell(row=7, column=8).value = f'Vị trí công việc: {emp_job}'
            _apply_style(ws.cell(row=7, column=8),
                         font=_cell_font(size=10), alignment=_left_align(False))

            # ── Row 8: Mã nhân viên | Đơn vị ─────────────────────────────────
            ws.cell(row=8, column=1).value = f'Mã nhân viên: {emp_code}'
            _apply_style(ws.cell(row=8, column=1),
                         font=_cell_font(size=10), alignment=_left_align(False))

            ws.cell(row=8, column=8).value = f'Đơn vị: {emp_dept}'
            _apply_style(ws.cell(row=8, column=8),
                         font=_cell_font(size=10), alignment=_left_align(False))

            # ── Dòng 11: title Section I ─────────────────────────────────────
            _write_and_merge(
                ws, ROW_SECTION1, COL_START, COL_END,
                value='I. KẾ HOẠCH CÔNG VIỆC - BÁO CÁO CHI TIẾT KẾT QUẢ THỰC HIỆN CÔNG VIỆC THEO NGÀY',
                font=Font(name='Times New Roman', bold=True, size=11),  # bỏ màu trắng
                fill=_light_green_fill(),
                alignment=_left_align(),
                border=_thin_border(),
            )
            ws.row_dimensions[ROW_SECTION1].height = 20

            # ── Dòng 12–13: header bảng 2 tầng ──────────────────────────────
            HDR_FONT = Font(name='Times New Roman', bold=True, size=9)

            # Cột merge đứng (row 12 & 13)
            single_hdrs = [
                (C_STT, C_STT, 'STT'),
                (C_CONGVIEC, C_CONGVIEC, 'CÔNG VIỆC'),
                (C_DINHMUC, C_DINHMUC, 'ĐỊNH MỨC GIAO'),
                (C_DEADLINE, C_DEADLINE, 'DEADLINE'),
                (C_KETQUA, C_KETQUA, 'KẾT QUẢ CẦN ĐẠT ĐƯỢC'),

                (C_PCT_SELF, C_PCT_SELF, 'HOÀN THÀNH (%)\n(Tự đánh giá)'),
                (C_PCT_BOSS, C_PCT_BOSS, 'HOÀN THÀNH (%)\n(Cấp trên đánh giá)'),

                (C_DINHMUCT, C_DINHMUCT, 'ĐỊNH MỨC\nTHỰC TẾ'),
                (C_GHICHU_S, C_GHICHU_E, 'GHI CHÚ/THAM CHIẾU'),
            ]
            for cs, ce, lbl in single_hdrs:
                if ce > cs:
                    ws.merge_cells(start_row=ROW_HDR1, start_column=cs,
                                   end_row=ROW_HDR1, end_column=ce)

                cell = ws.cell(row=ROW_HDR1, column=cs, value=lbl)

                _apply_style(
                    cell,
                    font=HDR_FONT,
                    fill=None,
                    alignment=_center_align(),
                    border=_thin_border()
                )

                for c in range(cs, ce + 1):
                    ws.cell(row=ROW_HDR1, column=c).border = _thin_border()

            ws.row_dimensions[ROW_HDR1].height = 30

            # ── Loop dữ liệu công việc ────────────────────────────────────────
            cur_row = ROW_DATA

            today = date.today()

            def filter_by_deadline(items):
                """Chỉ lấy item có deadline <= hôm nay (hoặc không có deadline)."""
                result = []
                for item in items:
                    req = item.get('request_id', {})
                    deadline = req.get('deadline_date', '')
                    if not deadline:
                        # result.append(item)
                        continue
                    try:
                        if hasattr(deadline, 'date'):
                            dl = deadline.date()
                        else:
                            dl = datetime.strptime(str(deadline)[:10], '%Y-%m-%d').date()
                        if dl <= today:
                            result.append(item)
                    except Exception as e:
                        logging.info("Lỗi khi check filter_by_deadline xuất báo cáo: %s" % e)
                        result.append(item)
                return result

            requests_data = data.get('requests_data', {})
            groups = [
                ('A. Công việc tồn trọng kỳ trước',
                 filter_by_deadline(requests_data.get('prev_period', []))),
                ('B. Công việc kỳ này',
                 filter_by_deadline(requests_data.get('current_period', []))),
                ('C. Công việc kỳ sau',
                 filter_by_deadline(requests_data.get('next_period', []))),
            ]

            for group_label, items in groups:
                if not items:
                    continue

                # Dòng nhãn nhóm A / B / C
                _write_and_merge(
                    ws, cur_row, COL_START, COL_END,
                    value=group_label,
                    font=_header_font(bold=True, size=10),
                    fill=None,
                    alignment=_left_align(),
                    border=_thin_border(),
                )
                ws.row_dimensions[cur_row].height = 18
                cur_row += 1

                # Gom item theo objective_month_item, giữ thứ tự xuất hiện
                obj_order = []
                obj_groups = {}
                for item in items:
                    obj = item.get('objective_month_item_id', {})
                    obj_id = obj.get('id', 0)
                    obj_name = obj.get('name', '') or ''
                    if obj_id not in obj_groups:
                        obj_order.append(obj_id)
                        obj_groups[obj_id] = {'name': obj_name, 'items': []}
                    obj_groups[obj_id]['items'].append(item)

                stt = 1
                for obj_id in obj_order:
                    grp = obj_groups[obj_id]

                    # Dòng tên mục tiêu (nếu có)
                    if grp['name']:
                        # Cột A có border nhưng trống, B→P là tên mục tiêu
                        ws.cell(row=cur_row, column=C_STT).border = _thin_border()
                        _write_and_merge(
                            ws, cur_row, C_CONGVIEC, COL_END,
                            value=grp['name'],
                            font=Font(name='Times New Roman', bold=True,
                                      italic=True, size=10),
                            fill=None,
                            alignment=_left_align(),
                            border=_thin_border(),
                        )
                        ws.row_dimensions[cur_row].height = 18
                        cur_row += 1

                    # Từng dòng công việc
                    for item in grp['items']:
                        req = item.get('request_id', {})
                        name = req.get('name_request') or req.get('name', '')
                        job_std = req.get('job_standard', 0) or 0
                        actual_std = req.get('actual_standard', 0) or 0
                        progress = req.get('request_progress', 0) or 0
                        deadline = _fmt_date(req.get('deadline_date', ''))
                        expect = req.get('expect_work_result', '') or ''
                        note = item.get('note', '') or ''

                        # Các cột đơn
                        single_cells = [
                            (C_STT, stt, _center_align()),
                            (C_CONGVIEC, name, _left_align()),
                            (C_DINHMUC, _fmt_hours(job_std), _center_align()),
                            (C_DEADLINE, deadline, _center_align()),
                            (C_KETQUA, expect, _left_align()),
                            (C_PCT_SELF, f'{progress}%' if progress else '', _center_align()),
                            (C_PCT_BOSS, '', _center_align()),
                            (C_DINHMUCT, _fmt_hours(actual_std), _center_align()),
                        ]
                        for col, val, aln in single_cells:
                            cell = ws.cell(row=cur_row, column=col, value=val)
                            _apply_style(cell, font=_cell_font(size=10),
                                         alignment=aln, border=_thin_border())

                        # Ghi chú merge I→P
                        _write_and_merge(
                            ws, cur_row, C_GHICHU_S, C_GHICHU_E,
                            value=note,
                            font=_cell_font(size=10),
                            alignment=_left_align(),
                            border=_thin_border(),
                        )

                        ws.row_dimensions[cur_row].height = 40
                        cur_row += 1
                        stt += 1

            # ── Tổng kết cuối Section I ─────────────────────────────

            assigned_pct = data.get('assigned_standard_percentage', 0)
            actual_pct = data.get('actual_efficiency_percentage', 0)

            # --- Dòng 1 ---
            _write_and_merge(
                ws, cur_row, COL_START, C_PCT_BOSS,  # A → G
                value='Tỷ lệ định mức chuyên môn giao',
                font=Font(name='Times New Roman', bold=True, size=10),
                alignment=_left_align(),
                border=_thin_border(),
            )

            cell = ws.cell(row=cur_row, column=C_DINHMUCT, value=f'{assigned_pct}%')
            _apply_style(
                cell,
                font=_cell_font(size=10),
                alignment=_center_align(),
                border=_thin_border()
            )

            _write_and_merge(
                ws, cur_row, C_GHICHU_S, C_GHICHU_E,  # I → P
                value='',
                font=_cell_font(size=10),
                alignment=_left_align(),
                border=_thin_border(),
            )

            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            # --- Dòng 2 ---
            _write_and_merge(
                ws, cur_row, COL_START, C_PCT_BOSS,  # A → G
                value='Tỷ lệ hoàn thành định mức thực tế',
                font=Font(name='Times New Roman', bold=True, size=10),
                alignment=_left_align(),
                border=_thin_border(),
            )

            cell = ws.cell(row=cur_row, column=C_DINHMUCT, value=f'{actual_pct}%')
            _apply_style(
                cell,
                font=_cell_font(size=10),
                alignment=_center_align(),
                border=_thin_border()
            )

            _write_and_merge(
                ws, cur_row, C_GHICHU_S, C_GHICHU_E,
                value='',
                font=_cell_font(size=10),
                alignment=_left_align(),
                border=_thin_border(),
            )

            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            # =========================================================
            # II. BÁO CÁO CHI TIẾT KẾT QUẢ HOÀN THÀNH CHỈ TIÊU (KPI)
            # =========================================================
            cur_row += 1  # dòng trống phân cách

            kpi_data = data.get('kpi_data', {})
            professional = kpi_data.get('professional', [])
            personal = kpi_data.get('personal', [])
            management = kpi_data.get('management', [])

            kpi_prof_pct = data.get('kpi_professional_percent', 0)
            kpi_pers_pct = data.get('kpi_personal_percent', 0)
            kpi_mgmt_pct = data.get('kpi_management_percent', 0)

            # Cột KPI (khác với cột section I)
            KC_STT = 1  # A
            KC_CHITIEU = 2  # B
            KC_TRONGSO = 3  # C
            KC_GIАТRI = 4  # D
            KC_DVT = 5  # E
            KC_TIENDO = 6  # F
            KC_HETHONG = 7  # G
            KC_THUCHIEN = 8  # H
            KC_PCT_SELF = 9  # I
            KC_PCT_BOSS = 10  # J
            KC_GHICHU_S = 11  # K
            KC_GHICHU_E = 16  # P

            # ── Title Section II ────────────────────────────────────
            _write_and_merge(
                ws, cur_row, COL_START, COL_END,
                value='II. BÁO CÁO CHI TIẾT KẾT QUẢ HOÀN THÀNH CHỈ TIÊU (KPI)',
                font=Font(name='Times New Roman', bold=True, size=11),
                fill=_light_green_fill(),
                alignment=_left_align(),
                border=_thin_border(),
            )
            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            # ── Header bảng KPI ─────────────────────────────────────
            # Header 2 tầng:
            # Row 1: STT | CHỈ TIÊU | TRỌNG SỐ | GIÁ TRỊ | ĐƠN VỊ TÍNH |
            #        TIẾN ĐỘ CV | GIÁ TRỊ HT | GIÁ TRỊ TH |
            #        % HOÀN THÀNH (merge I-J) | GHI CHÚ (merge K-P)
            # Row 2: (merge đứng các cột đơn) | Tự đánh giá | Cấp trên đánh giá

            KPI_HDR_ROW1 = cur_row
            KPI_HDR_ROW2 = cur_row + 1

            KPI_HDR_FONT = Font(name='Times New Roman', bold=True, size=11)

            kpi_hdrs = [
                (KC_STT, KC_STT, 'STT'),
                (KC_CHITIEU, KC_CHITIEU, 'CHỈ TIÊU'),
                (KC_TRONGSO, KC_TRONGSO, 'TRỌNG SỐ\n(%)'),
                (KC_GIАТRI, KC_GIАТRI, 'GIÁ TRỊ'),
                (KC_DVT, KC_DVT, 'ĐƠN VỊ\nTÍNH'),
                (KC_TIENDO, KC_TIENDO, 'TIẾN ĐỘ\nCÔNG VIỆC\n(%)'),
                (KC_HETHONG, KC_HETHONG, 'GIÁ TRỊ\nHỆ THỐNG'),
                (KC_THUCHIEN, KC_THUCHIEN, 'GIÁ TRỊ\nTHỰC HIỆN'),
                (KC_PCT_SELF, KC_PCT_SELF, '% HOÀN THÀNH\n(Tự đánh giá)'),
                (KC_PCT_BOSS, KC_PCT_BOSS, '% HOÀN THÀNH\n(Cấp trên đánh giá)'),
                (KC_GHICHU_S, KC_GHICHU_E, 'GHI CHÚ/THAM CHIẾU'),
            ]
            for cs, ce, lbl in kpi_hdrs:
                _write_and_merge(
                    ws, cur_row, cs, ce,
                    value=lbl,
                    font=KPI_HDR_FONT,
                    alignment=_center_align(),
                    border=_thin_border(),
                )
            ws.row_dimensions[cur_row].height = 40
            cur_row += 1

            # ── Hàm ghi 1 dòng KPI ──────────────────────────────────
            def write_kpi_row(stt, item, is_professional=True):
                if is_professional:
                    assign_ratio = item.get('assign_ratio', 0) or 0
                    assign_amount = item.get('assign_amount', 0) or 0
                    uom_name = item.get('uom', {}).get('name', '') or ''
                    progress = item.get('progress', 0) or 0
                    system_amount = item.get('system_amount', 0) or 0
                    actual_amount = item.get('actual_amount', 0) or 0
                    completion = item.get('completion_rate', 0) or 0
                else:
                    # personal / management dùng prepare_kpi_data – thiếu 1 số field
                    assign_ratio = item.get('ratio', 0) or 0
                    assign_amount = item.get('ratio', 0) or 0  # dùng ratio làm giá trị
                    uom_name = item.get('uom', {}).get('name', '') or ''
                    progress = 0
                    system_amount = 0
                    actual_amount = item.get('actual_amount', 0) or 0
                    completion = item.get('completion_rate', 0) or 0

                note = item.get('note', '') or ''

                row_vals = [
                    (KC_STT, stt, _center_align()),
                    (KC_CHITIEU, item.get('name', ''), _left_align()),
                    (KC_TRONGSO, f'{assign_ratio}%', _center_align()),
                    (KC_GIАТRI, assign_amount, _center_align()),
                    (KC_DVT, uom_name, _center_align()),
                    (KC_TIENDO, f'{progress}%' if progress else '', _center_align()),
                    (KC_HETHONG, system_amount, _center_align()),
                    (KC_THUCHIEN, actual_amount, _center_align()),
                    (KC_PCT_SELF, f'{completion}%', _center_align()),
                    (KC_PCT_BOSS, '', _center_align()),
                ]
                for col, val, aln in row_vals:
                    cell = ws.cell(row=cur_row, column=col, value=val)
                    _apply_style(cell, font=_cell_font(size=10),
                                 alignment=aln, border=_thin_border())

                _write_and_merge(
                    ws, cur_row, KC_GHICHU_S, KC_GHICHU_E,
                    value=note,
                    font=_cell_font(size=10),
                    alignment=_left_align(),
                    border=_thin_border(),
                )
                ws.row_dimensions[cur_row].height = 28

            # ── Hàm ghi dòng nhóm KPI ───────────────────────────────
            def write_kpi_group_label(label):
                _write_and_merge(
                    ws, cur_row, COL_START, COL_END,
                    value=label,
                    font=_header_font(bold=True, size=10),
                    alignment=_left_align(),
                    border=_thin_border(),
                )
                ws.row_dimensions[cur_row].height = 18

            # ── A. Chỉ tiêu chuyên môn ──────────────────────────────
            if professional:
                write_kpi_group_label(
                    f'A. Chỉ tiêu chuyên môn')
                cur_row += 1
                for idx, item in enumerate(professional, 1):
                    write_kpi_row(idx, item, is_professional=True)
                    cur_row += 1

            # ── B. Chỉ tiêu cá nhân ─────────────────────────────────
            if personal:
                write_kpi_group_label(
                    f'B. Chỉ tiêu cá nhân')
                cur_row += 1
                for idx, item in enumerate(personal, 1):
                    write_kpi_row(idx, item, is_professional=False)
                    cur_row += 1

            # # ── C. Chỉ tiêu quản lý ─────────────────────────────────
            # if management:
            #     write_kpi_group_label(
            #         f'C. Chỉ tiêu quản lý')
            #     cur_row += 1
            #     for idx, item in enumerate(management, 1):
            #         write_kpi_row(idx, item, is_professional=False)
            #         cur_row += 1

            # =========================================================
            # III. KẾT QUẢ ĐÁNH GIÁ HOÀN THÀNH CÔNG VIỆC/CHỈ TIÊU
            # =========================================================
            cur_row += 1  # dòng trống

            total_pct = data.get('total_kpi_report_percent', 0)

            _write_and_merge(
                ws, cur_row, COL_START, COL_END,
                value='III. KẾT QUẢ ĐÁNH GIÁ HOÀN THÀNH CÔNG VIỆC/CHỈ TIÊU',
                font=Font(name='Times New Roman', bold=True, size=11),
                fill=_light_green_fill(),
                alignment=_left_align(),
                border=_thin_border(),
            )
            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            # Dòng % hoàn thành
            _write_and_merge(
                ws, cur_row, COL_START, KC_HETHONG,  # A → G
                value='Kết quả đánh giá (%) hoàn thành công việc',
                font=_cell_font(size=10),
                alignment=_left_align(),
                border=_thin_border(),
            )

            # Cột H – để trống, có border
            cell_h = ws.cell(row=cur_row, column=KC_THUCHIEN, value='')
            _apply_style(cell_h,
                         font=_cell_font(size=10),
                         alignment=_center_align(),
                         border=_thin_border())

            # Cột I – % hoàn thành (màu đỏ) giá trị kết quả đánh giá chờ BA cehck lại công thức tính
            cell_i = ws.cell(row=cur_row, column=KC_PCT_SELF,
                             value='')
            _apply_style(cell_i,
                         font=Font(name='Times New Roman', bold=True,
                                   size=10),
                         alignment=_center_align(),
                         border=_thin_border())

            # Cột J→P – để trống, merge
            _write_and_merge(
                ws, cur_row, KC_PCT_BOSS, COL_END,
                value='', font=_cell_font(size=10),
                alignment=_left_align(), border=_thin_border(),
            )

            ws.row_dimensions[cur_row].height = 22
            cur_row += 1

            # Dòng kết luận / xếp loại
            _write_and_merge(
                ws, cur_row, COL_START, KC_HETHONG,
                value='Kết luận đánh giá trực tiếp của cấp trên',
                font=_cell_font(size=10),
                alignment=_left_align(),
                border=_thin_border(),
            )
            # Cột H – Xếp loại
            cell_lbl = ws.cell(row=cur_row, column=KC_THUCHIEN, value='Xếp loại')
            _apply_style(cell_lbl, font=_cell_font(size=10),
                         alignment=_center_align(), border=_thin_border())

            # Cột I – giá trị xếp loại (để trống, cấp trên điền)
            cell_i = ws.cell(row=cur_row, column=KC_PCT_SELF, value='')
            _apply_style(cell_i, font=_cell_font(size=10),
                         alignment=_center_align(), border=_thin_border())

            # Cột J→P – để trống, merge
            _write_and_merge(
                ws, cur_row, KC_PCT_BOSS, COL_END,
                value='', font=_cell_font(size=10),
                alignment=_left_align(), border=_thin_border(),
            )
            ws.row_dimensions[cur_row].height = 22
            cur_row += 1

            # =========================================================
            # IV. VƯỚNG MẮC, TỒN ĐỌNG - KIẾN NGHỊ, ĐỀ XUẤT
            # =========================================================
            cur_row += 1

            # Title
            _write_and_merge(
                ws, cur_row, COL_START, COL_END,
                value='IV. VƯỚNG MẮC, TỒN ĐỌNG - KIẾN NGHỊ, ĐỀ XUẤT',
                font=Font(name='Times New Roman', bold=True, size=11),
                fill=_light_green_fill(),
                alignment=_left_align(),
                border=_thin_border(),
            )
            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            # ── Merge 1: A→P merge đứng 5 dòng – điền nội dung vướng mắc ──
            merge1_start = cur_row
            merge1_end = cur_row + 4  # 5 dòng: cur_row → cur_row+4

            ws.merge_cells(
                start_row=merge1_start, start_column=COL_START,
                end_row=merge1_end, end_column=COL_END,
            )
            ws.cell(row=merge1_start, column=COL_START, value='')
            for r in range(merge1_start, merge1_end + 1):
                for c in range(COL_START, COL_END + 1):
                    ws.cell(row=r, column=c).border = _thin_border()
                ws.row_dimensions[r].height = 18

            cur_row = merge1_end + 1

            # ── 1 dòng trống phân cách ───────────────────────────────
            ws.row_dimensions[cur_row].height = 10
            cur_row += 1

            # ── Merge 2: block ký tên, 6 dòng ───────────────────────
            # Cấu trúc:
            #   - B→C merge đứng (col 2→3): "NGƯỜI BÁO CÁO" + "(Ký tên)"
            #   - H→J merge đứng (col 8→10): "QUẢN LÝ TRỰC TIẾP" + "(Ký tên)"
            #   - Các cột còn lại giữ nguyên từng cell, không merge
            sign_start = cur_row
            sign_end = cur_row + 5  # 6 dòng

            # Merge đứng B→C
            ws.merge_cells(
                start_row=sign_start, start_column=2,
                end_row=sign_end, end_column=3,
            )
            cell_bc = ws.cell(row=sign_start, column=2,
                              value='NGƯỜI BÁO CÁO\n(Ký tên)')
            _apply_style(cell_bc,
                         font=Font(name='Times New Roman', bold=True,
                                   italic=False, size=10),
                         alignment=Alignment(horizontal='center',
                                             vertical='top',
                                             wrap_text=True))

            # Merge đứng H→J
            ws.merge_cells(
                start_row=sign_start, start_column=8,
                end_row=sign_end, end_column=10,
            )
            cell_hj = ws.cell(row=sign_start, column=8,
                              value='QUẢN LÝ TRỰC TIẾP\n(Ký tên)')
            _apply_style(cell_hj,
                         font=Font(name='Times New Roman', bold=True,
                                   italic=False, size=10),
                         alignment=Alignment(horizontal='center',
                                             vertical='top',
                                             wrap_text=True))

            # Height từng dòng trong block ký tên
            for r in range(sign_start, sign_end + 1):
                ws.row_dimensions[r].height = 18

            # Chỉ kẻ border dưới dòng cuối A→P
            for c in range(COL_START, COL_END + 1):
                cell = ws.cell(row=sign_end, column=c)
                cell.border = Border(bottom=Side(style='thin'))

            # Border phải cột P toàn vùng
            for r in range(sign_start - 1, sign_end + 1):
                ws.cell(row=r, column=COL_END).border = Border(
                    right=Side(style='thin'),
                    bottom=Side(style='thin') if r == sign_end else Side(style=None)
                )


            cur_row = sign_end + 1

            # ── Lưu và trả bytes ─────────────────────────────────────────────
            wb.save(tmp.name)

            with open(tmp.name, 'rb') as f:
                file_data = f.read()

            wb.close()  # ✅ QUAN TRỌNG

            return file_data

        finally:
            if os.path.exists(tmp.name):
                os.unlink(tmp.name)

    # ===========================================================================
    #  _build_department_report  – Báo cáo đơn vị (STUB – chờ xử lý)
    # ===========================================================================

    def _build_department_report(self, data):
        module_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        template_path = os.path.join(module_dir, 'templates', 'bao_cao_don_vi.xlsx')

        if not os.path.isfile(template_path):
            raise FileNotFoundError(
                'Không tìm thấy file template báo cáo đơn vị.\n'
                f'Đường dẫn cần đặt file: {template_path}'
            )

        tmp = tempfile.NamedTemporaryFile(suffix='.xlsx', delete=False)
        tmp.close()
        shutil.copy2(template_path, tmp.name)

        # ===========================================================================
        #  Config cột – A=1 … P=16
        #  Báo cáo đơn vị có thêm cột NGƯỜI THỰC HIỆN so với báo cáo cá nhân
        #  A=STT  B=Công việc  C=Người thực hiện  D=Định mức giao  E=Deadline
        #  F=Kết quả cần đạt  G=% Tự đánh giá  H=% Cấp trên  I=Định mức thực tế
        #  J→P=Ghi chú
        # ===========================================================================
        COL_START = 1  # A
        COL_END = 16  # P
        C_STT = 1  # A
        C_CONGVIEC = 2  # B
        C_NGUOITH = 3  # C – Người thực hiện
        C_DINHMUC = 4  # D
        C_DEADLINE = 5  # E
        C_KETQUA = 6  # F
        C_PCT_SELF = 7  # G
        C_PCT_BOSS = 8  # H
        C_DINHMUCT = 9  # I
        C_GHICHU_S = 10  # J
        C_GHICHU_E = 16  # P

        ROW_SECTION1 = 11
        ROW_HDR1 = 12
        ROW_DATA = 13

        try:
            wb = load_workbook(tmp.name)
            ws = wb.active

            period = self.report_period_id
            start_date = period.start_date.strftime('%d/%m/%Y') if period and period.start_date else ''
            to_date = period.to_date.strftime('%d/%m/%Y') if period and period.to_date else ''
            period_str = f'Kỳ từ ngày: {start_date} đến ngày: {to_date}'

            # Row 5
            cell_date = ws.cell(row=5, column=1)
            cell_date.value = period_str
            _apply_style(cell_date, font=_cell_font(size=11),
                         alignment=_center_align())

            # Lấy thông tin từ record trực tiếp
            manager = self.department_id.manager_id if self.department_id else None
            user_do = self.create_uid.employee_id
            parent_emp = user_do.parent_id if user_do and user_do.parent_id else None

            emp_name = user_do.name or '' if user_do else ''
            emp_code = user_do.barcode or '' if user_do else ''
            emp_job = user_do.job_id.name or '' if user_do else ''
            emp_dept = user_do.department_id.name or '' if user_do else ''

            parent_name = parent_emp.name or '' if parent_emp else ''
            parent_job = parent_emp.job_id.name or '' if parent_emp else ''

            # ── Row 6–8 ───────────────────────────────────────────────────
            ws.cell(row=6, column=1).value = f'Người nhận báo cáo: {parent_name}'
            _apply_style(ws.cell(row=6, column=1),
                         font=_cell_font(size=10), alignment=_left_align(False))
            ws.cell(row=6, column=8).value = f'Vị trí công việc: {parent_job}'
            _apply_style(ws.cell(row=6, column=8),
                         font=_cell_font(size=10), alignment=_left_align(False))

            ws.cell(row=7, column=1).value = f'Người báo cáo: {emp_name}'
            _apply_style(ws.cell(row=7, column=1),
                         font=_cell_font(size=10), alignment=_left_align(False))
            ws.cell(row=7, column=8).value = f'Vị trí công việc: {emp_job}'
            _apply_style(ws.cell(row=7, column=8),
                         font=_cell_font(size=10), alignment=_left_align(False))

            ws.cell(row=8, column=1).value = f'Mã nhân viên: {emp_code}'
            _apply_style(ws.cell(row=8, column=1),
                         font=_cell_font(size=10), alignment=_left_align(False))
            ws.cell(row=8, column=8).value = f'Đơn vị: {emp_dept}'
            _apply_style(ws.cell(row=8, column=8),  # ← sửa lỗi copy/paste cũ: col 8 không phải col 1
                         font=_cell_font(size=10), alignment=_left_align(False))

            # ── Dòng 11: title Section I ──────────────────────────────────
            _write_and_merge(
                ws, ROW_SECTION1, COL_START, COL_END,
                value='I. KẾ HOẠCH CÔNG VIỆC - BÁO CÁO CHI TIẾT KẾT QUẢ THỰC HIỆN CÔNG VIỆC THEO NGÀY',
                font=Font(name='Times New Roman', bold=True, size=11),
                fill=_light_green_fill(),
                alignment=_left_align(),
                border=_thin_border(),
            )
            ws.row_dimensions[ROW_SECTION1].height = 20

            # ── Dòng 12: header bảng ─────────────────────────────────────
            HDR_FONT = Font(name='Times New Roman', bold=True, size=9)
            single_hdrs = [
                (C_STT, C_STT, 'STT'),
                (C_CONGVIEC, C_CONGVIEC, 'CÔNG VIỆC'),
                (C_NGUOITH, C_NGUOITH, 'NGƯỜI THỰC HIỆN'),
                (C_DINHMUC, C_DINHMUC, 'ĐỊNH MỨC GIAO'),
                (C_DEADLINE, C_DEADLINE, 'DEADLINE'),
                (C_KETQUA, C_KETQUA, 'KẾT QUẢ CẦN ĐẠT ĐƯỢC'),
                (C_PCT_SELF, C_PCT_SELF, 'HOÀN THÀNH (%)\n(Tự đánh giá)'),
                (C_PCT_BOSS, C_PCT_BOSS, 'HOÀN THÀNH (%)\n(Cấp trên đánh giá)'),
                (C_DINHMUCT, C_DINHMUCT, 'ĐỊNH MỨC\nTHỰC TẾ'),
                (C_GHICHU_S, C_GHICHU_E, 'GHI CHÚ/THAM CHIẾU'),
            ]
            for cs, ce, lbl in single_hdrs:
                if ce > cs:
                    ws.merge_cells(start_row=ROW_HDR1, start_column=cs,
                                   end_row=ROW_HDR1, end_column=ce)
                cell = ws.cell(row=ROW_HDR1, column=cs, value=lbl)
                _apply_style(cell, font=HDR_FONT,
                             alignment=_center_align(), border=_thin_border())
                for c in range(cs, ce + 1):
                    ws.cell(row=ROW_HDR1, column=c).border = _thin_border()
            ws.row_dimensions[ROW_HDR1].height = 30

            # ── Helpers ───────────────────────────────────────────────────
            today = date.today()

            def write_section_label(row, label):
                """Dòng nhóm lớn A / B (xanh đậm hơn)."""
                _write_and_merge(
                    ws, row, COL_START, COL_END,
                    value=label,
                    font=Font(name='Times New Roman', bold=True, size=10),
                    fill=_light_green_fill(),
                    alignment=_left_align(),
                    border=_thin_border(),
                )
                ws.row_dimensions[row].height = 18

            def write_group_label(row, label):
                """Dòng nhóm nhỏ a/b/c."""
                _write_and_merge(
                    ws, row, COL_START, COL_END,
                    value=label,
                    font=_header_font(bold=True, size=10),
                    alignment=_left_align(),
                    border=_thin_border(),
                )
                ws.row_dimensions[row].height = 18

            def write_objective_label(row, label):
                """Dòng tên mục tiêu – in nghiêng."""
                ws.cell(row=row, column=C_STT).border = _thin_border()
                _write_and_merge(
                    ws, row, C_CONGVIEC, COL_END,
                    value=label,
                    font=Font(name='Times New Roman', bold=True,
                              italic=True, size=10),
                    alignment=_left_align(),
                    border=_thin_border(),
                )
                ws.row_dimensions[row].height = 18

            def write_request_row(row, stt, item):
                req = item.get('request_id', {})
                name = req.get('name_request') or req.get('name', '')
                assignee = req.get('user_id', {}).get('name', '')
                job_std = req.get('job_standard', 0) or 0
                actual_std = req.get('actual_standard', 0) or 0
                progress = req.get('request_progress', 0) or 0
                deadline = _fmt_date(req.get('deadline_date', ''))
                expect = req.get('expect_work_result', '') or ''
                note = item.get('note', '') or ''

                cells = [
                    (C_STT, stt, _center_align()),
                    (C_CONGVIEC, name, _left_align()),
                    (C_NGUOITH, assignee, _left_align()),
                    (C_DINHMUC, _fmt_hours(job_std), _center_align()),
                    (C_DEADLINE, deadline, _center_align()),
                    (C_KETQUA, expect, _left_align()),
                    (C_PCT_SELF, f'{progress}%' if progress else '', _center_align()),
                    (C_PCT_BOSS, '', _center_align()),
                    (C_DINHMUCT, _fmt_hours(actual_std), _center_align()),
                ]
                for col, val, aln in cells:
                    cell = ws.cell(row=row, column=col, value=val)
                    _apply_style(cell, font=_cell_font(size=10),
                                 alignment=aln, border=_thin_border())
                _write_and_merge(
                    ws, row, C_GHICHU_S, C_GHICHU_E,
                    value=note, font=_cell_font(size=10),
                    alignment=_left_align(), border=_thin_border(),
                )
                ws.row_dimensions[row].height = 40

            # ── Loop dữ liệu ──────────────────────────────────────────────
            cur_row = ROW_DATA

            requests_data = data.get('requests_data', {})
            all_items = {
                'prev': requests_data.get('prev_period', []),
                'current': requests_data.get('current_period', []),
                'next': requests_data.get('next_period', []),
            }

            # Phân tách: manager (user_id == trưởng đơn vị) vs nhân viên
            manager_user_id = manager.user_id.id if manager and manager.user_id else -1

            def split_by_manager(items):
                mgr, emp = [], []
                for item in items:
                    uid = item.get('request_id', {}).get('user_id', {}).get('id', 0)
                    (mgr if uid == manager_user_id else emp).append(item)
                return mgr, emp

            period_labels = [
                ('prev', 'a. Công việc tồn trọng kỳ trước'),
                ('current', 'b. Công việc kỳ này'),
                ('next', 'c. Công việc kỳ sau'),
            ]

            def fill_block(items_by_period, block_label):
                """Ghi 1 block lớn (A hoặc B) gồm 3 nhóm a/b/c."""
                # Kiểm tra có dữ liệu không
                nonlocal cur_row
                has_data = any(items_by_period[k] for k in ('prev', 'current', 'next'))
                if not has_data:
                    return

                write_section_label(cur_row, block_label)

                cur_row += 1

                for period_key, period_label in period_labels:
                    items = items_by_period[period_key]
                    if not items:
                        continue

                    write_group_label(cur_row, period_label)
                    cur_row += 1

                    # Gom theo objective
                    obj_order, obj_groups = [], {}
                    for item in items:
                        obj = item.get('objective_month_item_id', {})
                        obj_id = obj.get('id', 0)
                        obj_name = obj.get('name', '') or ''
                        if obj_id not in obj_groups:
                            obj_order.append(obj_id)
                            obj_groups[obj_id] = {'name': obj_name, 'items': []}
                        obj_groups[obj_id]['items'].append(item)

                    stt = 1
                    for obj_id in obj_order:
                        grp = obj_groups[obj_id]
                        if grp['name']:
                            write_objective_label(cur_row, grp['name'])
                            cur_row += 1
                        for item in grp['items']:
                            write_request_row(cur_row, stt, item)
                            cur_row += 1
                            stt += 1

            # A. Công việc bản thân (Quản lý đơn vị)
            mgr_items = {
                'prev': [i for i in all_items['prev'] if
                         i.get('request_id', {}).get('user_id', {}).get('id') == manager_user_id],
                'current': [i for i in all_items['current'] if
                            i.get('request_id', {}).get('user_id', {}).get('id') == manager_user_id],
                'next': [i for i in all_items['next'] if
                         i.get('request_id', {}).get('user_id', {}).get('id') == manager_user_id],
            }
            fill_block(mgr_items, 'A. Công việc bản thân (Quản lý đơn vị)')

            # B. Công việc đơn vị (tất cả CBNV khác)
            emp_items = {
                'prev': [i for i in all_items['prev'] if
                         i.get('request_id', {}).get('user_id', {}).get('id') != manager_user_id],
                'current': [i for i in all_items['current'] if
                            i.get('request_id', {}).get('user_id', {}).get('id') != manager_user_id],
                'next': [i for i in all_items['next'] if
                         i.get('request_id', {}).get('user_id', {}).get('id') != manager_user_id],
            }
            fill_block(emp_items, 'B. Công việc đơn vị (tất cả CBNV khác cùng đơn vị)')

            # ── Tổng kết Section I ────────────────────────────────────────
            assigned_pct = data.get('assigned_standard_percentage', 0)
            actual_pct = data.get('actual_efficiency_percentage', 0)

            for label, val in [
                ('Tỷ lệ định mức chuyên môn giao', assigned_pct),
                ('Tỷ lệ hoàn thành định mức thực tế', actual_pct),
            ]:
                _write_and_merge(
                    ws, cur_row, COL_START, C_PCT_BOSS,
                    value=label,
                    font=Font(name='Times New Roman', bold=True, size=10),
                    alignment=_left_align(), border=_thin_border(),
                )
                cell = ws.cell(row=cur_row, column=C_DINHMUCT, value=f'{val}%')
                _apply_style(cell, font=_cell_font(size=10),
                             alignment=_center_align(), border=_thin_border())
                _write_and_merge(
                    ws, cur_row, C_GHICHU_S, C_GHICHU_E,
                    value='', font=_cell_font(size=10),
                    alignment=_left_align(), border=_thin_border(),
                )
                ws.row_dimensions[cur_row].height = 20
                cur_row += 1

            # =========================================================
            # II. KPI – dùng lại cùng logic báo cáo cá nhân
            # =========================================================
            cur_row += 1

            kpi_data = data.get('kpi_data', {})
            professional = kpi_data.get('professional', [])
            management = kpi_data.get('management', [])
            kpi_prof_pct = data.get('kpi_professional_percent', 0)
            kpi_mgmt_pct = data.get('kpi_management_percent', 0)

            KC_STT = 1
            KC_CHITIEU = 2
            KC_TRONGSO = 3
            KC_GIATRI = 4
            KC_DVT = 5
            KC_TIENDO = 6
            KC_HETHONG = 7
            KC_THUCHIEN = 8
            KC_PCT_SELF = 9
            KC_PCT_BOSS = 10
            KC_GHICHU_S = 11
            KC_GHICHU_E = 16

            _write_and_merge(
                ws, cur_row, COL_START, COL_END,
                value='II. BÁO CÁO CHI TIẾT KẾT QUẢ HOÀN THÀNH CHỈ TIÊU (KPI)',
                font=Font(name='Times New Roman', bold=True, size=11),
                fill=_light_green_fill(),
                alignment=_left_align(), border=_thin_border(),
            )
            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            KPI_HDR_FONT = Font(name='Times New Roman', bold=True, size=9)
            kpi_hdrs = [
                (KC_STT, KC_STT, 'STT'),
                (KC_CHITIEU, KC_CHITIEU, 'CHỈ TIÊU'),
                (KC_TRONGSO, KC_TRONGSO, 'TRỌNG SỐ\n(%)'),
                (KC_GIATRI, KC_GIATRI, 'GIÁ TRỊ'),
                (KC_DVT, KC_DVT, 'ĐƠN VỊ\nTÍNH'),
                (KC_TIENDO, KC_TIENDO, 'TIẾN ĐỘ\nCÔNG VIỆC\n(%)'),
                (KC_HETHONG, KC_HETHONG, 'GIÁ TRỊ\nHỆ THỐNG'),
                (KC_THUCHIEN, KC_THUCHIEN, 'GIÁ TRỊ\nTHỰC HIỆN'),
                (KC_PCT_SELF, KC_PCT_SELF, '% HOÀN THÀNH\n(Tự đánh giá)'),
                (KC_PCT_BOSS, KC_PCT_BOSS, '% HOÀN THÀNH\n(Cấp trên đánh giá)'),
                (KC_GHICHU_S, KC_GHICHU_E, 'GHI CHÚ/THAM CHIẾU'),
            ]
            for cs, ce, lbl in kpi_hdrs:
                _write_and_merge(ws, cur_row, cs, ce, value=lbl,
                                 font=KPI_HDR_FONT, alignment=_center_align(),
                                 border=_thin_border())
            ws.row_dimensions[cur_row].height = 40
            cur_row += 1

            def write_kpi_row(stt, item, is_professional=True):
                if is_professional:
                    assign_ratio = item.get('assign_ratio', 0) or 0
                    assign_amount = item.get('assign_amount', 0) or 0
                    uom_name = item.get('uom', {}).get('name', '') or ''
                    progress = item.get('progress', 0) or 0
                    system_amount = item.get('system_amount', 0) or 0
                    actual_amount = item.get('actual_amount', 0) or 0
                    completion = item.get('completion_rate', 0) or 0
                else:
                    assign_ratio = item.get('ratio', 0) or 0
                    assign_amount = item.get('ratio', 0) or 0
                    uom_name = item.get('uom', {}).get('name', '') or ''
                    progress = 0
                    system_amount = 0
                    actual_amount = item.get('actual_amount', 0) or 0
                    completion = item.get('completion_rate', 0) or 0
                note = item.get('note', '') or ''

                row_vals = [
                    (KC_STT, stt, _center_align()),
                    (KC_CHITIEU, item.get('name', ''), _left_align()),
                    (KC_TRONGSO, f'{assign_ratio}%', _center_align()),
                    (KC_GIATRI, assign_amount, _center_align()),
                    (KC_DVT, uom_name, _center_align()),
                    (KC_TIENDO, f'{progress}%' if progress else '', _center_align()),
                    (KC_HETHONG, system_amount, _center_align()),
                    (KC_THUCHIEN, actual_amount, _center_align()),
                    (KC_PCT_SELF, f'{completion}%', _center_align()),
                    (KC_PCT_BOSS, '', _center_align()),
                ]
                for col, val, aln in row_vals:
                    cell = ws.cell(row=cur_row, column=col, value=val)
                    _apply_style(cell, font=_cell_font(size=10),
                                 alignment=aln, border=_thin_border())
                _write_and_merge(ws, cur_row, KC_GHICHU_S, KC_GHICHU_E,
                                 value=note, font=_cell_font(size=10),
                                 alignment=_left_align(), border=_thin_border())
                ws.row_dimensions[cur_row].height = 28

            if professional:
                _write_and_merge(ws, cur_row, COL_START, COL_END,
                                 value='A. Chỉ tiêu chuyên môn',
                                 font=_header_font(bold=True, size=10),
                                 alignment=_left_align(), border=_thin_border())
                ws.row_dimensions[cur_row].height = 18
                cur_row += 1
                for idx, item in enumerate(professional, 1):
                    write_kpi_row(idx, item, is_professional=True)
                    cur_row += 1

            if management:
                _write_and_merge(ws, cur_row, COL_START, COL_END,
                                 value='B. Chỉ tiêu quản lý',
                                 font=_header_font(bold=True, size=10),
                                 alignment=_left_align(), border=_thin_border())
                ws.row_dimensions[cur_row].height = 18
                cur_row += 1
                for idx, item in enumerate(management, 1):
                    write_kpi_row(idx, item, is_professional=False)
                    cur_row += 1

            # =========================================================
            # III. KẾT QUẢ ĐÁNH GIÁ
            # =========================================================
            cur_row += 1
            total_pct = data.get('total_kpi_report_percent', 0)

            _write_and_merge(
                ws, cur_row, COL_START, COL_END,
                value='III. KẾT QUẢ ĐÁNH GIÁ HOÀN THÀNH CÔNG VIỆC/CHỈ TIÊU',
                font=Font(name='Times New Roman', bold=True, size=11),
                fill=_light_green_fill(),
                alignment=_left_align(), border=_thin_border(),
            )
            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            for label, col_val, val in [
                ('Kết quả đánh giá (%) hoàn thành công việc', KC_PCT_SELF, ''),
                ('Kết luận đánh giá trực tiếp của cấp trên', KC_PCT_SELF, ''),
            ]:
                _write_and_merge(ws, cur_row, COL_START, KC_HETHONG,
                                 value=label, font=_cell_font(size=10),
                                 alignment=_left_align(), border=_thin_border())
                ws.cell(row=cur_row, column=KC_THUCHIEN,
                        value='Xếp loại' if 'Kết luận' in label else '').border = _thin_border()
                _apply_style(ws.cell(row=cur_row, column=KC_THUCHIEN),
                             font=_cell_font(size=10), alignment=_center_align())
                ws.cell(row=cur_row, column=KC_PCT_SELF, value='').border = _thin_border()
                _write_and_merge(ws, cur_row, KC_PCT_BOSS, COL_END,
                                 value='', font=_cell_font(size=10),
                                 alignment=_left_align(), border=_thin_border())
                ws.row_dimensions[cur_row].height = 22
                cur_row += 1

            # =========================================================
            # IV. VƯỚNG MẮC
            # =========================================================
            cur_row += 1
            _write_and_merge(
                ws, cur_row, COL_START, COL_END,
                value='IV. VƯỚNG MẮC, TỒN ĐỌNG - KIẾN NGHỊ, ĐỀ XUẤT',
                font=Font(name='Times New Roman', bold=True, size=11),
                fill=_light_green_fill(),
                alignment=_left_align(), border=_thin_border(),
            )
            ws.row_dimensions[cur_row].height = 20
            cur_row += 1

            merge1_start = cur_row
            merge1_end = cur_row + 4
            ws.merge_cells(start_row=merge1_start, start_column=COL_START,
                           end_row=merge1_end, end_column=COL_END)
            ws.cell(row=merge1_start, column=COL_START, value='')
            for r in range(merge1_start, merge1_end + 1):
                for c in range(COL_START, COL_END):
                    ws.cell(row=r, column=c).border = _thin_border()
                ws.cell(row=r, column=COL_END).border = Border(
                    right=Side(style='thin'),
                    bottom=Side(style='thin') if r == merge1_end else Side(style=None)
                )
                ws.row_dimensions[r].height = 18
            for c in range(COL_START, COL_END):
                ws.cell(row=merge1_end, column=c).border = Border(bottom=Side(style='thin'))
            cur_row = merge1_end + 1

            ws.row_dimensions[cur_row].height = 10
            cur_row += 1

            sign_start = cur_row
            sign_end = cur_row + 5
            ws.merge_cells(start_row=sign_start, start_column=2,
                           end_row=sign_end, end_column=3)
            cell_bc = ws.cell(row=sign_start, column=2,
                              value='NGƯỜI BÁO CÁO\n(Ký tên)')
            _apply_style(cell_bc,
                         font=Font(name='Times New Roman', bold=True, size=10),
                         alignment=Alignment(horizontal='center', vertical='top',
                                             wrap_text=True))

            ws.merge_cells(start_row=sign_start, start_column=8,
                           end_row=sign_end, end_column=10)
            cell_hj = ws.cell(row=sign_start, column=8,
                              value='QUẢN LÝ TRỰC TIẾP\n(Ký tên)')
            _apply_style(cell_hj,
                         font=Font(name='Times New Roman', bold=True, size=10),
                         alignment=Alignment(horizontal='center', vertical='top',
                                             wrap_text=True))

            for r in range(sign_start, sign_end + 1):
                ws.row_dimensions[r].height = 18
                ws.cell(row=r, column=COL_END).border = Border(
                    right=Side(style='thin'),
                    bottom=Side(style='thin') if r == sign_end else Side(style=None)
                )
            for c in range(COL_START, COL_END):
                ws.cell(row=sign_end, column=c).border = Border(bottom=Side(style='thin'))

            cur_row = sign_end + 1

            # ── Lưu và trả bytes ─────────────────────────────────────
            wb.save(tmp.name)
            with open(tmp.name, 'rb') as f:
                file_data = f.read()
            wb.close()
            return file_data

        finally:
            if os.path.exists(tmp.name):
                os.unlink(tmp.name)
