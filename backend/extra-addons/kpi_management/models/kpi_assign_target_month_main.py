# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
from odoo.osv import expression
import pytz


class KPIAssignTargetMonthMain(models.Model):
    _name = 'kpi.assign.target.month.main'
    _rec_name = 'version'
    _description = 'Bảng giao việc chi tiết'
    _order = 'create_date DESC, id DESC'

    kpi_plan_id = fields.Many2one('kpi.plan.month.main',
                                  'Bảng kế hoạch công việc', index=True)
    kpi_employee_id = fields.Many2one('kpi.assign.employee.month.main',
                                      'Bảng giao chỉ tiêu cá nhân', index=True)
    old_version_id = fields.Many2one('kpi.assign.target.month.main',
                                     'Phiên bản cũ',
                                     index=True)
    version = fields.Char(string='Version')
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực'))],
                             default='draft', index=True,
                             string=_('Trạng thái'))
    item_ids = fields.One2many('kpi.assign.target.month.item',
                               'kpi_assign_target_id',
                               string="Chi tiết")
    name = fields.Char(string="Tên", required=True)
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch', required=True,
                                        index=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm',
                                       related='monthly_period_id.yearly_period_id',
                                       store=True, index=True)
    department_id = fields.Many2one('hr.department', 'Đơn vị', required=True,
                                    index=True)
    code = fields.Char(string='Mã', required=True)
    active_date = fields.Datetime(string="Ngày bắt đầu hiệu lực")
    inactive_date = fields.Datetime(string="Ngày hết hiệu lực")

    def _get_published_model_action(self):
        published_model_action = super(KPIAssignTargetMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'check_create',
            'action_create',
            'action_update',
            'action_delete',
            'action_confirm',
            'get_kpi_employee_list',
            'get_detail',
            'get_list',
            'get_employee_list',
            'get_request_list',
            'get_request_kpi',
            'update_request_kpi',
            'update_lastest_kpi_employee',
            'force_update_lastest_kpi_employee',
            'get_employee_work_detail',
            'get_work_detail',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIAssignTargetMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'check_create': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'action_create': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'action_update': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'action_delete': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'action_confirm': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_kpi_employee_list': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_employee_list': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_request_list': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_request_kpi': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'update_request_kpi': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'update_lastest_kpi_employee': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'force_update_lastest_kpi_employee': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_employee_work_detail': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
            'get_work_detail': [
                'kpi_management.res_permissions_kpi_assign_target_setting'],
        })
        return published_action_permissions

    def get_local_date(self):
        user_tz = self.env.user.tz or 'UTC'
        tz = pytz.timezone(user_tz)
        now_utc = datetime.utcnow()
        local_date = pytz.utc.localize(now_utc).astimezone(tz).date()
        return local_date

    def validate_editable(self, monthly_period):
        local_date = self.get_local_date()
        if monthly_period and monthly_period.to_date and local_date > monthly_period.to_date:
            raise ValidationError(f'Đã quá hạn giao chỉ tiêu cá nhân!')

    def check_create(self, department_id=False, monthly_period_id=False):
        """
        Check existence of KPI Target Assignment record.

        Args:
            department_id: Department ID
            monthly_period_id: Monthly period ID

        Returns:
            dict: Case information
                case 1: Draft record exists => Redirect to edit screen
                case 2: Active/Inactive record exists => Version upgrade flow
                case 3: No record exists => Create new
        """
        if not department_id or not monthly_period_id:
            raise ValidationError('Thiếu dữ liệu đơn vị hoặc Kỳ kế hoạch!')
        exist_record = self.search([('department_id', '=', department_id),
                                    ('monthly_period_id', '=',
                                     monthly_period_id)], limit=1,
                                   order='create_date DESC')
        active_domain = [('state', '=', 'active'),
                         ('department_id', '=', department_id),
                         ('monthly_period_id', '=', monthly_period_id)]
        active_assign_employee_record = self.env[
            'kpi.assign.employee.month.main'].search(
            active_domain,
            order='create_date DESC', limit=1)
        active_plan_record = self.env['kpi.plan.month.main'].search(
            active_domain,
            order='create_date DESC', limit=1)
        if not active_assign_employee_record:
            raise ValidationError(
                'Đơn vị chưa có Bảng phân bổ chỉ tiêu Hiệu lực!')
        if not active_plan_record:
            raise ValidationError(
                'Chưa có Bảng kế hoạch công việc của đơn vị hiệu lực!')
        if not exist_record:
            inprogress_domain = [('state', 'in', ['draft', 'wait']),
                                 ('department_id', '=', department_id),
                                 ('monthly_period_id', '=', monthly_period_id)]
            inprogress_assign_record = self.env[
                'kpi.assign.employee.month.main'].search(
                inprogress_domain,
                order='create_date DESC', limit=1)
            inprogress_plan_record = self.env['kpi.plan.month.main'].search(
                inprogress_domain,
                order='create_date DESC', limit=1)
            data = {
                'case': 3,
                'kpi_employee_id': active_assign_employee_record.id or 0,
                'kpi_plan_id': active_plan_record.id or 0,
                'kpi_plan_data': {
                    'name': active_plan_record.name or '',
                    'code': active_plan_record.code or '',
                    'version': active_plan_record.version or '',
                },
                'inprogress_assign_record': self.prepare_record_general_data(
                    inprogress_assign_record),
                'inprogress_plan_record': self.prepare_record_general_data(
                    inprogress_plan_record),
            }
        else:
            if exist_record.state == 'draft':
                data = {
                    'case': 1,
                    'record_id': exist_record.get_detail(),
                    'lastest_kpi_employee_id': self.prepare_record_general_data(
                        active_assign_employee_record),
                }
            else:
                data = {
                    'case': 2,
                    'kpi_employee_id': active_assign_employee_record.id or 0,
                    'kpi_plan_id': active_plan_record.id or 0,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    def update_lastest_kpi_employee(self, kpi_employee_id):
        if not self.exists():
            raise ValidationError('Không tồn tại bản ghi Giao việc chi tiết!')
        if self.kpi_employee_id.id != kpi_employee_id:
            lastest_kpi_employee = self.env[
                'kpi.assign.employee.month.main'].browse(kpi_employee_id)
            if not lastest_kpi_employee.exists():
                raise ValidationError(
                    'Không tồn tại bản ghi Bảng phân bổ chỉ tiêu cá nhân!')
            self.kpi_employee_id = kpi_employee_id
            employee_assign_data = {}
            for employee_assign_item in lastest_kpi_employee.item_ids:
                if employee_assign_item.objective_month_item_id:
                    if employee_assign_item.objective_month_item_id.id not in employee_assign_data:
                        employee_assign_data[
                            employee_assign_item.objective_month_item_id.id] = []
                        if employee_assign_item.assign_amount > 0 and employee_assign_item.employee_id:
                            employee_assign_data[
                                employee_assign_item.objective_month_item_id.id].append(
                                employee_assign_item.employee_id.user_id.id)
                    else:
                        if employee_assign_item.assign_amount > 0 and employee_assign_item.employee_id:
                            employee_assign_data[
                                employee_assign_item.objective_month_item_id.id].append(
                                employee_assign_item.employee_id.user_id.id)
            items_to_delete = []
            for item in self.item_ids:
                if item.objective_month_item_id.id not in employee_assign_data:
                    items_to_delete.append(item.id)
                else:
                    if item.request_id and item.request_id.user_id and item.request_id.user_id.id not in \
                            employee_assign_data[
                                item.objective_month_item_id.id]:
                        items_to_delete.append(item.id)
            if len(items_to_delete) > 0:
                self.env['kpi.assign.target.month.item'].search([('id', 'in', items_to_delete)]).unlink()
        return self.get_detail()

    def prepare_record_general_data(self, record):
        return {
            'id': record.id or 0,
            'name': record.name or '',
            'code': record.code or '',
            'version': record.version or '',
            'state': record.state,
            'monthly_period_id': record.monthly_period_id.get_detail(),
            'yearly_period_id': record.yearly_period_id.get_detail(),
        }

    def get_request_list(self, filter_conditions):
        kpi_plan_id = filter_conditions.get('kpi_plan_id', False)
        user_id = filter_conditions.get('user_id', False)
        assign_department_id = filter_conditions.get('assign_department_id',
                                                     False)
        keyword = filter_conditions.get('keyword', False)
        plan = self.env['kpi.plan.month.main'].browse(kpi_plan_id)
        if not plan:
            raise ValidationError('Thiếu dữ liệu ID kế hoạch công việc!')
        plan_obj_month_item_data = {}
        plan_request_obj_month_item_rel = {}
        plan_request_ids = []
        plan.item_ids.mapped('objective_month_item_id')
        for item in plan.item_ids:
            plan_request_ids.append(item.request_id.id)
            if item.request_id.parent_id:
                plan_request_ids.append(item.request_id.parent_id.id)
            plan_request_obj_month_item_rel[
                item.request_id.id] = item.objective_month_item_id.id
            if item.objective_month_item_id.id not in plan_obj_month_item_data:
                plan_obj_month_item_data[item.objective_month_item_id.id] = {
                    'name': item.objective_month_item_id.month_objective_name,
                    'code': item.objective_month_item_id.month_objective_code,
                    'requests_data': []
                }
        # danh sách công việc của đơn vị và nằm trong kế hoạch công việc của đơn vị
        domain = ['|', ('id', 'in', plan_request_ids),
                  ('parent_id', 'in', plan_request_ids)]
        if keyword:
            keyword = keyword.strip()
            domain = expression.AND([domain, ['|', ('name', 'ilike', keyword),
                                              ('name_request', 'ilike',
                                               keyword)]])
        if user_id:
            domain = expression.AND([domain, [('user_id', '=', user_id)]])

        # Loại bỏ các bản ghi draft: status='started' AND no parent AND type='cms'
        # Những bản ghi này khi người tạo xem sẽ có state.code='draft'
        domain = expression.AND([
            domain,
            ['|', ('status', '!=', 'started'),
             '|', ('parent_id', '!=', False),
             ('type', '!=', 'cms')]
        ])

        # Loại bỏ các công việc Hủy, Từ chối, Không duyệt
        domain = expression.AND([
            domain,
            [('status', 'not in', ['flag_cancel', 'cancelled', 'flag_reject', 'rejected'])],
            ['|', ('flag_closed_change_status', '!=', 'refuse_request_request'),
             ('flag_closed_change_status', '=', False)]
        ])

        request_records = self.env['request.request'].search(domain)
        parent_request_data_cache = {}
        request_records.mapped('user_id')
        for request in request_records:
            request_data = self._get_request_general_data(request)
            if request.parent_id.id not in parent_request_data_cache:
                parent_request_data_cache[request.parent_id.id] = {
                    'id': request.parent_id.id,
                    'name': request.parent_id.name,
                    'name_request': request.parent_id.name_request,
                }
            request_data['parent'] = parent_request_data_cache[
                request.parent_id.id]
            if request.id in plan_request_obj_month_item_rel:
                plan_obj_month_item_data[
                    plan_request_obj_month_item_rel[request.id]][
                    'requests_data'].append(request_data)
            elif request.parent_id.id in plan_request_obj_month_item_rel:
                plan_obj_month_item_data[
                    plan_request_obj_month_item_rel[request.parent_id.id]][
                    'requests_data'].append(request_data)
        data = []
        for obj_month_item_id in plan_obj_month_item_data:
            data.append({
                'obj_month_item_id': obj_month_item_id,
                'obj_month_item_name':
                    plan_obj_month_item_data[obj_month_item_id]['name'],
                'obj_month_item_code':
                    plan_obj_month_item_data[obj_month_item_id]['code'],
                'requests_data': plan_obj_month_item_data[obj_month_item_id][
                    'requests_data']
            })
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
            'request_progress': request.get_display_request_progress(),
            'state': request.get_style_by_status(),
            'job_standard': request.performance_standard,
            'user_id': {
                'id': request.user_id.id or 0,
                'name': request.user_id.name or '',
                'email': request.user_id.email or '',
                'employee_id': {
                    'id': request.user_id.employee_id.id or 0,
                    'name': request.user_id.employee_id.name or '',
                    'code': request.user_id.employee_id.barcode or '',
                },
            },
            'manager_assign_department': {
                'user_id': request.assign_department.manager_id.user_id.id or 0,
                'name': request.assign_department.manager_id.name or '',
            },
            'has_child': len(request.child_ids) > 0,
            'display_type': request.display_type or '',
        }

    def get_employee_list(self, filter_conditions, sort='name ASC'):
        keyword = filter_conditions.get('keyword', False)
        department_id = filter_conditions.get('department_id', False)

        if not department_id:
            raise ValidationError('Thiếu dữ liệu ID đơn vị!')

        # Build domain for employee search
        domain = [('department_id', '=', department_id)]
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()),
                           ('work_email', 'ilike', keyword.strip())])

        employee_list = self.env['hr.employee'].search(domain, order=sort)

        # Prefetch job_id for all employees at once to avoid N+1 queries
        employee_list.mapped('job_id')
        employee_list.mapped('user_id')

        employee_list_data = []
        for employee in employee_list:
            employee_info = {
                'id': employee.id,
                'name': employee.name or '',
                'code': employee.barcode or '',
                'employee_user_id': employee.user_id.id or 0,
                'position': {
                    'id': employee.job_id.id or 0,
                    'name': employee.job_id.name or '',
                    'code': employee.job_id.code or '',
                },
                # các tham số dưới đây trả về ở api get_employee_work_detail
                'professional_work_standard': 0,
                'job_standard': 0,
                'actual_standard': 0,
                'standard_ratio_percent': 0,
            }
            employee_list_data.append(employee_info)
        return {
            'records': employee_list_data,
        }

    def get_employee_work_detail(self, employee_id):
        employee = self.env['hr.employee'].browse(employee_id)
        if not self.exists():
            raise ValidationError('Không tồn tại bản ghi Giao việc chi tiết!')
        if not employee.exists():
            raise ValidationError('Không tồn tại bản ghi Nhân viên!')
        employee_factor = 1
        if employee.employee_factor > 0:
            employee_factor = employee.employee_factor
        emp_workhours_standard = 0
        emp_workhours_standard_config = self.env[
            'kpi.masterdata.working.hours.standard'].search(
            [('report_period_id.monthly_period_id', '=',
              self.monthly_period_id.id),
             ('working_hours_type', '=', employee.working_hours_type)], limit=1)
        if emp_workhours_standard_config:
            emp_workhours_standard = emp_workhours_standard_config.working_standard
        
        # Tạo mapping giữa request và obj_month_item giống get_request_list
        plan_obj_month_item_data = {}
        plan_request_obj_month_item_rel = {}
        plan_request_ids = []
        for item in self.kpi_plan_id.item_ids:
            plan_request_ids.append(item.request_id.id)
            if item.request_id.parent_id:
                plan_request_ids.append(item.request_id.parent_id.id)
            plan_request_obj_month_item_rel[
                item.request_id.id] = item.objective_month_item_id.id
            if item.objective_month_item_id.id not in plan_obj_month_item_data:
                plan_obj_month_item_data[item.objective_month_item_id.id] = {
                    'name': item.objective_month_item_id.month_objective_name,
                    'code': item.objective_month_item_id.month_objective_code,
                    'requests_data': []
                }
        
        # Domain lấy requests giống get_request_list
        domain = [('user_id', '=', employee.user_id.id), '|',
                  ('id', 'in', plan_request_ids),
                  ('parent_id', 'in', plan_request_ids)]
        
        # Loại bỏ các bản ghi draft: status='started' AND no parent AND type='cms'
        domain = expression.AND([
            domain,
            ['|', ('status', '!=', 'started'),
             '|', ('parent_id', '!=', False),
             ('type', '!=', 'cms')]
        ])

        # Loại bỏ các công việc Hủy, Từ chối, Không duyệt
        domain = expression.AND([
            domain,
            [('status', 'not in', ['flag_cancel', 'cancelled', 'flag_reject', 'rejected'])],
            ['|', ('flag_closed_change_status', '!=', 'refuse_request_request'),
             ('flag_closed_change_status', '=', False)]
        ])
        
        employee_requests = self.env['request.request'].search(domain)
        assign_employee_item = self.env[
            'kpi.assign.employee.month.item'].search(
            [('employee_id', '=', employee_id), ('kpi_id', '=', False),
             ('kpi_employee_id', '=', self.kpi_employee_id.id)], limit=1)

        professional_work_standard = 0  # Chỉ tiêu định mức công việc chuyên môn => lấy từ bảng phân bổ chỉ tiêu cá nhân
        if assign_employee_item:
            professional_work_standard = assign_employee_item.job_standard

        # Định mức chỉ tính toán cho công việc được gán với kỳ hiện tại
        current_period_requests = self.get_current_period_requests()
        total_job_standard = 0  # Tổng định mức công việc (Tổng định mức giao)
        total_actual_standard = 0  # Tổng định mức thực tế
        
        # Nhóm requests theo obj_month_item và đếm total_request
        parent_request_data_cache = {}
        employee_requests.mapped('user_id')
        all_request_ids_in_list = set()  # Lưu tất cả request IDs có trong requests_list
        
        for request in employee_requests:
            request_data = self._get_request_general_data(request)
            if request.parent_id:
                if request.parent_id.id not in parent_request_data_cache:
                    parent_request_data_cache[request.parent_id.id] = {
                        'id': request.parent_id.id,
                        'name': request.parent_id.name,
                        'name_request': request.parent_id.name_request,
                    }
                request_data['parent'] = parent_request_data_cache[
                    request.parent_id.id]
            else:
                request_data['parent'] = {
                    'id': False,
                    'name': False,
                    'name_request': False,
                }
            
            # Nhóm request vào obj_month_item tương ứng
            if request.id in plan_request_obj_month_item_rel:
                plan_obj_month_item_data[
                    plan_request_obj_month_item_rel[request.id]][
                    'requests_data'].append(request_data)
                all_request_ids_in_list.add(request.id)
            elif request.parent_id and request.parent_id.id in plan_request_obj_month_item_rel:
                plan_obj_month_item_data[
                    plan_request_obj_month_item_rel[request.parent_id.id]][
                    'requests_data'].append(request_data)
                all_request_ids_in_list.add(request.id)
            
            # Tính toán định mức (chỉ cho công việc không phải cha và thuộc kỳ hiện tại)
            if request.child_ids: # không tính định mức công việc cha
                continue
            if request.id not in current_period_requests and request.monthly_period_id != self.monthly_period_id:
                continue
            request_performance_standard = request.get_performance_standard()
            job_standard = round((request_performance_standard * request.number_of_artifacts) / employee_factor, 2)
            total_job_standard += job_standard
            total_actual_standard += (job_standard * request.get_display_request_progress() / 100)

        # Đếm total_request từ requests_list (tổng số requests trong tất cả requests_data)
        total_request = len(all_request_ids_in_list)

        required_standard = round((emp_workhours_standard / 60) * (professional_work_standard / 100), 2)  # Tổng định mức yêu cầu
        if required_standard != 0:
            standard_percent = round(total_job_standard / required_standard, 2)  # Tỷ lệ % giao định mức
        else:
            standard_percent = 0

        return {
            'employee': {
                'id': employee_id,
                'name': employee.name,
                'code': employee.barcode,
                'avatar': employee.user_id.get_avatar_url(),
                'position': {
                    'id': employee.job_id.id or 0,
                    'name': employee.job_id.name or '',
                    'code': employee.job_id.code or '',
                },
                'total_request': total_request,
                'professional_work_standard': professional_work_standard,
                'total_job_standard': total_job_standard,
                'total_actual_standard': total_actual_standard,
                'required_standard': required_standard,
                'standard_percent': standard_percent,
            }
        }

    def get_work_detail(self):
        total_job_standard = 0
        standard_percent = 0
        total_standard_percent = 0
        for member in self.department_id.member_ids:
            employee_work_detail = self.get_employee_work_detail(member.id)
            total_job_standard += employee_work_detail['employee']['total_job_standard']
            total_standard_percent += employee_work_detail['employee']['standard_percent']
        if len(self.department_id.member_ids) != 0:
            standard_percent = round(total_standard_percent / len(self.department_id.member_ids), 2)
        return {
            'total_job_standard': total_job_standard, # Tổng định mức công việc (Tổng định mức giao)
            'standard_percent': standard_percent, # Tỷ lệ % giao định mức
        }


    def get_current_period_requests(self):
        request_ids = []
        for item in self.item_ids:
            if item.report_period_id.monthly_period_id == self.monthly_period_id:
                request_ids.append(item.request_id.id)
        return request_ids

    def get_kpi_employee_list(self, kpi_employee_id, user_id,
                              obj_month_item_id):
        assign_employee_items = self.env[
            'kpi.assign.employee.month.item'].search(
            [('employee_id.user_id', '=', user_id),
             ('kpi_employee_id', '=', kpi_employee_id),
             ('objective_month_item_id', '=', obj_month_item_id)])
        data = []
        kpi_ids = []
        if not assign_employee_items:
            # nếu là user_id là trưởng bộ phận thì lấy all chỉ tiêu của đơn vị
            employee = self.env['hr.employee'].search(
                [('user_id', '=', user_id)], limit=1)
            if employee and employee.department_id.manager_id == employee:
                kpi_employee = self.env[
                    'kpi.assign.employee.month.main'].browse(kpi_employee_id)
                assign_employee_items = kpi_employee.kpi_assign_id.item_ids
        for item in assign_employee_items:
            if item.kpi_id and item.kpi_id.id not in kpi_ids:
                kpi_ids.append(item.kpi_id.id)
                data.append(item.kpi_id.get_detail())
        return data

    def action_create(self, data, submit=False, upgrade=False):
        monthly_period_id = data.get('monthly_period_id', False)
        department_id = data.get('department_id', False)
        
        # Validate deadline
        monthly_period = self.env['kpi.masterdata.monthly.period'].browse(monthly_period_id)
        if not monthly_period:
            raise ValidationError(f'Không tìm thấy kỳ kế hoạch với ID {monthly_period_id}')
        self.validate_editable(monthly_period)
        
        action_case = self.check_create(department_id, monthly_period_id)
        if not upgrade and action_case.get('case', 0) != 3:
            raise ValidationError('Không thể tạo mới Bảng giao việc chi tiết!')
        if upgrade and action_case.get('case', 0) != 2:
            raise ValidationError(
                'Không thể nâng phiên bản Bảng giao việc chi tiết!')
        create_val = {
            'code': data.get('code', False),
            'name': data.get('name', False),
            'old_version_id': data.get('old_version_id', False),
            'version': data.get('version', False),
            'monthly_period_id': monthly_period_id,
            'kpi_plan_id': data.get('kpi_plan_id', False),
            'kpi_employee_id': data.get('kpi_employee_id', False),
            'department_id': data.get('department_id', False),
        }
        items_data = []
        items = data.get('items', [])
        for item in items:
            item_val = {
                'kpi_id': item.get('kpi_id', False),
                'report_period_id': item.get('report_period_id', False),
                'objective_month_item_id': item.get('objective_month_item_id',
                                                    False),
                'request_id': item.get('request_id', False),
            }
            items_data.append((0, 0, item_val))
        if len(items_data) > 0:
            create_val['item_ids'] = items_data
        record = self.create(create_val)
        if submit:
            record.action_confirm()
        return {
            'record': record.get_detail()
        }

    def action_update(self, data, submit=False):
        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể chỉnh sửa bản ghi ở trạng thái đang soạn thảo!')
        
        # Validate deadline
        self.validate_editable(self.monthly_period_id)
        
        items_vals = data.get('items', [])

        existing_items = {item.id: item for item in self.item_ids}
        item_ids = []
        items_to_create = []
        items_to_update = []

        for item_val in items_vals:
            item_update_val = {
                'kpi_id': item_val.get('kpi_id', False),
                'report_period_id': item_val.get('report_period_id', False),
                'objective_month_item_id': item_val.get(
                    'objective_month_item_id',
                    False),
                'request_id': item_val.get('request_id', False),
            }

            item_id = item_val.get('item_id', False)
            if item_id and item_id in existing_items:
                # Update existing item
                item_ids.append(item_id)
                items_to_update.append((item_id, item_update_val))
            else:
                # Create new item
                item_update_val['kpi_assign_target_id'] = self.id
                items_to_create.append(item_update_val)

        # Batch update existing items
        for item_id, vals in items_to_update:
            existing_items[item_id].write(vals)

        # Batch create new items
        if items_to_create:
            new_items = self.env['kpi.assign.target.month.item'].create(
                items_to_create)
            item_ids.extend(new_items.ids)

        # Delete items not in the updated list (batch operation)
        items_to_delete = self.env['kpi.assign.target.month.item'].search(
            [('kpi_assign_target_id', '=', self.id),
             ('id', 'not in', item_ids)])
        if items_to_delete:
            items_to_delete.unlink()
        if submit:
            self.action_confirm()
        return {
            'record': self.get_detail()
        }

    def action_confirm(self):
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể xác nhận bản ghi ở trạng thái đang soạn thảo!')

        now = datetime.now()

        self.write({
            'state': 'active',
            'active_date': now,
        })

        to_update_records = self.search([
            ('state', '=', 'active'),
            ('monthly_period_id', '=', self.monthly_period_id.id),
            ('department_id', '=', self.department_id.id),
            ('id', '!=', self.id)
        ])

        if to_update_records:
            to_update_records.write({
                'state': 'inactive',
                'inactive_date': now - timedelta(minutes=1),
            })

        return self.get_detail()

    def get_general_data(self):
        result = {
            'id': self.id,
            'version': self.version or '',
            'state': self.state or '',
            'name': self.name or '',
            'code': self.code or '',
            'active_date': self.active_date or '',
            'inactive_date': self.inactive_date or '',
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
            'kpi_employee_id': self.kpi_employee_id.id if self.kpi_employee_id else 0,
            'kpi_employee_data': self.prepare_record_general_data(
                self.kpi_employee_id),
            'kpi_plan_id': self.kpi_plan_id.id if self.kpi_plan_id else 0,
            'kpi_plan_data': {
                'name': self.kpi_plan_id.name or '',
                'code': self.kpi_plan_id.code or '',
                'version': self.kpi_plan_id.version or '',
            },
            'old_version_id': {
                'id': self.old_version_id.id or 0,
                'version': self.old_version_id.version or '',
                'name': self.old_version_id.name or '',
                'code': self.old_version_id.code or '',
            },
        }
        return result

    def get_detail(self):
        """
        Get detailed information of the record with optimized prefetching.
        """
        data = self.get_general_data()

        # Prefetch related fields to avoid N+1 queries
        self.item_ids.mapped('kpi_id')
        self.item_ids.mapped('objective_month_item_id')
        self.item_ids.mapped('request_id')

        kpi_details_data = {}  # cache kpi detail data
        obj_month_item_data = {}  # cache objective month item data
        report_period_data = {}  # cache report period data

        items_data = []
        for item in self.item_ids:
            kpi_id = item.kpi_id.id
            if kpi_id not in kpi_details_data:
                kpi_details_data[kpi_id] = item.kpi_id.get_detail()
            if item.objective_month_item_id.id not in obj_month_item_data:
                obj_month_item_data[item.objective_month_item_id.id] = {
                    'id': item.objective_month_item_id.id or 0,
                    'name': item.objective_month_item_id.month_objective_name or '',
                    'code': item.objective_month_item_id.month_objective_code or '',
                }
            if item.report_period_id.id not in report_period_data:
                report_period_data[
                    item.report_period_id.id] = item.report_period_id.get_detail()
            items_data.append({
                'id': item.id or 0,
                'kpi_id': kpi_details_data[kpi_id],
                'objective_month_item_id': obj_month_item_data[
                    item.objective_month_item_id.id],
                'request_id': self._get_request_general_data(item.request_id),
                'report_period_id': report_period_data[
                    item.report_period_id.id],
            })
        data['items'] = items_data
        return data

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        monthly_period_ids = filter_conditions.get('monthly_period_ids', False)
        yearly_period_id = filter_conditions.get('yearly_period_id', False)
        state_list = filter_conditions.get('state_list', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        create_uid = filter_conditions.get('create_uid', [])
        domain = []
        if keyword:
            domain.extend(
                ['|', ('version', 'ilike', keyword.strip()),
                 ('name', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend([('department_id', 'in', department_ids)])
        if monthly_period_ids:
            domain.extend([('monthly_period_id', 'in', monthly_period_ids)])
        if state_list:
            domain.extend([('state', 'in', state_list)])
        if yearly_period_id:
            domain.extend(
                [('monthly_period_id.yearly_period_id', '=', yearly_period_id)])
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

        # Prefetch related fields for all records at once
        records.mapped('department_id')
        records.mapped('monthly_period_id')
        records.mapped('old_version_id')
        records.mapped('create_uid')

        data = []
        for record in records:
            record_data = record.get_general_data()
            data.append(record_data)
        return {
            'records': data,
            'total_record': total_record,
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

    def get_request_kpi(self, request_id, obj_month_item_id):
        if not self:
            raise ValidationError('Không tồn tại bản ghi Giao việc chi tiết!')
        if not request_id or not obj_month_item_id:
            raise ValidationError('Thiếu dữ liệu!')
        item = self.env['kpi.assign.target.month.item'].search(
            [('request_id', '=', request_id),
             ('kpi_assign_target_id', '=', self.id),
             ('objective_month_item_id', '=', obj_month_item_id)])
        return {
            'request_id': self._get_request_general_data(item.request_id),
            'objective_month_item_id': {
                'id': item.objective_month_item_id.id,
                'name': item.objective_month_item_id.month_objective_name or '',
                'code': item.objective_month_item_id.month_objective_code or '',
            },
            'kpi_id': item.kpi_id.get_detail(),
            'report_period_id': item.report_period_id.get_detail(),
        }

    def update_request_kpi(self, request_id, obj_month_item_id, data):
        if not self:
            raise ValidationError('Không tồn tại bản ghi Giao việc chi tiết!')
        if not request_id or not obj_month_item_id:
            raise ValidationError('Thiếu dữ liệu!')
        item = self.env['kpi.assign.target.month.item'].search(
            [('request_id', '=', request_id),
             ('kpi_assign_target_id', '=', self.id),
             ('objective_month_item_id', '=', obj_month_item_id)])
        if not item:
            item = self.env['kpi.assign.target.month.item'].create({
                'request_id': request_id,
                'kpi_assign_target_id': self.id,
                'objective_month_item_id': obj_month_item_id,
                'kpi_id': data.get('kpi_id', False),
                'report_period_id': data.get('report_period_id', False),
            })
        else:
            item.write({
                'kpi_id': data.get('kpi_id', False),
                'report_period_id': data.get('report_period_id', False),
            })
        # cập nhật dữ liệu kỳ KH, kỳ báo cáo bảng công việc
        request_vals = {}
        if data.get('kpi_id', False):
            request_vals['kpi_id'] = data.get('kpi_id', False)
        report_period_id = data.get('report_period_id', False)
        if report_period_id:
            report_period = self.env['kpi.masterdata.report.period'].browse(report_period_id)
            if report_period.exists():
                request_vals['report_period_id'] = report_period_id
                request_vals['monthly_period_id'] = report_period.monthly_period_id.id
                request_vals['yearly_period_id'] = report_period.monthly_period_id.yearly_period_id.id
        if len(request_vals) > 0 and item.request_id:
            item.request_id.write(request_vals)
        return item.id

    # Lấy bản ghi Bảng giao chỉ tiêu cá nhân hiệu lực mới nhất
    def get_lastest_kpi_employee(self):
        active_domain = [('state', '=', 'active'),
                         ('department_id', '=', self.department_id.id),
                         ('monthly_period_id', '=', self.monthly_period_id.id)]
        record = self.env['kpi.assign.employee.month.main'].search(
            active_domain,
            order='create_date DESC', limit=1)
        return record

    # cập nhật dữ liệu bảng phân bổ chỉ tiêu cá nhân hiệu lực mới nhất
    def force_update_lastest_kpi_employee(self):
        if not self.exists():
            raise ValidationError('Không tồn tại bản ghi Giao việc chi tiết!')
        lastest_kpi_employee = self.get_lastest_kpi_employee()
        if not lastest_kpi_employee:
            raise ValidationError(
                'Không tồn tại bản ghi Bảng phân bổ chỉ tiêu cá nhân hiệu lực!')
        if self.kpi_employee_id.id != lastest_kpi_employee.id:
            self.kpi_employee_id = lastest_kpi_employee.id
            employee_assign_data = {}
            for employee_assign_item in lastest_kpi_employee.item_ids:
                if employee_assign_item.objective_month_item_id:
                    if employee_assign_item.objective_month_item_id.id not in employee_assign_data:
                        employee_assign_data[
                            employee_assign_item.objective_month_item_id.id] = []
                        if employee_assign_item.assign_amount > 0 and employee_assign_item.employee_id:
                            employee_assign_data[
                                employee_assign_item.objective_month_item_id.id].append(
                                employee_assign_item.employee_id.user_id.id)
                    else:
                        if employee_assign_item.assign_amount > 0 and employee_assign_item.employee_id:
                            employee_assign_data[
                                employee_assign_item.objective_month_item_id.id].append(
                                employee_assign_item.employee_id.user_id.id)
            items_to_delete = []
            for item in self.item_ids:
                if item.objective_month_item_id.id not in employee_assign_data:
                    items_to_delete.append(item.id)
                else:
                    if item.request_id and item.request_id.user_id and item.request_id.user_id.id not in \
                            employee_assign_data[
                                item.objective_month_item_id.id]:
                        items_to_delete.append(item.id)
            if len(items_to_delete) > 0:
                self.env['kpi.assign.target.month.item'].search([('id', 'in', items_to_delete)]).unlink()
        return self.get_detail()
