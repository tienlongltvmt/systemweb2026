# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression


class KPIReportMonthMain(models.Model):
    _name = 'kpi.report.month.main'
    _rec_name = 'name'
    _description = 'Báo cáo công việc'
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

    def _get_published_model_action(self):
        published_model_action = super(KPIReportMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'check_create_employee_report',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIReportMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'check_create_employee_report': [
                'kpi_management.res_permissions_kpi_report_setting'],
        })
        return published_action_permissions

    # ---------------------- Báo cáo công việc cá nhân --------------------------

    def check_create_employee_report(self, employee_id=False,
                                     report_period_id=False):
        report_period_env = self.env['kpi.masterdata.report.period']
        employee = self.env['hr.employee'].browse(employee_id)
        current_period = report_period_env.browse(report_period_id)
        if not employee.exists() or not current_period.exists():
            raise ValidationError('Nhân viên hoặc Kỳ báo cáo không tồn tại!')
        kpi_assign_domain = [('state', '=', 'active'),
                             ('department_id', '=', employee.department_id.id),
                             ('monthly_period_id', '=',
                              current_period.monthly_period_id.id)]
        assign_target = self.env['kpi.assign.target.month.main'].search(
            kpi_assign_domain, limit=1,
            order='create_date DESC')
        if not assign_target:
            raise ValidationError('Chưa có Bảng giao việc hiệu lực của đơn vị!')
        assign_employee = self.env['kpi.assign.employee.month.main'].search(
            kpi_assign_domain, limit=1,
            order='create_date DESC')
        if not assign_employee:
            raise ValidationError(
                'Chưa có Bảng phân bổ chỉ tiêu cá nhân hiệu lực của đơn vị!')
        exist_record = self.search([('employee_id', '=', employee_id),
                                    ('report_period_id', '=',
                                     report_period_id)], limit=1,
                                   order='create_date DESC')
        if not exist_record:
            prev_period = report_period_env.search(
                [('sequence', '<', current_period.sequence)],
                order='sequence desc',
                limit=1
            )
            next_period = report_period_env.search(
                [('sequence', '>', current_period.sequence)],
                order='sequence asc',
                limit=1
            )
            requests_data = self.get_employee_requests(assign_target.id,
                                                       employee.user_id.id,
                                                       prev_period, current_period,
                                                       next_period)
            employee_kpi_data = self.get_employee_kpi(assign_employee.id,
                                                           employee.id)
            data = {
                'case': 3,
                'kpi_assign_target_id': assign_target.id,
                'kpi_assign_employee_id': assign_employee.id,
                'requests_data': requests_data,
                'employee_kpi_data': employee_kpi_data,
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

    def _get_request_general_data(self, request):
        return {
            'id': request.id,
            'name': request.name or '',
            'name_request': request.name_request or '',
            'date_assigned': request.date_assigned or request.create_date,
            'deadline_date': request.deadline_date or '',
            'type': request.type or '',
            'expect_work_result': request.expect_work_result or '',
            'request_progress': request.request_progress,
            'state': request.get_style_by_status(),
            'job_standard': 0,  # todo compute job_standard
            'actual_standard': 0,  # todo compute actual_standard
            'display_type': request.display_type or '',
        }

    def get_employee_requests(self, kpi_assign_target_id, user_id, prev_period,
                              current_period, next_period):
        report_period_ids = [current_period.id]
        if next_period:
            report_period_ids.append(next_period.id)
        if prev_period:
            report_period_ids.append(prev_period.id)
        assign_target_items = self.env['kpi.assign.target.month.item'].search(
            [('kpi_assign_target_id', '=', kpi_assign_target_id),
             ('request_id.user_id', '=', user_id),
             ('report_period_id', 'in', report_period_ids),
             ('request_id.request_progress', '<', 100)])

        objective_month_item_data = {}  # cache report period data
        prev_period_requests = []
        current_period_requests = []
        next_period_requests = []

        # prefetch
        assign_target_items.mapped('objective_month_item_id')
        assign_target_items.mapped('request_id')
        assign_target_items.mapped('report_period_id')

        for item in assign_target_items:
            if item.objective_month_item_id.id not in objective_month_item_data:
                objective_month_item_data[item.objective_month_item_id.id] = {
                    'id': item.objective_month_item_id.id,
                    'name': item.objective_month_item_id.month_objective_name or '',
                    'code': item.objective_month_item_id.month_objective_code or '',
                }
            item_data = {
                'request_id': self._get_request_general_data(item.request_id),
                'objective_month_item_id': objective_month_item_data[
                    item.objective_month_item_id.id],
            }
            if item.report_period_id.id == current_period.id:
                current_period_requests.append(item_data)
            elif item.report_period_id.id == prev_period.id:
                prev_period_requests.append(item_data)
            elif item.report_period_id.id == next_period.id:
                next_period_requests.append(item_data)
        return {
            'prev_period': prev_period_requests,
            'current_period': current_period_requests,
            'next_period': next_period_requests,
        }

    def get_employee_kpi(self, kpi_assign_employee_id, employee_id):
        employee_kpi_data = {'professional': []}
        assign_employee_items = self.env[
            'kpi.assign.employee.month.item'].search(
            [('kpi_employee_id', '=', kpi_assign_employee_id),
             ('employee_id', '=', employee_id)])
        kpi_unit_data = {}  # cache kpi unit
        has_employee_kpi = False
        has_manager_kpi = False
        for item in assign_employee_items:
            if item.kpi_id:
                if item.kpi_id.kpi_unit_id.id not in kpi_unit_data:
                    kpi_unit_data[item.kpi_id.kpi_unit_id.id] = {
                        'id': item.kpi_id.kpi_unit_id.id,
                        'name': item.kpi_id.kpi_unit_id.name,
                    }
                employee_kpi_data['professional'].append({
                    'id': item.kpi_id.id,
                    'name': item.kpi_id.kpi_name or '',
                    'code': item.kpi_id.kpi_code or '',
                    'assign_ratio': 0,  # todo compute Trọng số
                    'target_amount': 0,  # todo compute Chỉ tiêu giao
                    'assign_amount': item.assign_amount,
                    'system_amount': 0,  # todo compute tgiá trị hệ thống
                    'progress': 0,  # todo compute tiến độ CV
                    'completion_rate': 0,  # todo compute % hoàn thành
                    'uom': kpi_unit_data[item.kpi_id.kpi_unit_id.id]
                })
            else:
                has_employee_kpi = item.is_employee_kpi
                has_manager_kpi = item.is_manager_kpi
        if has_employee_kpi:
            employee_kpi_data['personal'] = []
            employee_kpi_records = self.env['kpi.masterdata.kpi'].search(
                [('kpi_category_id.category_type', '=', 'employee')])
            for kpi in employee_kpi_records:
                employee_kpi_data['personal'].append(self.prepare_kpi_data(kpi))
        if has_manager_kpi:
            employee_kpi_data['management'] = []
            management_kpi_records = self.env['kpi.masterdata.kpi'].search(
                [('kpi_category_id.category_type', '=', 'management')])
            for kpi in management_kpi_records:
                employee_kpi_data['management'].append(
                    self.prepare_kpi_data(kpi))
        return employee_kpi_data

    def prepare_kpi_data(self, kpi):
        return {
            'id': kpi.id,
            'name': kpi.kpi_name or '',
            'code': kpi.kpi_code or '',
            'ratio': kpi.ratio,
            'completion_rate': 0,  # todo compute % hoàn thành
        }
