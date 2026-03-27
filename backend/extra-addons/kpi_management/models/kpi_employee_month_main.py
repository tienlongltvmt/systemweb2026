# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
from odoo.osv import expression


class KPIAssignEmployeeMonthMain(models.Model):
    _name = 'kpi.assign.employee.month.main'
    _rec_name = 'version'
    _description = 'Bảng phân bổ chỉ tiêu cá nhân'
    _order = 'create_date DESC, id DESC'

    kpi_assign_id = fields.Many2one('kpi.assign.month.main',
                                    'Bảng giao chỉ tiêu đơn vị', index=True)
    old_version_id = fields.Many2one('kpi.assign.employee.month.main', 'Phiên bản cũ',
                                     index=True)
    version = fields.Char(string='Version')
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực'))],
                             default='draft', index=True,
                             string=_('Trạng thái'))
    item_ids = fields.One2many('kpi.assign.employee.month.item', 'kpi_employee_id',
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
        published_model_action = super(KPIAssignEmployeeMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'check_create',
            'action_create',
            'action_update',
            'action_delete',
            'action_confirm',
            'check_before_confirm',
            'update_lastest_kpi_assign',
            'get_kpi_list',
            'get_detail',
            'get_list',
            'get_employee_list_data',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIAssignEmployeeMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'check_create': [
                'kpi_management.res_permissions_kpi_employee_setting'],
            'action_update': [
                'kpi_management.res_permissions_kpi_employee_setting'],
            'action_create': [
                'kpi_management.res_permissions_kpi_employee_setting'],
            'action_delete': [
                'kpi_management.res_permissions_kpi_employee_setting'],
            'action_confirm': [
                'kpi_management.res_permissions_kpi_employee_setting'],
            'check_before_confirm': [
                'kpi_management.res_permissions_kpi_employee_setting'],
            'update_lastest_kpi_assign': [
                'kpi_management.res_permissions_kpi_employee_setting'],
            'get_kpi_list': [
                'kpi_management.res_permissions_kpi_employee_user',
                'kpi_management.res_permissions_kpi_employee_setting'],
            'get_employee_list_data': [
                'kpi_management.res_permissions_kpi_employee_user',
                'kpi_management.res_permissions_kpi_employee_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_employee_user',
                'kpi_management.res_permissions_kpi_employee_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_employee_user',
                'kpi_management.res_permissions_kpi_employee_setting'],
        })
        return published_action_permissions

    def check_create(self, department_id=False, monthly_period_id=False):
        """
        Check existence of KPI Employee Assignment record.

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
        # Ưu tiên lấy bản ghi Hiệu lực (active) mới nhất để đảm bảo dữ liệu chính xác
        active_assign_record = self.env['kpi.assign.month.main'].search(
            [('state', '=', 'active'),
             ('department_id', '=', department_id),
             ('monthly_period_id', '=', monthly_period_id)],
            order='create_date DESC', limit=1)

        # Nếu không có bản Hiệu lực, hệ thống mới tìm đến bản Chờ phê duyệt (wait) mới nhất
        if not active_assign_record:
            active_assign_record = self.env['kpi.assign.month.main'].search(
                [('state', '=', 'wait'),
                 ('department_id', '=', department_id),
                 ('monthly_period_id', '=', monthly_period_id)],
                order='create_date DESC', limit=1)
        if not active_assign_record:
            raise ValidationError('Chưa có Bảng giao chỉ tiêu đơn vị ở trạng thái Hiệu lực hoặc Chờ phê duyệt!')
        if not exist_record:
            # Tìm các bản ghi đang soạn thảo hoặc chờ phê duyệt
            inprogress_assign_record = self.env['kpi.assign.month.main'].search(
                [('state', 'in', ['draft', 'wait']),
                 ('department_id', '=', department_id),
                 ('monthly_period_id', '=', monthly_period_id)],
                order='create_date DESC', limit=1)

            # Nếu chỉ có bản wait (không có active) thì không hiển thị popup
            if active_assign_record.state != 'active':
                inprogress_assign_record = self.env['kpi.assign.month.main']
            data = {
                'case': 3,
                'kpi_assign_id': active_assign_record.id or 0,
                'kpi_assign_data': {
                    'id': active_assign_record.id or 0,
                    'name': active_assign_record.name or '',
                    'code': active_assign_record.code or '',
                    'version': active_assign_record.version or '',
                },
                'inprogress_assign_record': {
                    'id': inprogress_assign_record.id or 0,
                    'name': inprogress_assign_record.name or '',
                    'code': inprogress_assign_record.code or '',
                    'version': inprogress_assign_record.version or '',
                    'monthly_period_id': inprogress_assign_record.monthly_period_id.get_detail(),
                    'yearly_period_id': inprogress_assign_record.yearly_period_id.get_detail(),
                },
            }
        else:
            if exist_record.state == 'draft':
                # Kiểm tra xem có cần nâng cấp không
                upgrade_available = exist_record.kpi_assign_id.state == 'inactive'
                data = {
                    'case': 1,
                    'upgrade_available': upgrade_available,
                    'lastest_kpi_assign': {
                        'id': active_assign_record.id,
                        'name': active_assign_record.name or '',
                        'code': active_assign_record.code or '',
                        'version': active_assign_record.version or '',
                        'state': active_assign_record.state or '',
                    },
                    'record_id': exist_record.get_detail()
                }
            else:
                data = {
                    'case': 2,
                    'kpi_assign_id': active_assign_record.id or 0,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    def action_create(self, data, submit=False, upgrade=False):
        monthly_period_id = data.get('monthly_period_id', False)
        department_id = data.get('department_id', False)
        action_case = self.check_create(department_id, monthly_period_id)
        if not upgrade and action_case.get('case', 0) != 3:
            raise ValidationError('Không thể tạo mới Bảng phân bổ chỉ tiêu!')
        if upgrade and action_case.get('case', 0) != 2:
            raise ValidationError('Không thể nâng phiên bản Bảng phân bổ chỉ tiêu!')
        create_val = {
            'code': data.get('code', False),
            'name': data.get('name', False),
            'old_version_id': data.get('old_version_id', False),
            'version': data.get('version', False),
            'monthly_period_id': monthly_period_id,
            'kpi_assign_id': data.get('kpi_assign_id', False),
            'department_id': data.get('department_id', False),
        }
        items_data = []
        items = data.get('items', [])
        for item in items:
            period_ids = item.get('period_ids', [])
            period_vals = []
            for period in period_ids:
                if period.get('report_period_id', False):
                    period_vals.append((0, 0, {'report_period_id': period.get('report_period_id', False), 'assign_amount': period.get('assign_amount', 0), 'is_kpi_assigned': period.get('is_kpi_assigned', False)}))
            item_val = {
                'kpi_id': item.get('kpi_id', False),
                'objective_month_item_id': item.get('objective_month_item_id',
                                                    False),
                'assign_amount': item.get('assign_amount', 0),
                'employee_id': item.get('employee_id', False),
                'is_kpi_assigned': item.get('is_kpi_assigned', False),
                'is_manager_kpi': item.get('is_manager_kpi', False),
                'is_employee_kpi': item.get('is_employee_kpi', False),
                'job_standard': item.get('job_standard', 0),
            }
            if period_vals:
                item_val['period_report_ids'] = period_vals
            items_data.append((0, 0, item_val))
        create_val['item_ids'] = items_data
        record = self.create(create_val)
        if submit:
            record.action_confirm()
        return {
            'record': record.get_detail()
        }

    def action_update(self, data, submit=False):
        """
        Update existing KPI Employee Assignment.
        Args:
            data: Dictionary containing updated assignment data
            submit: Boolean to auto-confirm after update
        Returns:
            dict: Updated record details
        """
        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể chỉnh sửa bản ghi ở trạng thái đang soạn thảo!')
        items_vals = data.get('items', [])

        # Build a map of existing items for faster lookup
        existing_items = {item.id: item for item in self.item_ids}
        item_ids = []
        items_to_create = []
        items_to_update = []
        period_update_vals = []

        for item_val in items_vals:
            item_update_val = {
                'kpi_id': item_val.get('kpi_id', False),
                'objective_month_item_id': item_val.get('objective_month_item_id', False),
                'assign_amount': item_val.get('assign_amount', 0),
                'employee_id': item_val.get('employee_id', False),
                'is_kpi_assigned': item_val.get('is_kpi_assigned', False),
                'is_manager_kpi': item_val.get('is_manager_kpi', False),
                'is_employee_kpi': item_val.get('is_employee_kpi', False),
                'job_standard': item_val.get('job_standard', 0),
            }

            item_id = item_val.get('item_id', False)
            if item_id and item_id in existing_items:
                # Update existing item
                item_ids.append(item_id)
                items_to_update.append((item_id, item_update_val))
                period_ids = item_val.get('period_ids', [])
                for period in period_ids:
                    if period.get('id', False):
                        period_update_vals.append({'id': period.get('id', False), 'assign_amount': period.get('assign_amount', False), 'is_kpi_assigned': period.get('is_kpi_assigned', False)})
            else:
                # Create new item
                period_ids = item_val.get('period_ids', [])
                period_vals = []
                for period in period_ids:
                    if period.get('report_period_id', False):
                        period_vals.append((0, 0, {'report_period_id': period.get('report_period_id', False), 'assign_amount': period.get('assign_amount', period.get('amount', 0)), 'is_kpi_assigned': period.get('is_kpi_assigned', False)}))
                if period_vals:
                    item_update_val['period_report_ids'] = period_vals
                
                item_update_val['kpi_employee_id'] = self.id
                items_to_create.append(item_update_val)

        # Batch update existing items
        for item_id, vals in items_to_update:
            existing_items[item_id].write(vals)

        # Batch create new items
        if items_to_create:
            new_items = self.env['kpi.assign.employee.month.item'].create(items_to_create)
            item_ids.extend(new_items.ids)
        
        for period_update in period_update_vals:
            period = self.env['kpi.assign.employee.month.item.period.report'].browse(period_update.get('id', False)).exists()
            if period:
                period.write({'assign_amount': period_update.get('assign_amount', 0)})
        
        # Delete items not in the updated list (batch operation)
        items_to_delete = self.env['kpi.assign.employee.month.item'].search(
            [('kpi_employee_id', '=', self.id), ('id', 'not in', item_ids)])
        if items_to_delete:
            items_to_delete.unlink()
        if submit:
            self.action_confirm()
        return {
            'record': self.get_detail()
        }

    def update_lastest_kpi_assign(self, lastest_kpi_assign_id):
        """
        Cập nhật kpi_assign_id của bản draft sang bảng giao chỉ tiêu mới nhất.
        Xóa các items không còn tồn tại trong bảng giao đơn vị mới.
        """
        # Cập nhật kpi_assign_id
        self.kpi_assign_id = lastest_kpi_assign_id
        
        # Validate bảng giao mới
        if not self.kpi_assign_id.exists():
            raise ValidationError('Bảng giao chỉ tiêu đơn vị không tồn tại!')
        if self.kpi_assign_id.state != 'active':
            raise ValidationError('Bảng giao chỉ tiêu đơn vị không ở trạng thái hiệu lực!')
        
        # Build map items từ bảng giao mới: (kpi_id, objective_id) -> True
        new_items_keys = set()
        for item in self.kpi_assign_id.item_ids:
            key = (item.kpi_id.id, item.objective_month_item_id.id)
            new_items_keys.add(key)
        
        # Build map items hiện tại: (kpi_id, objective_id) -> item
        current_items_map = {}
        for item in self.item_ids:
            key = (item.kpi_id.id, item.objective_month_item_id.id)
            current_items_map[key] = item
        
        # Xóa items không còn trong bảng giao mới
        items_to_delete = []
        for key, item in current_items_map.items():
            if key not in new_items_keys:
                items_to_delete.append(item)
        
        if items_to_delete:
            for item in items_to_delete:
                item.unlink()
        
        # Lấy danh sách KPI từ bảng giao mới
        kpi_list = self.kpi_assign_id.group_by_assign_items(self.kpi_assign_id.item_ids)
        
        return {
            'record': self.get_detail(),
            'kpi_list': kpi_list
        }

    def check_before_confirm(self):
        """
        Kiểm tra điều kiện trước khi xác nhận.
        Trả về kết quả success hoặc warning_code để FE hiển thị popup.
        """
        if not self:
            raise ValidationError('Không tồn tại bản ghi!')

        if self.state != 'draft':
            raise ValidationError('Chỉ có thể xác nhận bản ghi ở trạng thái đang soạn thảo!')

        # Validation 1: Bảng giao đơn vị đang chờ phê duyệt
        # Yêu cầu: Thông báo lỗi chặn luôn
        if self.kpi_assign_id and self.kpi_assign_id.state == 'wait':
            raise ValidationError(
                'Phiên bản bảng giao chỉ tiêu đơn vị tương ứng đang chờ phê duyệt, '
                'không thể xác nhận phân bổ chỉ tiêu cá nhân')

        # Validation 2: Bảng giao đơn vị bị Huỷ/Từ chối
        # Yêu cầu: Popup hỏi xoá (FE chỉ xử lý CONFIRM_CANCELLED_DELETE cho cả 2 case)
        if self.kpi_assign_id and self.kpi_assign_id.state in ('cancel', 'refuse'):
            assign_state = self.kpi_assign_id.state
            message = (
                'Phiên bản bảng giao chỉ tiêu đơn vị tương ứng đã bị hủy, bạn có muốn xoá bảng phân bổ không?'
                if assign_state == 'cancel'
                else 'Phiên bản bảng giao chỉ tiêu đơn vị tương ứng đã bị từ chối, bạn có muốn xoá bảng phân bổ không?'
            )
            return {
                'success': False,
                'warning_code': 'CONFIRM_CANCELLED_DELETE',
                'assign_state': assign_state,  # để BE biết state thực tế nếu cần
                'message': message,
                'action_required': 'force_delete'
            }

        # Validation 3: Bảng giao đơn vị đã nâng cấp phiên bản (Inactive nhưng có bản Active mới hơn)
        # Yêu cầu: Popup hỏi cập nhật
        if self.kpi_assign_id and self.kpi_assign_id.state == 'inactive':
            # Tìm bản active mới nhất của đơn vị cùng kỳ
            newer_dept_kpi = self.env['kpi.assign.month.main'].search([
                ('department_id', '=', self.department_id.id),
                ('monthly_period_id', '=', self.monthly_period_id.id),
                ('state', '=', 'active'),
                ('id', '!=', self.kpi_assign_id.id),
                ('create_date', '>', self.kpi_assign_id.create_date)
            ], limit=1, order='create_date DESC')

            if newer_dept_kpi:
                return {
                    'success': False,
                    'warning_code': 'CONFIRM_VERSION_UPGRADED',
                    'action_required': 'upgrade_version',
                    'message': 'Bảng giao chỉ tiêu đơn vị đã được cập nhật, bạn có muốn cập nhật dữ liệu sang phiên bản mới không?',
                    'action_required': 'upgrade_version',  # Gợi ý FE gọi hàm update_lastest_kpi_assign
                    'newer_kpi_assign_id': newer_dept_kpi.id,
                    'newer_kpi_assign_data': {
                        'id': newer_dept_kpi.id,
                        'name': newer_dept_kpi.name or '',
                        'code': newer_dept_kpi.code or '',
                        'version': newer_dept_kpi.version or '',
                        'state': newer_dept_kpi.state or '',
                    },
                    'current_kpi_assign_id': self.kpi_assign_id.id,
                }

        # Nếu không vướng validation nào -> Cho phép gọi action_confirm
        return {'success': True, 'can_confirm': True}

    def action_confirm(self):
        """
        Xác nhận bản ghi sau khi đã pass qua check_before_confirm.
        """
        # Gọi lại check một lần nữa để đảm bảo an toàn (backend validation)
        check_result = self.check_before_confirm()
        if not check_result.get('success'):
            raise ValidationError(check_result.get('message', 'Không thỏa mãn điều kiện xác nhận!'))

        now = datetime.now()

        # Logic xác nhận và vô hiệu hóa các bản cũ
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
        """
        Get general data for the record without deep nesting.
        Optimized to check existence before accessing related fields.
        """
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
            'kpi_assign_id': self.kpi_assign_id.id if self.kpi_assign_id else 0,
            'kpi_assign_data': {
                'id': self.kpi_assign_id.id or 0,
                'name': self.kpi_assign_id.name or '',
                'code': self.kpi_assign_id.code or '',
                'version': self.kpi_assign_id.version or '',
            },
        }

        # Only access old_version_id if it exists to avoid unnecessary query
        if self.old_version_id:
            result['old_version_id'] = {
                'id': self.old_version_id.id,
                'version': self.old_version_id.version or '',
                'name': self.old_version_id.name or '',
                'code': self.old_version_id.code or '',
            }
        else:
            result['old_version_id'] = {'id': 0, 'version': '', 'name': '', 'code': ''}

        return result

    def get_detail(self):
        """
        Get detailed information of the record with optimized prefetching.
        """
        data = self.get_general_data()

        # Prefetch related fields to avoid N+1 queries
        self.item_ids.mapped('kpi_id')
        self.item_ids.mapped('objective_month_item_id')
        self.item_ids.mapped('employee_id.job_id')

        kpi_details_data = {}     # cache kpi detail data
        kpi_assign_ratio_data = {}  # cache trọng số ở bảng giao KPI đơn vị
        kpi_assign_amount_data = {}  # cache giá trị ở bảng giao KPI đơn vị

        if self.kpi_assign_id:
            for kpi_assign_item in self.kpi_assign_id.item_ids:
                if kpi_assign_item.kpi_id.id not in kpi_assign_ratio_data:
                    kpi_assign_ratio_data[kpi_assign_item.kpi_id.id] = kpi_assign_item.assign_ratio
                if kpi_assign_item.kpi_id.id not in kpi_assign_amount_data:
                    kpi_assign_amount_data[kpi_assign_item.kpi_id.id] = kpi_assign_item.amount

        items_data = []
        for item in self.item_ids:
            kpi_id = item.kpi_id.id
            if kpi_id not in kpi_details_data:
                kpi_details_data[kpi_id] = item.kpi_id.get_detail()
                # Trọng số lấy từ Bảng giao chỉ tiêu đơn vị
                kpi_details_data[kpi_id]['ratio'] = kpi_assign_ratio_data.get(kpi_id, 0)
                kpi_details_data[kpi_id]['amount'] = kpi_assign_amount_data.get(kpi_id, 0)
            period_ids = []
            employee_period_ids = []
            if item.period_report_ids:
                for period in item.period_report_ids:
                    employee_period_ids.append({
                        'id': period.id,
                        'assign_amount': period.assign_amount,
                        'description': period.description,
                        'is_kpi_assigned': period.is_kpi_assigned
                        })
            if item.kpi_assign_month_item_id.period_report_ids:
                for period in item.kpi_assign_month_item_id.period_report_ids:
                    period_ids.append({
                        'id': period.id,
                        'amount': period.amount,
                        'description': period.description,
                        })
            items_data.append({
                'id': item.id or 0,
                'kpi_id': kpi_details_data[kpi_id],
                'objective_month_item_id': {
                    'id': item.objective_month_item_id.id or 0,
                    'name': item.objective_month_item_id.month_objective_name or '',
                    'code': item.objective_month_item_id.month_objective_code or '',
                    'monthly_period_id': item.objective_month_item_id.kpi_objective_year_month_main_id.monthly_period_id.get_detail(),
                },
                'employee_id': {
                    'id': item.employee_id.id or 0,
                    'name': item.employee_id.name or '',
                    'code': item.employee_id.barcode or '',
                    'is_manager': item.employee_id.id == self.department_id.manager_id.id,
                    'work_email': item.employee_id.work_email or '',
                    'avatar': item.employee_id.user_id.get_avatar_url() or '',
                    'position': {
                        'id': item.employee_id.job_id.id or 0,
                        'name': item.employee_id.job_id.name or '',
                        'code': item.employee_id.job_id.code or '',
                    }
                },
                'assign_amount': item.assign_amount,
                'is_kpi_assigned': item.is_kpi_assigned,
                'is_manager_kpi': item.is_manager_kpi,
                'is_employee_kpi': item.is_employee_kpi,
                'job_standard': item.job_standard,
                'period_ids': period_ids,
                'employee_period_ids': employee_period_ids
            })
        data['items'] = items_data
        return data

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        """
        Get paginated list of records with optimized queries.
        """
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

    def get_kpi_list(self, filter_conditions):
        keyword = filter_conditions.get('keyword', False)
        kpi_assign_id = filter_conditions.get('kpi_assign_id', False)
        if not kpi_assign_id:
            raise ValidationError(
                'Thiếu tham số ID bảng phân bổ đơn vị trong bộ lọc!')
        assign_items_domain = [('kpi_assign_id', '=', kpi_assign_id)]
        if keyword:
            assign_items_domain.extend(
                ['|', ('kpi_id.kpi_name', 'ilike', keyword.strip()),
                 ('objective_month_item_id.month_objective_name', 'ilike',
                  keyword.strip())])
        assign_items = self.env['kpi.assign.month.item'].search(
            assign_items_domain)

        # Prefetch related fields to avoid N+1 queries
        assign_items.mapped('kpi_id')
        assign_items.mapped('objective_month_item_id')
        kpi_details_data = {}  # cache kpi detail data

        data_dict = {}
        data = []
        for item in assign_items:
            kpi_id = item.kpi_id.id
            if kpi_id not in kpi_details_data:
                kpi_details_data[kpi_id] = item.kpi_id.get_detail()
            period_vals = []
            employee_period_vals = []
            for period in item.period_report_ids:
                period_vals.append({'id': period.id, 'description': period.description, 'amount': period.amount})
                employee_period_vals.append({'report_period_id': period.report_period_id.id, 'description': period.description})
            kpi_assign_data = {
                'kpi_id': kpi_details_data[kpi_id],
                'assign_ratio': item.assign_ratio,
                'assign_amount': item.assign_amount,
                'amount': item.amount,
                'period_ids': period_vals,
                'employee_period_ids': employee_period_vals
            }
            if item.objective_month_item_id.id not in data_dict:
                data_dict[item.objective_month_item_id.id] = {
                    'id': item.objective_month_item_id.id or 0,
                    'name': item.objective_month_item_id.month_objective_name or '',
                    'code': item.objective_month_item_id.month_objective_code or '',
                    'kpi_assign_data': [kpi_assign_data]
                }
            else:
                data_dict[item.objective_month_item_id.id][
                    'kpi_assign_data'].append(kpi_assign_data)
        for objective_month_item_id in data_dict:
            data.append({
                'objective_month_item_id': objective_month_item_id,
                'objective_month_item_name': data_dict[objective_month_item_id][
                    'name'],
                'objective_month_item_code': data_dict[objective_month_item_id][
                    'code'],
                'kpi_assign_data': data_dict[objective_month_item_id][
                    'kpi_assign_data'],
            })
        return data

    def get_employee_list_data(self, filter_conditions, sort='name ASC'):
        """
        Get list of employees in a department with manager highlighted.

        Args:
            filter_conditions: Filter dictionary with keyword and department_id
            sort: Sort order (default: 'name ASC')

        Returns:
            dict: List of employees with manager first
        """
        keyword = filter_conditions.get('keyword', False)
        department_id = filter_conditions.get('department_id', False)

        if not department_id:
            raise ValidationError('Department ID is required!')

        # Get department and manager info first
        department = self.env['hr.department'].browse(department_id)
        manager_id = department.manager_id.id if department.manager_id else False

        # Build domain for employee search
        domain = [('department_id', '=', department_id)]
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()),
                           ('work_email', 'ilike', keyword.strip())])

        employee_list = self.env['hr.employee'].search(domain, order=sort)

        # Prefetch job_id for all employees at once to avoid N+1 queries
        employee_list.mapped('job_id')

        employee_list_data = []
        manager_info = {}

        for employee in employee_list:
            employee_info = {
                'id': employee.id,
                'name': employee.name or '',
                'code': employee.barcode or '',
                'work_email': employee.work_email or '',
                'is_manager': employee.id == manager_id,
                'position': {
                    'id': employee.job_id.id or 0,
                    'name': employee.job_id.name or '',
                    'code': employee.job_id.code or '',
                },
            }

            # Separate manager from regular employees
            if employee.id == manager_id:
                manager_info = employee_info
            else:
                employee_list_data.append(employee_info)

        result_list = [manager_info] if manager_info else []
        result_list.extend(employee_list_data)

        return {
            'records': result_list,
        }

    def action_delete(self, record_id, force=False):
        """
            Delete a draft record.
            Uses browse() instead of search() for better performance.
        """
        if not record_id:
            raise ValidationError('Thiếu dữ liệu!')

        record = self.browse(record_id)
        if not record.exists():
            raise ValidationError('Không tồn tại bản ghi!')

        if not force and record.state != 'draft':
            raise ValidationError('Chỉ có thể xóa bản ghi đang soạn thảo!')

        record.unlink()
        return record_id
