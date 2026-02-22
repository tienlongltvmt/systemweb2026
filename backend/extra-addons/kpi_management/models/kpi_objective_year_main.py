# -*- coding:utf-8 -*-
from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import xlsxwriter
from io import BytesIO
import base64
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
import pytz


class KpiObjectiveYearMain(models.Model):
    _name = 'kpi.objective.year.main'
    _rec_name = 'version'
    _description = 'Mục tiêu'
    _inherit = ['mail.thread']

    department_id = fields.Many2one('hr.department', 'Đơn vị', tracking=True, index=True,
                                    required=True)
    old_version_id = fields.Many2one('kpi.objective.year.main', 'Phiên bản cũ')
    version = fields.Char(string='Version', required=True)
    code = fields.Char(string='Mã', required=True)
    year = fields.Integer(string='Year')
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('wait', _('Chờ phê duyệt')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực')),
                                        ('refuse', _('Từ chối')),
                                        ('cancel', _('Hủy'))],
                             default='draft', index=True,
                             compute='_compute_state',
                             store=True,
                             string=_('Trạng thái'))
    request_ids = fields.One2many('request.request',
                                  'kpi_objective_year_main_id',
                                  string="Tờ trình")
    item_ids = fields.One2many('kpi.objective.year.item',
                               'kpi_objective_year_main_id',
                               string="Mục tiêu năm")
    extra_ids = fields.One2many('kpi.objective.year.extra',
                               'kpi_objective_year_main_id',
                               string="Thông tin thêm")
    objective_month_ids = fields.One2many('kpi.objective.year.month.main',
                                          'kpi_objective_year_main_id',
                                          string="Mục tiêu tháng")
    name = fields.Char(string="Tên", required=True)
    service_ids = fields.Many2many('generic.service', string='Nhóm chức năng')
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm', required=True, index=True)
    edit_type = fields.Selection(selection=[('year', _('Kỳ năm')),
                                            ('month', _('Kỳ kế hoạch'))],
                                 default='year',
                                 string='Loại chỉnh sửa')
    inactive = fields.Boolean(string='Hết hiệu lực', default=False) # dành cho case đã đc duyệt nhưng sau đó có version mới nên cần bỏ hiệu lực version cũ

    @api.depends('request_ids', 'request_ids.status',
                 'request_ids.flag_closed_change_status', 'inactive')
    def _compute_state(self):
        for rec in self:
            state = 'draft'
            if rec.inactive:
                state = 'inactive'
            else:
                if rec.request_ids:
                    if rec.request_ids[0].status in ['started', 'doing']:
                        state = 'wait'
                    elif rec.request_ids[0].status == 'flag_reject':
                        state = 'refuse'
                    elif rec.request_ids[0].status == 'flag_cancel':
                        state = 'cancel'
                    elif rec.request_ids[0].status == 'closed':
                        if rec.request_ids[0].flag_closed_change_status == 'refuse_request_request':
                            state = 'refuse'
                        elif rec.request_ids[0].flag_closed_change_status == 'save_request_request':
                            state = 'wait'
                        elif rec.request_ids[0].flag_closed_change_status == 'refuse_after_approved_request_request':
                            state = 'cancel'
                        else:
                            state = 'active'
            rec.sudo().state = state

    def _get_published_model_action(self):
        published_model_action = super(KpiObjectiveYearMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_request_types_for_objective',
            'get_objective_year_by_request_type',
            'create_update_objective_year_item',
            'create_objective',
            'create_new_version',
            'check_create',
            'create_request',
            'update_objective',
            'get_objective_year_item_list',
            'get_list',
            'apply_objective_year_for_month',
            'get_objective_month_by_objective_year',
            'create_update_objective_month_item',
            'delete_objective',
            'get_detail',
            'clone_objective',
            'export_objective',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KpiObjectiveYearMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_request_types_for_objective': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
            'get_objective_year_by_request_type': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
            'create_update_objective_year_item': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'create_objective': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'create_new_version': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'update_objective': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'check_create': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'create_request': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'get_objective_year_item_list': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
            'apply_objective_year_for_month': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'get_objective_month_by_objective_year': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
            'create_update_objective_month_item': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'delete_objective': [
                'kpi_management.res_permissions_kpi_objective_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
            'export_objective': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
            'clone_objective': [
                'kpi_management.res_permissions_kpi_objective_user',
                'kpi_management.res_permissions_kpi_objective_setting'],
        })
        return published_action_permissions

    def check_create(self, department_id=False, yearly_period_id=False):
        """
            API check tồn tại bản ghi Mục tiêu chưa:
            case 1: Tồn tại bản ghi ở trang thái ĐANG SOẠN THẢO
            case 2: Tồn tại bản ghi ở trang thái CHỜ DUYỆT hoặc ĐÃ DUYỆT
            case 3: Chưa tồn tại bản ghi nào
        """
        if not department_id or not yearly_period_id:
            raise ValidationError('Thiếu dữ liệu đơn vị hoặc kỳ năm!')
        yearly_period = self.env['kpi.masterdata.yearly.period'].browse(
            yearly_period_id)
        local_date = self.get_local_date()
        if not yearly_period.exists():
            raise ValidationError('Không tồn tại bản ghi kỳ năm!')
        # Nếu Quá hạn chỉnh sửa của kỳ kế hoạch cuối cùng, hiển thị thông báo lỗi
        last_monthly_period = self.env['kpi.masterdata.monthly.period'].search([
            ('yearly_period_id', '=', yearly_period_id)], limit=1, order='sequence DESC')
        if last_monthly_period and last_monthly_period.modify_deadline and local_date > last_monthly_period.modify_deadline:
            raise ValidationError('Đã quá hạn chỉnh sửa mục tiêu kỳ kế hoạch cuối cùng!')
        exist_record = self.search([('department_id', '=', department_id),
                                    ('yearly_period_id', '=',
                                     yearly_period_id)], limit=1, order='create_date DESC')
        if not exist_record:
            # Nếu đã Quá hạn chỉnh sửa của kỳ năm => hiển thị thông báo lỗi
            if yearly_period.modify_deadline and local_date > yearly_period.modify_deadline:
                raise ValidationError('Đã quá hạn chỉnh sửa mục tiêu kỳ năm!')
            data = {'case': 3}
        else:
            if exist_record.state == 'draft':
                data = {'case': 1, 'record_id': exist_record.get_detail()}
            else:
                data = {
                    'case': 2,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    # danh sách CNNV
    def get_request_types_for_objective(self, filter_conditions,
                                        objective_id=False,
                                        order='code asc',):
        domain = [('active', '=', True), ('parent_id', '=', False)] # chỉ lấy level 1
        keyword = filter_conditions.get('keyword', False)
        service_ids = filter_conditions.get('service_ids', [])
        if keyword:
            domain.extend([
                '|', '|',
                ('name', 'ilike', keyword.strip()),
                ('code', 'ilike', keyword.strip()),
                ('service_ids.name', 'ilike', keyword.strip())
            ])
        if service_ids:
            domain.extend([('service_ids', 'in', service_ids)])
        else:
            service_ids = self.env['generic.service'].search([], order='name asc').ids
        request_types = self.env['request.type'].search(domain, order=order)
        objective_count_data = self.get_count_objective_year_group_by_request_type(
            objective_id)
        data = []
        for service_id in service_ids:
            service_data = {'id': service_id, 'type_data': []}
            for request_type in request_types:
                if 'name' not in service_data:
                    service_record = request_type.service_ids.filtered(lambda s: s.id == service_id)
                    if service_record:
                        service_data['name'] = service_record.name
                        service_data['code'] = service_record.code
                if service_id in request_type.service_ids.ids:
                    objective_count = 0
                    for count_data in objective_count_data:
                        if count_data.get('service_id', False) == service_id and count_data.get('type_id', False) == request_type.id:
                            objective_count = count_data.get('objective_count', 0)
                    service_data['type_data'].append({
                        'id': request_type.id,
                        'code': request_type.code or '',
                        'name': request_type.name or '',
                        'objective_count': objective_count,
                    })
            data.append(service_data)
        return data

    # lấy dữ liệu mục tiêu năm theo chức năng nhiệm vụ
    def get_objective_year_by_request_type(self, type_id, objective_id,
                                           sort='create_date desc'):
        if not type_id or not objective_id:
            raise ValidationError(
                'Thiếu dữ liệu ID chức năng nhiệm vụ hoặc mục tiêu!')
        objective_year_items = self.env[
            'kpi.objective.year.item'].search([('type_id', '=', type_id),
                                               ('kpi_objective_year_main_id',
                                                '=',
                                                objective_id)], order=sort)
        data = []

        for item in objective_year_items:
            data.append({
                "id": item.id,
                "year_objective_code": item.year_objective_code or '',
                "year_objective_name": item.year_objective_name or '',
                "applied_for_months": item.applied_for_months,
            })
        return {
            'records': data,
        }

    # lấy số lượng mục tiêu năm theo chức năng nhiệm vụ
    def get_count_objective_year_group_by_request_type(self, objective_id):
        if objective_id:
            query = f"""
                SELECT type_id, service_id, COUNT(id) AS objective_count
                FROM kpi_objective_year_item
                WHERE kpi_objective_year_main_id = {objective_id}
                GROUP BY service_id, type_id;
            """
            self._cr.execute(query)
            objective_count_data = self._cr.dictfetchall()
            return objective_count_data
        else:
            return []

    # Tạo/ cập nhật Mục tiêu năm
    def create_update_objective_year_item(self, objective_year_id, data):
        if objective_year_id:
            objective_year_item = self.env[
                'kpi.objective.year.item'].search(
                [('id', '=', objective_year_id)])
            if not objective_year_item:
                raise ValidationError('Bản ghi không tồn tại!')
            if not objective_year_item.check_editable():
                raise ValidationError('Không thể chỉnh sửa bản ghi này!')
            objective_year_name = data.get('year_objective_name', False)
            if not objective_year_name:
                raise ValidationError('Thiếu dữ liệu tên!')
            objective_year_item.write(
                {'year_objective_name': objective_year_name})
        else:
            self._validate_kpi_objective_year_item_record(data)
            objective_year_main = self.search(
                [('id', '=', data['kpi_objective_year_main_id'])], limit=1)
            if not objective_year_main:
                raise ValidationError('Không tồn tại bản ghi mục tiêu!')
            if not objective_year_main.check_editable():
                raise ValidationError('Không thể chỉnh sửa mục tiêu này!')
            objective_year_item = self.env['kpi.objective.year.item'].create(
                data)
        return {
            'record': {
                'id': objective_year_item.id or 0,
                'year_objective_code': objective_year_item.year_objective_code or '',
                'year_objective_name': objective_year_item.year_objective_name or '',
            }
        }

    def get_local_date(self):
        user_tz = self.env.user.tz or 'UTC'
        tz = pytz.timezone(user_tz)
        now_utc = datetime.utcnow()
        local_date = pytz.utc.localize(now_utc).astimezone(tz).date()
        return local_date

    # Tạo mục tiêu
    def create_objective(self, data, submit=False, upgrade=False):
        yearly_period_id = data.get('yearly_period_id', False)
        department_id = data.get('department_id', False)
        action_case = self.check_create(department_id, yearly_period_id)
        if action_case.get('case', 0) != 3 and not upgrade:
            raise ValidationError('Không thể tạo Mục tiêu!')
        local_date = self.get_local_date()
        service_ids = data.get('service_ids', [])
        objective_vals = {
            'code': data.get('code', False),
            'name': data.get('name', False),
            'old_version_id': data.get('old_version_id', False),
            'version': data.get('version', False),
            'service_ids': [(6, 0, service_ids)],
            'edit_type': data.get('edit_type', 'year'),
            'yearly_period_id': yearly_period_id,
            'department_id': department_id,
        }
        extra_info = data.get('extra_info', [])
        if extra_info is not None and len(extra_info) > 0:
            extra_info_vals = []
            for info in extra_info:
                extra_info_vals.append((0, 0, {
                    'type_id': info.get('type_id', False),
                    'expect_result': info.get('expect_result', False),
                    'ratio': info.get('ratio', 0),
                }))
            objective_vals['extra_ids'] = extra_info_vals
        yearly_period = self.env['kpi.masterdata.yearly.period'].browse(yearly_period_id)
        if not yearly_period:
            raise ValidationError(f'Không tìm thấy Kỳ năm với ID {yearly_period_id}')
        else:
            if yearly_period.modify_deadline and local_date > yearly_period.modify_deadline and not upgrade:
                raise ValidationError(f'Không thể tạo Mục tiêu đã qua hạn chỉnh sửa Kỳ năm!')
        objective = self.create(objective_vals)
        obj_month_main_data = objective._create_obj_month_main()
        objective_years = data.get('objective_years', [])
        item_vals = []
        for objective_year in objective_years:
            item_val = {
                'type_id': objective_year.get('type_id', False),
                'service_id': objective_year.get('service_id', False),
                'year_objective_code': objective_year.get('code', False),
                'year_objective_name': objective_year.get('name', False),
                'expect_result': objective_year.get('expect_result', False),
                'ratio': objective_year.get('ratio', 0),
                'applied_for_months': objective_year.get('applied_for_months', False),
                'objective_month_item_ids': []
            }
            for objective_month_main in objective_year.get('detail_data', []):
                monthly_period_id = objective_month_main.get(
                    'monthly_period_id', False)
                monthly_period = self.env['kpi.masterdata.monthly.period'].browse(monthly_period_id)
                if not monthly_period:
                    raise ValidationError(f'Không tìm thấy Kỳ kế hoạch với ID {monthly_period_id}')
                else:
                    if monthly_period.modify_deadline and local_date > monthly_period.modify_deadline and not upgrade:
                        continue
                for objective_month_item in objective_month_main.get(
                        'detail_data', []):
                    obj_month_item_val = {
                        'kpi_objective_year_month_main_id': obj_month_main_data.get(
                            monthly_period_id, False),
                        'month_objective_code': objective_month_item.get('code',
                                                                         False),
                        'month_objective_name': objective_month_item.get('name',
                                                                         False),
                    }
                    item_val['objective_month_item_ids'].append(
                        (0, 0, obj_month_item_val))
            item_vals.append((0, 0, item_val))
        if len(item_vals) > 0:
            objective.item_ids = item_vals
        if submit:
            objective.create_request()
        return {
            'record': objective.get_detail()
        }

    def create_new_version(self, edit_type, code, name, version):
        action_case = self.check_create(self.department_id.id, self.yearly_period_id.id)
        if action_case.get('case', 0) != 2:
            raise ValidationError('Không thể nâng cấp phiên bản Mục tiêu!')
        new_version_val = {
            'code': code,
            'name': name,
            'version': version,
            'service_ids': self.service_ids.ids,
            'old_version_id': self.id,
            'edit_type': edit_type,
            'yearly_period_id': self.yearly_period_id.id,
            'department_id': self.department_id.id,
            'objective_years': []
        }
        if self.extra_ids:
            extra_info_vals = []
            for info in self.extra_ids:
                extra_info_vals.append({
                    'type_id': info.type_id.id,
                    'expect_result': info.expect_result,
                    'ratio': info.ratio,
                })
            new_version_val['extra_info'] = extra_info_vals
        for item in self.item_ids:
            item_val = {
                "name": item.year_objective_name,
                "code": item.year_objective_code,
                "expect_result": item.expect_result,
                "ratio": item.ratio,
                "type_id": item.type_id.id,
                "service_id": item.service_id.id,
                "applied_for_months": item.applied_for_months,
                'detail_data': []
            }
            month_items_dict = self.group_by_month_item_by_period(item.objective_month_item_ids)
            for monthly_period_id in month_items_dict:
                item_val['detail_data'].append({
                    'monthly_period_id': monthly_period_id,
                    'detail_data': month_items_dict[monthly_period_id]
                })
            new_version_val['objective_years'].append(item_val)
        new_version_data = self.create_objective(new_version_val, False, True)
        return new_version_data

    def group_by_month_item_by_period(self, month_item_ids):
        data = {}
        for month_item in month_item_ids:
            month_item_data = {
                "name": month_item.month_objective_name,
                "code": month_item.month_objective_code
            }
            if month_item.kpi_objective_year_month_main_id.monthly_period_id.id not in data:
                data[month_item.kpi_objective_year_month_main_id.monthly_period_id.id] = [month_item_data]
            else:
                data[month_item.kpi_objective_year_month_main_id.monthly_period_id.id].append(month_item_data)
        return data

    def update_objective(self, data, submit=False):
        local_date = self.get_local_date()
        if self.yearly_period_id and self.yearly_period_id.modify_deadline and local_date > self.yearly_period_id.modify_deadline:
            raise ValidationError(f'Không thể chỉnh sửa Mục tiêu đã qua hạn chỉnh sửa Kỳ năm!')
        # data: dữ liệu của Mục tiêu sau khi cập nhật
        objective_year_item_ids = []  # danh sách mục tiêu kỳ năm còn tồn tại sau cập nhập
        objective_month_item_ids = []  # danh sách mục tiêu kỳ kế hoạch còn tồn tại sau cập nhập
        objective_year_item_need_to_delete = []  # các bản ghi kỳ năm cần xóa
        objective_month_item_need_to_delete = []  # các bản ghi kỳ kế hoạch cần xóa
        objective_year_item_env = self.env['kpi.objective.year.item']
        objective_month_item_env = self.env['kpi.objective.year.month.item']
        if self.state != 'draft':
            raise ValidationError('Chỉ có thể chỉnh sửa Mục tiêu đang soạn thảo!')
        if 'service_ids' in data:
            service_ids = data.get('service_ids', [])
            self.service_ids = [(6, 0, service_ids)]
        objective_year_item = data.get('objective_year_item', [])
        # Xử lý xóa Mục tiêu năm/ Mục tiêu cụ thể trong kỳ
        for obj_year_item in objective_year_item:
            obj_year_item_id = obj_year_item.get('id', False)
            if obj_year_item_id:
                objective_year_item_ids.append(obj_year_item_id)
                obj_month_items = obj_year_item.get('month_items', [])
                for obj_month_item in obj_month_items:
                    obj_month_item_id = obj_month_item.get('id', False)
                    if obj_month_item_id:
                        objective_month_item_ids.append(obj_month_item_id)
        # xóa các record thừa
        for item in self.item_ids:
            if item.id not in objective_year_item_ids:
                objective_year_item_need_to_delete.append(item.id)
            for m_item in item.objective_month_item_ids:
                modify_deadline = m_item.kpi_objective_year_month_main_id.monthly_period_id.modify_deadline
                if modify_deadline and modify_deadline < local_date:
                    continue
                if m_item.id not in objective_month_item_ids:
                    objective_month_item_need_to_delete.append(m_item.id)
        objective_year_item_env.search([('id', 'in', objective_year_item_need_to_delete)]).unlink()
        objective_month_item_env.search([('id', 'in', objective_month_item_need_to_delete)]).unlink()
        if len(objective_year_item) == 0:
            self.item_ids.unlink() # Xóa toàn bộ mục tiêu năm
        else:
            for objective_year in objective_year_item:
                objective_year_id = objective_year.get('id', False)
                month_items = objective_year.get('month_items', [])
                # id = false thì là tạo mới, khác false thì cập nhật
                if not objective_year_id:
                    objective_year_val = {
                        'kpi_objective_year_main_id': self.id,
                        'type_id': objective_year.get('type_id', False),
                        'applied_for_months': objective_year.get('applied_for_months', False),
                        'year_objective_code': objective_year.get('code', False),
                        'year_objective_name': objective_year.get('name', False),
                        'expect_result': objective_year.get('expect_result', False),
                        'ratio': objective_year.get('ratio', 0),
                    }
                    new_objective_year = objective_year_item_env.create(objective_year_val)
                    for month_item in month_items:
                        month_main_id = self.get_obj_month_main_id_by_period_id(month_item.get('monthly_period_id', False))
                        month_main_editable = self.check_editable_month_main(month_main_id)
                        if not month_main_editable:
                            continue
                        self.create_objective_month_item(new_objective_year.id, month_main_id.id, month_item.get('code', False), month_item.get('name', False))
                else:
                    for item in self.item_ids:
                        if item.id == objective_year_id:
                            if item.ratio != objective_year.get('ratio', item.ratio) or item.expect_result != objective_year.get('expect_result', item.expect_result) or item.year_objective_name != objective_year.get('name', item.year_objective_name) or item.applied_for_months != objective_year.get('applied_for_months', item.applied_for_months):
                                item.write({
                                    'applied_for_months': objective_year.get('applied_for_months', item.applied_for_months),
                                    'year_objective_name': objective_year.get('name', item.year_objective_name),
                                    'expect_result': objective_year.get('expect_result', item.expect_result),
                                    'ratio': objective_year.get('ratio', item.ratio),
                                })
                            for month_item in month_items:
                                if not month_item.get('id', False):
                                    month_main_id = self.get_obj_month_main_id_by_period_id(month_item.get('monthly_period_id', False))
                                    month_main_editable = self.check_editable_month_main(month_main_id)
                                    if not month_main_editable:
                                        continue
                                    self.create_objective_month_item(item.id, month_main_id.id, month_item.get('code', False), month_item.get('name', False))
                                else:
                                    for m_item_rec in item.objective_month_item_ids:
                                        modify_deadline = m_item_rec.kpi_objective_year_month_main_id.monthly_period_id.modify_deadline
                                        if modify_deadline and modify_deadline < local_date:
                                            continue
                                        if m_item_rec.id == month_item.get('id', False):
                                            if m_item_rec.month_objective_name != month_item.get('name', False):
                                                m_item_rec.month_objective_name = month_item.get('name', False)
                                            break
                            break
        updated_extra_info = data.get('updated_extra_info', [])
        if updated_extra_info is not None and len(updated_extra_info) > 0:
            extra_items_to_create = []
            existing_extra_items = {extra.type_id.id: extra for extra in self.extra_ids}
            for updated_info in updated_extra_info:
                type_id = updated_info.get('type_id', False)
                if type_id and type_id is not None:
                    update_extra_item_val = {
                        'expect_result': updated_info.get('expect_result', False),
                        'ratio': updated_info.get('ratio', 0),
                    }
                    if type_id not in existing_extra_items:
                        update_extra_item_val['type_id'] = type_id
                        update_extra_item_val['kpi_objective_year_main_id'] = self.id
                        extra_items_to_create.append(update_extra_item_val)
                    else:
                        existing_extra_items[type_id].write(update_extra_item_val)
            if len(extra_items_to_create) > 0:
                self.env['kpi.objective.year.extra'].create(extra_items_to_create)
        if submit:
            self.create_request()
        return self.get_detail()

    def get_obj_month_main_id_by_period_id(self, period_id):
        obj_month_main_id = False
        if period_id:
            for obj_month_main in self.objective_month_ids:
                if obj_month_main.monthly_period_id.id == period_id:
                    obj_month_main_id = obj_month_main
                    break
        return obj_month_main_id

    def check_editable_month_main(self, obj_month_main):
        if not obj_month_main:
            return False
        else:
            local_date = self.get_local_date()
            if obj_month_main and obj_month_main.monthly_period_id and obj_month_main.monthly_period_id.modify_deadline and local_date > obj_month_main.monthly_period_id.modify_deadline:
                return False
            else:
                return True

    def create_objective_month_item(self, year_item_id, month_main_id, code, name):
        record = self.env['kpi.objective.year.month.item'].create({
            'kpi_objective_year_item_id': year_item_id,
            'kpi_objective_year_month_main_id': month_main_id,
            'month_objective_code': code,
            'month_objective_name': name,
        })
        return record.id

    def _create_obj_month_main(self):
        """
            Tạo bản ghi các cột kỳ kế hoạch /kỳ tháng (kpi.objective.year.month.main)
        """
        data = {}
        if self.yearly_period_id and self.yearly_period_id.monthly_period_ids:
            obj_month_main_vals = []
            for period in self.yearly_period_id.monthly_period_ids:
                obj_month_main_vals.append({
                    'kpi_objective_year_main_id': self.id,
                    'monthly_period_id': period.id
                })
            if len(obj_month_main_vals) > 0:
                obj_month_main_records = self.env[
                    'kpi.objective.year.month.main'].create(obj_month_main_vals)
                for record in obj_month_main_records:
                    # key: ID Kỳ kế hoạch, value: ID cột kỳ kế hoạch /kỳ tháng của Mục tiêu
                    data[record.monthly_period_id.id] = record.id
        return data

    # Áp dụng mục tiêu năm cho mục tiêu tháng
    def apply_objective_year_for_month(self, objective_year_id, months):
        if not objective_year_id or not months:
            raise ValidationError('Dữ liệu không hợp lệ!')
        valid_months = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11',
                        '12']
        objective_year_item = self.env['kpi.objective.year.item'].search(
            [('id', '=', objective_year_id)])
        if not objective_year_item:
            raise ValidationError('Không tìm thấy bản ghi mục tiêu năm!')
        if objective_year_item.applied_for_months:
            raise ValidationError('Đã áp dụng mục tiêu năm cho các tháng!')
        objective_year_main = objective_year_item.kpi_objective_year_main_id
        if not objective_year_main:
            raise ValidationError('Không tìm thấy bản ghi mục tiêu!')
        if not objective_year_item.kpi_objective_year_main_id.check_editable():
            raise ValidationError('Không thể chỉnh sửa mục tiêu này!')
        objective_month_item_vals = []
        for month in months:
            if month not in valid_months:
                raise ValidationError('Dữ liệu tháng không hợp lệ!')
            else:
                self._validate_record_by_time(objective_year_main.year, month)
                # tìm xem đã có mục tiêu tháng chưa, nếu chưa thì tạo mới
                objective_month_main = self._get_objective_month_main_by_month(
                    objective_year_main, month)
                current_objective_month_detail_sequence = 0
                if objective_month_main.item_ids:
                    last_objective_month_detail_record = \
                        objective_month_main.item_ids.sorted(key=lambda r: r.id,
                                                             reverse=True)[0]
                    current_objective_month_detail_sequence = int(
                        last_objective_month_detail_record.month_objective_code.split(
                            '.')[-1])
                # tạo mục tiêu cụ thể cho tháng
                objective_month_item_vals.append({
                    'month_objective_code': self._generate_objective_month_item_code(
                        objective_year_main.year, month,
                        current_objective_month_detail_sequence + 1),
                    'month_objective_name': objective_year_item.year_objective_name,
                    'month': month,
                    'kpi_objective_year_month_main_id': objective_month_main.id,
                    'kpi_objective_year_item_id': objective_year_item.id,
                })
        if len(objective_month_item_vals):
            self.env['kpi.objective.year.month.item'].create(
                objective_month_item_vals)
            objective_year_item.write({'applied_for_months': True})
        return {
            'record': {
                'id': objective_year_item.id or 0,
                'year_objective_code': objective_year_item.year_objective_code or '',
                'year_objective_name': objective_year_item.year_objective_name or '',
            }
        }

    # danh sách mục tiêu tháng của mục tiêu năm
    def get_objective_month_by_objective_year(self, objective_year_id):
        if not objective_year_id:
            raise ValidationError('Thiếu dữ liệu ID mục tiêu năm!')
        objective_year_item = self.env['kpi.objective.year.item'].search(
            [('id', '=', objective_year_id)])
        data = {}
        if not objective_year_item:
            raise ValidationError('Không tồn tại mục tiêu năm với ID này!')
        else:
            for rec in objective_year_item.objective_month_item_ids:
                month_item = {
                    'id': rec.id,
                    'month_objective_code': rec.month_objective_code,
                    'month_objective_name': rec.month_objective_name,
                }
                if rec.month not in data:
                    data[rec.month] = [month_item]
                else:
                    data[rec.month].append(month_item)
        return {
            'objective_months': data,
        }

    # Tìm mục tiêu tháng trong mục tiêu
    def _get_objective_month_main_by_month(self, objective_year_main, month):
        objective_month_main = objective_year_main.objective_month_ids.filtered(
            lambda o: o.month == month)
        if not objective_month_main:
            objective_month_main = self.env[
                'kpi.objective.year.month.main'].create({
                'kpi_objective_year_main_id': objective_year_main.id,
                'month': month,
            })
        else:
            objective_month_main = objective_month_main[0]
        return objective_month_main

    # Tạo/ cập nhật Mục tiêu tháng
    def create_update_objective_month_item(self, item_id, data):
        objective_month_item = self.env['kpi.objective.year.month.item']
        if item_id:
            item_name = data.get('month_objective_name', False)
            if item_name in [False, None]:
                raise ValidationError('Dữ liệu ko hợp lệ!')
            objective_month_item = objective_month_item.search(
                [('id', '=', item_id)])
            if not objective_month_item:
                raise ValidationError('Bản ghi không tồn tại!')
            objective_year_main = objective_month_item.kpi_objective_year_item_id.kpi_objective_year_main_id
            if not objective_year_main.check_editable():
                raise ValidationError('Không thể chỉnh sửa bản ghi này!')
            self._validate_record_by_time(objective_year_main.year,
                                          objective_month_item.month)
            objective_month_item.write({'month_objective_name': item_name})
            return objective_month_item.id
        else:
            objective_year_id = data.get('objective_year_id', 0)
            month = data.get('month', 0)
            names_to_create_objective = data.get('name_list', [])
            if not names_to_create_objective or not month or not objective_year_id:
                raise ValidationError('Dữ liệu không hợp lệ!')
            objective_year_item = self.env['kpi.objective.year.item'].search(
                [('id', '=', objective_year_id)])
            if not objective_year_item:
                raise ValidationError('Mục tiêu năm không tồn tại!')
            objective_year_main = objective_year_item.kpi_objective_year_main_id
            if not objective_year_main.check_editable():
                raise ValidationError('Không thể chỉnh sửa bản ghi này!')
            self._validate_record_by_time(objective_year_main.year, month)
            # tìm mục tiêu tháng tương ứng với tháng truyền lên, nếu chưa có thì tạo
            objective_month_main = self._get_objective_month_main_by_month(
                objective_year_main, month)
            item_vals = []
            last_index = 0
            if objective_month_main.item_ids:
                last_month_item_record = \
                    objective_month_main.item_ids.sorted(key=lambda r: r.id,
                                                         reverse=True)[0]
                last_index = int(
                    last_month_item_record.month_objective_code.split(
                        '.')[-1])
            current_item_index = last_index + 1
            for name in names_to_create_objective:
                item_vals.append({
                    'month_objective_name': name,
                    'month_objective_code': self._generate_objective_month_item_code(
                        objective_year_main.year, month, current_item_index),
                    'month': str(month),
                    'kpi_objective_year_item_id': objective_year_item.id,
                    'kpi_objective_year_month_main_id': objective_month_main.id,
                })
                current_item_index += 1
            item_records = objective_month_item.create(item_vals)
            return item_records.ids

    # Xóa Mục tiêu
    def delete_objective(self, ids, model_env):
        if model_env not in ['kpi.objective.year.main',
                             'kpi.objective.year.item',
                             'kpi.objective.year.month.item']:
            raise ValidationError('Dữ liệu model không hợp lệ!')
        records = self.env[model_env].search([('id', 'in', ids)])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')
        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại bản ghi có id ' + str(
                    [item for item in ids if
                     item not in records.ids]) + '!')
        for record in records:
            if not record.check_can_delete():
                raise ValidationError('Không thể xóa bản ghi!')
            else:
                record.unlink()
        return ids

    # Chi tiết mục tiêu
    def get_detail(self):
        objective_data = self.get_objective_data()
        objective_year_item = []
        for item in self.item_ids:
            item_vals = {
                'id': item.id,
                'type_id': {
                    'id': item.type_id.id or 0,
                    'name': item.type_id.name or '',
                    'code': item.type_id.code or '',
                },
                'service_id': {
                    'id': item.service_id.id or 0,
                    'name': item.service_id.name or '',
                    'code': item.service_id.code or '',
                },
                'code': item.year_objective_code or '',
                'name': item.year_objective_name or '',
                'expect_result': item.expect_result or '',
                'ratio': item.ratio,
                'applied_for_months': item.applied_for_months,
                'month_items': []
            }
            for month_item in item.objective_month_item_ids:
                month_item_vals = {
                    'id': month_item.id or 0,
                    'code': month_item.month_objective_code or '',
                    'name': month_item.month_objective_name or '',
                    'monthly_period_id': month_item.kpi_objective_year_month_main_id.monthly_period_id.get_detail(),
                }
                item_vals['month_items'].append(month_item_vals)
            objective_year_item.append(item_vals)
        objective_data['objective_year_item'] = objective_year_item
        return objective_data

    # Clone/copy/duplicate Mục tiêu
    def clone_objective(self, year=None, department_id=None):
        detail_data = self.get_detail()
        record_year = self.year
        record_department_id = detail_data['department_id']['id']
        if year is not None and department_id is not None:
            record_year = year
            record_department_id = department_id
        # tạo mục tiêu
        objective_year_main_vals = {
            'department_id': record_department_id,
            'old_version_id': self.id,
            'year': record_year,
            'version': self._generate_objective_code(record_department_id,
                                                     record_year)
        }
        objective_year_main = self.create(objective_year_main_vals)
        # tạo mục tiêu tháng
        objective_month_mains_dict = {}  # key là tháng, value là ID
        if len(detail_data.get('months', [])) > 0:
            objective_month_main_vals = [
                {'kpi_objective_year_main_id': objective_year_main.id,
                 'month': month} for month in detail_data['months']]
            objective_month_mains = self.env[
                'kpi.objective.year.month.main'].create(
                objective_month_main_vals)
            for month_main in objective_month_mains:
                objective_month_mains_dict[month_main.month] = month_main.id
        # tạo mục tiêu năm và mục tiêu cụ thể trong tháng
        objective_year_item = []
        for year_item_data in detail_data['objective_year_item']:
            year_item_vals = {
                'kpi_objective_year_main_id': objective_year_main.id,
                'type_id': year_item_data['type_id'],
                'year_objective_code': year_item_data['year_objective_code'],
                'year_objective_name': year_item_data['year_objective_name'],
            }
            month_items_vals = []
            for month in year_item_data['month_items']:
                objective_month_main_id = objective_month_mains_dict.get(month)
                for month_item_data in year_item_data['month_items'][month]:
                    month_item_vals = {
                        'kpi_objective_year_month_main_id': objective_month_main_id,
                        'month_objective_code': month_item_data[
                            'month_objective_code'],
                        'month_objective_name': month_item_data[
                            'month_objective_name'],
                        'month': month_item_data['month'],
                    }
                    month_items_vals.append((0, 0, month_item_vals))
            if len(month_items_vals) > 0:
                year_item_vals['objective_month_item_ids'] = month_items_vals
            objective_year_item.append((0, 0, year_item_vals))
        if len(objective_year_item) > 0:
            objective_year_main.item_ids = objective_year_item
        return objective_year_main.get_data_for_list()

    # ==================== EXPORT EXCEL - BẮT ĐẦU ====================

    def export_objective(self):
        """API export file Excel mục tiêu kế hoạch"""
        file = self._create_export_excel_file()
        return {
            "file": base64.b64encode(file.read())
        }

    def _create_export_excel_file(self):
        """Tạo file Excel"""
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet('Sheet1')

        # Định nghĩa styles
        styles = self._get_excel_styles(workbook)

        # Tạo nội dung file
        self._write_excel_header(sheet, styles)
        self._write_excel_column_headers(sheet, styles)
        last_row = self._write_excel_data(sheet, styles)
        self._write_excel_footer(sheet, styles, last_row)
        self._set_column_widths(sheet)

        workbook.close()
        file.seek(0)
        return file

    def create_objective_data_file(self, sheet, style_dict):
        monthly_periods = self.objective_month_ids.monthly_period_id
        sheet.merge_range(2, 1, 2, 5 + len(monthly_periods), 'MỤC TIÊU THEO CHỨC NĂNG NHIỆM VỤ',
                          style_dict['eighteen_normal_header_center'])
        center_col = round((5 + len(monthly_periods)) / 2)
        sheet.write(3, center_col - 2, 'Đơn vị')
        sheet.write(3, center_col - 1, self.department_id.name)
        sheet.write(3, center_col + 1, 'Kỳ năm')
        sheet.write(3, center_col + 2, self.yearly_period_id.year)
        sheet.write(4, center_col - 1, 'Version')
        sheet.write(4, center_col - 2, self.version)
        sheet.write(4, center_col + 1, 'Version sao chép:')
        sheet.write(4, center_col + 2, self.old_version_id.version or '')
        sheet.merge_range(6, 1, 7, 1, 'Mã Nhóm CNNV',
                          style_dict['table_header_center'])
        sheet.merge_range(6, 2, 7, 2, 'Tên Nhóm CNNV',
                          style_dict['table_header_center'])
        sheet.merge_range(6, 3, 7, 3, 'Mã CNNV',
                          style_dict['table_header_center'])
        sheet.merge_range(6, 4, 7, 4, 'Tên CNNV',
                          style_dict['table_header_center'])
        sheet.merge_range(6, 5, 7, 5, 'Mục tiêu kỳ năm',
                          style_dict['table_header_center'])
        if len(monthly_periods) > 1:
            sheet.merge_range(6, 6, 6, 5 + len(monthly_periods), 'Mục tiêu kỳ kế hoạch',
                              style_dict['table_header_center'])
        elif len(monthly_periods) == 1:
            sheet.write(6, 6, 'Mục tiêu kỳ kế hoạch', style_dict['table_header_center'])
        # các cột kỳ kế hoạch

        period_col_index = 6
        for period in monthly_periods:
            sheet.write(7, period_col_index, period.description, style_dict['table_header_center'])
            period_col_index += 1
        data_row = 8
        for line in self.item_ids.objective_month_item_ids:
            sheet.write(data_row, 1,
                        line.kpi_objective_year_item_id.service_id.code or '',
                        style_dict['table_normal_left'])
            sheet.write(data_row, 2,
                        line.kpi_objective_year_item_id.service_id.name or '',
                        style_dict['table_normal_left'])
            sheet.write(data_row, 3,
                        line.kpi_objective_year_item_id.type_id.code or '',
                        style_dict['table_normal_left'])
            sheet.write(data_row, 4,
                        line.kpi_objective_year_item_id.type_id.name or '',
                        style_dict['table_normal_left'])
            sheet.write(data_row, 5,
                        f"[{line.kpi_objective_year_item_id.year_objective_code}]{line.kpi_objective_year_item_id.year_objective_name}",
                        style_dict['table_normal_left'])
            period_col_index = 6
            for period in monthly_periods:
                cell_data = ''
                if line.kpi_objective_year_month_main_id.monthly_period_id == period:
                    cell_data = f"[{line.month_objective_code}]{line.month_objective_name}"
                sheet.write(data_row, period_col_index, cell_data, style_dict['table_normal_left'])
                period_col_index += 1
            data_row += 1

    def _get_excel_styles(self, workbook):
        """Định nghĩa các style cho Excel"""
        return {
            'title': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 14,
                'align': 'center',
                'valign': 'vcenter'
            }),
            'title_large': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 16,  # Font size lớn hơn
                'bold': True,
                'align': 'center',
                'valign': 'vcenter'
            }),
            'sub_title': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'bold': True,
                'align': 'center',
                'valign': 'vcenter'
            }),
            'left_align': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'bold': True,
                'align': 'left',
                'valign': 'vcenter'
            }),
            'italic': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'italic': True,
                'align': 'center',
                'valign': 'vcenter'
            }),
            'header': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'bold': True,
                'align': 'center',
                'valign': 'vcenter',
                'text_wrap': True,
                'border': 1
            }),
            'right_align': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 11,
                'align': 'right'
            }),
            'normal': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'border': 1,
                'text_wrap': True
            }),
            'center': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'align': 'center',
                'border': 1
            }),
            'cnnv': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'bold': True,
                'border': 1,
                'text_wrap': True,
                'valign': 'vcenter'
            }),
            'cnnv_center': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'bold': True,
                'align': 'center',
                'valign': 'vcenter',
                'border': 1
            }),
            'mt_nam': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'border': 1,
                'text_wrap': True,
                'valign': 'vcenter',
                'bg_color': '#e2efda'
            }),
            'mt_nam_center': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'align': 'center',
                'valign': 'vcenter',
                'border': 1,
                'bg_color': '#e2efda'
            }),
            'mt_ky': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'border': 1,
                'text_wrap': True,
                'valign': 'vcenter'
            }),
            'mt_ky_center': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'align': 'center',
                'valign': 'vcenter',
                'border': 1
            }),
            'total': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'bold': True,
                'align': 'center',
                'valign': 'vcenter',
                'border': 1,
                'bg_color': '#FFFF00'
            }),
            'footer': workbook.add_format({
                'font_name': 'Times New Roman',
                'font_size': 12,
                'bold': True,
                'align': 'center',
                'valign': 'vcenter',
                'border': 1
            })
        }

    def _write_excel_header(self, sheet, styles):
        """Viết phần header của file Excel"""
        # Lấy danh sách kỳ kế hoạch để tính số cột
        monthly_periods = []
        if self.yearly_period_id and self.yearly_period_id.monthly_period_ids:
            monthly_periods = self.yearly_period_id.monthly_period_ids.sorted(
                key=lambda x: x.sequence)

        periods_count = len(monthly_periods)
        total_cols = 13 + periods_count

        # Row 0: Mẫu biểu - căn giữa
        sheet.merge_range(0, 0, 0, total_cols - 1, 'Mẫu BM01.QC11-EWH', styles['title'])
        sheet.set_row(0, 15)

        # Row 1-3: Tiêu đề chính - merge 3 rows và set độ cao lớn
        yearly_period_desc = self.yearly_period_id.description if self.yearly_period_id else ''
        title = f'MỤC TIÊU KẾ HOẠCH CÔNG VIỆC {yearly_period_desc.upper()}'
        sheet.merge_range(1, 0, 3, total_cols - 1, title, styles['title_large'])
        sheet.set_row(1, 30)  # Set độ cao cho row 1
        sheet.set_row(2, 30)  # Set độ cao cho row 2
        sheet.set_row(3, 30)  # Set độ cao cho row 3

        # Row 4: Đơn vị thực hiện - căn trái
        department_name = self.department_id.name if self.department_id else ''
        department_code = self.department_id.code if self.department_id else ''
        unit_text = f'ĐƠN VỊ THỰC HIỆN: {department_code} - {department_name}'
        sheet.merge_range(4, 0, 4, total_cols - 1, unit_text, styles['left_align'])
        sheet.set_row(4, 15)

    def _write_excel_column_headers(self, sheet, styles):
        """Viết header các cột"""
        # Lấy danh sách kỳ kế hoạch
        monthly_periods = []
        if self.yearly_period_id and self.yearly_period_id.monthly_period_ids:
            monthly_periods = self.yearly_period_id.monthly_period_ids.sorted(
                key=lambda x: x.sequence)

        periods_count = len(monthly_periods)

        # Row 5: Phần KẾ HOẠCH CÔNG VIỆC và KẾT QUẢ THỰC HIỆN
        sheet.merge_range(5, 0, 5, 8 + periods_count, 'KẾ HOẠCH CÔNG VIỆC', styles['header'])
        sheet.merge_range(5, 9 + periods_count, 5, 12 + periods_count, 'KẾT QUẢ THỰC HIỆN', styles['header'])
        sheet.set_row(5, 25)

        # Row 6-7: Headers chi tiết (merge 2 rows)
        single_headers = [
            (0, 'STT'),
            (1, 'HẠNG MỤC CÔNG VIỆC/\nNHIỆM VỤ'),
            (2, 'NỘI DUNG CÔNG VIỆC\nTRIỂN KHAI'),
            (3, 'KẾT QUẢ CẦN ĐẠT ĐƯỢC'),
            (4, 'Trọng số'),
            (5, 'ĐVT'),
            (8, 'MÃ'),
            (9 + periods_count, 'NHÂN SỰ\nTHỰC HIỆN'),
            (10 + periods_count, 'KẾT QUẢ'),
            (11 + periods_count, '% HT'),
            (12 + periods_count, 'DIỄN GIẢI VÀ KIẾN NGHỊ\nCÁC VẤN ĐỀ VƯỚNG MẮC\n(NẾU CÓ)'),
        ]

        for col, text in single_headers:
            sheet.merge_range(6, col, 7, col, text, styles['header'])

        # THỜI GIAN THỰC HIỆN (merge col 6-7, row 6)
        sheet.merge_range(6, 6, 6, 7, 'THỜI GIAN THỰC HIỆN', styles['header'])
        sheet.write(7, 6, 'BẮT ĐẦU', styles['header'])
        sheet.write(7, 7, 'KẾT THÚC', styles['header'])

        # PHÂN BỔ THEO THÁNG (merge theo số kỳ kế hoạch thực tế)
        if periods_count > 1:
            sheet.merge_range(6, 9, 6, 8 + periods_count,
                              'PHÂN BỔ THEO THÁNG',
                              styles['header'])
        elif periods_count == 1:
            sheet.write(6, 9,
                        'PHÂN BỔ THEO THÁNG',
                        styles['header'])

        # Tên các kỳ kế hoạch (row 7) - sử dụng description
        for i, period in enumerate(monthly_periods):
            period_name = period.description or f'T{i + 1}'
            sheet.write(7, 9 + i, period_name, styles['header'])

        # Set row heights cho header
        sheet.set_row(6, 30)
        sheet.set_row(7, 25)

    def _write_excel_data(self, sheet, styles):
        """Viết dữ liệu chính, nhóm các mục tiêu kỳ và tính tổng trọng số"""
        monthly_periods = []
        if self.yearly_period_id and self.yearly_period_id.monthly_period_ids:
            monthly_periods = self.yearly_period_id.monthly_period_ids.sorted(
                key=lambda x: x.sequence)

        hierarchical_data = self._prepare_hierarchical_data()

        row = 8
        total_ratio = 0.0  # Biến để tính tổng trọng số

        for service_id in sorted(hierarchical_data.keys()):
            service_data = hierarchical_data[service_id]

            for type_id in sorted(service_data['types'].keys()):
                type_data = service_data['types'][type_id]
                total_ratio += type_data.get('ratio', 0)  # Cộng dồn trọng số CNNV

                cnnv_code = self._generate_cnnv_code(service_id, type_id)
                row = self._write_cnnv_row(sheet, styles, row, cnnv_code,
                                           service_data['service'], type_data['type'],
                                           type_data, monthly_periods)

                for i, year_item_data in enumerate(type_data['year_items']):
                    mt_nam_code = f"{cnnv_code}.{i + 1}"
                    row = self._write_mt_nam_row(sheet, styles, row, mt_nam_code,
                                                 year_item_data, monthly_periods)

                    # --- LOGIC GỘP MỤC TIÊU KỲ ---
                    # 1. Nhóm các mục tiêu kỳ có cùng tên nội dung công việc
                    grouped_month_items = self._group_month_items_by_name(year_item_data['month_items'])

                    # 2. Duyệt qua các nhóm đã gộp và ghi dòng
                    mt_ky_index = 1
                    for name, item_group in grouped_month_items.items():
                        mt_ky_code = f"{mt_nam_code}.{mt_ky_index}"
                        # 3. Gọi hàm ghi dòng đã được cập nhật
                        row = self._write_mt_ky_row(sheet, styles, row, mt_ky_code,
                                                    name, item_group, monthly_periods)
                        mt_ky_index += 1

        # Ghi dòng tổng trọng số sau khi đã ghi hết dữ liệu
        row = self._write_excel_total_row(sheet, styles, row, total_ratio)

        return row

    def _prepare_hierarchical_data(self):
        """Chuẩn bị dữ liệu theo cấu trúc phân cấp: Service -> Type -> Year Items"""
        data = {}

        for item in self.item_ids:
            service_id = item.service_id.id if item.service_id else 0
            type_id = item.type_id.id if item.type_id else 0

            # Khởi tạo service nếu chưa có
            if service_id not in data:
                data[service_id] = {
                    'service': item.service_id,
                    'types': {}
                }

            # Khởi tạo type nếu chưa có
            if type_id not in data[service_id]['types']:
                data[service_id]['types'][type_id] = {
                    'type': item.type_id,
                    'expect_result': '',
                    'ratio': 0,
                    'year_items': []
                }

                # Lấy thông tin từ extra_ids nếu có
                extra_info = self.extra_ids.filtered(lambda x: x.type_id.id == type_id)
                if extra_info:
                    data[service_id]['types'][type_id]['expect_result'] = extra_info[0].expect_result or ''
                    data[service_id]['types'][type_id]['ratio'] = extra_info[0].ratio or 0

            # Thêm year item
            data[service_id]['types'][type_id]['year_items'].append({
                'item': item,
                'code': item.year_objective_code or '',
                'name': item.year_objective_name or '',
                'expect_result': item.expect_result or '',
                'ratio': item.ratio or 0,
                'applied_for_months': item.applied_for_months,
                'month_items': item.objective_month_item_ids,
            })

        return data

    def _group_month_items_by_period(self, month_items):
        """Nhóm month_items theo period_id"""
        grouped = {}
        for item in month_items:
            if item.kpi_objective_year_month_main_id and item.kpi_objective_year_month_main_id.monthly_period_id:
                period_id = item.kpi_objective_year_month_main_id.monthly_period_id.id
                if period_id not in grouped:
                    grouped[period_id] = []
                grouped[period_id].append(item)
        return grouped

    def _write_cnnv_row(self, sheet, styles, row, code, service, type_obj, type_data, monthly_periods):
        """Viết dòng CNNV (Level 1)"""
        periods_count = len(monthly_periods)

        # STT
        sheet.write(row, 0, code, styles['cnnv_center'])

        # 1. CNNV chỉ hiển thị tên, bỏ text (CNNV...)
        cnnv_name = type_obj.name or ''
        sheet.write(row, 1, cnnv_name, styles['cnnv'])

        # Nội dung (để trống cho CNNV)
        sheet.write(row, 2, '', styles['cnnv'])
        # Kết quả cần đạt
        sheet.write(row, 3, type_data.get('expect_result', ''), styles['cnnv'])

        # 5. Trọng số: Hiển thị đúng giá trị thập phân (format :g để bỏ số 0 vô nghĩa)
        ratio = type_data.get('ratio', 0)
        ratio_str = f"{ratio:g}%" if ratio else ''
        sheet.write(row, 4, ratio_str, styles['cnnv_center'])

        # ĐVT
        sheet.write(row, 5, '', styles['cnnv_center'])
        # Thời gian bắt đầu và kết thúc (để trống cho CNNV)
        sheet.write(row, 6, '', styles['cnnv_center'])
        sheet.write(row, 7, '', styles['cnnv_center'])
        # Mã
        sheet.write(row, 8, '', styles['cnnv_center'])

        # 7. Đánh dấu phân bổ: KHÔNG đánh dấu cho dòng CNNV (bỏ loop đánh dấu X)
        for i in range(periods_count):
            sheet.write(row, 9 + i, '', styles['cnnv_center'])

        # Các cột kết quả thực hiện (để trống)
        for i in range(4):
            sheet.write(row, 9 + periods_count + i, '', styles['cnnv_center'])

        return row + 1

    def _write_mt_nam_row(self, sheet, styles, row, code, year_item_data, monthly_periods):
        """Viết dòng Mục tiêu năm (Level 2)"""
        periods_count = len(monthly_periods)

        # STT
        sheet.write(row, 0, code, styles['mt_nam_center'])
        # Hạng mục công việc (Tên mục tiêu năm)
        sheet.write(row, 1, year_item_data.get('name', ''), styles['mt_nam'])
        # Nội dung (để trống cho MT năm)
        sheet.write(row, 2, '', styles['mt_nam'])
        # Kết quả cần đạt
        sheet.write(row, 3, year_item_data.get('expect_result', ''), styles['mt_nam'])

        # 6. Trọng số cột Mục tiêu năm hiển thị ở cột ĐVT (Cột 5), Cột 4 để trống
        ratio = year_item_data.get('ratio', 0)
        # 5. Trọng số: Hiển thị đúng giá trị thập phân
        ratio_str = f"{ratio:g}%" if ratio else ''

        sheet.write(row, 4, '', styles['mt_nam_center'])  # Cột Trọng số để trống
        sheet.write(row, 5, ratio_str, styles['mt_nam_center'])  # Hiển thị ở cột ĐVT

        # 2. Mục tiêu năm: Hiển thị kỳ bắt đầu ~ kết thúc từ các kỳ KH apply
        month_items = year_item_data.get('month_items', [])
        start_period, end_period = self._get_period_range(month_items, monthly_periods)

        sheet.write(row, 6, start_period, styles['mt_nam_center'])  # Bắt đầu
        sheet.write(row, 7, end_period, styles['mt_nam_center'])  # Kết thúc

        # Mã
        sheet.write(row, 8, '', styles['mt_nam_center'])

        # Các kỳ kế hoạch: Đánh dấu X cho các kỳ có mục tiêu
        applied_periods = self._get_applied_periods(month_items, monthly_periods)
        for i, period in enumerate(monthly_periods):
            mark = 'X' if period.id in applied_periods else ''
            sheet.write(row, 9 + i, mark, styles['mt_nam_center'])

        # Các cột kết quả thực hiện (để trống)
        for i in range(4):
            sheet.write(row, 9 + periods_count + i, '', styles['mt_nam_center'])

        return row + 1

    def _write_mt_ky_row(self, sheet, styles, row, code, name, item_group, monthly_periods):
        """Viết dòng Mục tiêu kỳ kế hoạch (đã gộp)"""
        periods_count = len(monthly_periods)

        sheet.write(row, 0, code, styles['mt_ky_center'])
        sheet.write(row, 1, '', styles['mt_ky'])
        # Ghi tên nội dung công việc đã được gộp
        sheet.write(row, 2, name, styles['mt_ky'])
        sheet.write(row, 3, '', styles['mt_ky'])
        sheet.write(row, 4, '', styles['mt_ky_center'])
        sheet.write(row, 5, '', styles['mt_ky_center'])

        # Lấy khoảng thời gian (Bắt đầu ~ Kết thúc) từ nhóm
        start_period, end_period = self._get_period_range(item_group, monthly_periods)

        # Nếu chỉ có 1 kỳ, điền vào cột Kết thúc theo yêu cầu cũ
        if start_period == end_period:
            sheet.write(row, 6, '', styles['mt_ky_center'])
            sheet.write(row, 7, end_period, styles['mt_ky_center'])
        else:  # Nếu có nhiều kỳ, điền cả Bắt đầu và Kết thúc
            sheet.write(row, 6, start_period, styles['mt_ky_center'])
            sheet.write(row, 7, end_period, styles['mt_ky_center'])

        sheet.write(row, 8, '', styles['mt_ky_center'])

        # Đánh dấu 'X' cho tất cả các kỳ thuộc nhóm
        applied_periods = self._get_applied_periods(item_group, monthly_periods)
        for i, mp in enumerate(monthly_periods):
            mark = 'X' if mp.id in applied_periods else ''
            sheet.write(row, 9 + i, mark, styles['mt_ky_center'])

        # Các cột kết quả thực hiện (để trống)
        for i in range(4):
            sheet.write(row, 9 + periods_count + i, '', styles['mt_ky_center'])

        return row + 1

    def _write_excel_total_row(self, sheet, styles, row, total_ratio):
        """Viết dòng tổng trọng số"""
        periods_count = len(self.yearly_period_id.monthly_period_ids) if self.yearly_period_id else 0

        # Merge các ô từ STT đến Kết quả cần đạt
        sheet.merge_range(row, 0, row, 3, '', styles['total'])

        # Ghi tổng trọng số đã tính
        total_str = f"{total_ratio:g}%" if total_ratio else '0%'
        sheet.write(row, 4, total_str, styles['total'])

        # Ghi các ô trống còn lại với style 'total'
        for i in range(5, 13 + periods_count):
            sheet.write(row, i, '', styles['total'])

        return row + 1

    def _group_month_items_by_name(self, month_items):
        """Gộp các mục tiêu kỳ có cùng tên nội dung công việc"""
        grouped = {}
        for item in month_items:
            name = item.month_objective_name or ''
            if name not in grouped:
                grouped[name] = []
            grouped[name].append(item)
        return grouped

    def _get_applied_periods(self, month_items, monthly_periods):
        """Lấy danh sách các period_id được áp dụng"""
        period_ids = set()
        for item in month_items:
            if item.kpi_objective_year_month_main_id and item.kpi_objective_year_month_main_id.monthly_period_id:
                period_ids.add(item.kpi_objective_year_month_main_id.monthly_period_id.id)
        return period_ids

    def _get_all_applied_periods_for_type(self, year_items, monthly_periods):
        """Lấy tất cả period_id được áp dụng cho một type"""
        period_ids = set()
        for year_item in year_items:
            item_periods = self._get_applied_periods(year_item['month_items'], monthly_periods)
            period_ids.update(item_periods)
        return period_ids

    def _get_period_range(self, month_items, monthly_periods):
        """Lấy kỳ bắt đầu và kết thúc từ danh sách month_items"""
        if not month_items:
            return '', ''

        # Lấy danh sách các period sequence và name
        period_data = []
        for item in month_items:
            if item.kpi_objective_year_month_main_id and item.kpi_objective_year_month_main_id.monthly_period_id:
                period = item.kpi_objective_year_month_main_id.monthly_period_id
                period_data.append({
                    'sequence': period.sequence,
                    'name': period.description or f"T{period.sequence}"
                })

        if not period_data:
            return '', ''

        # Sort theo sequence để tìm min (bắt đầu) và max (kết thúc)
        period_data.sort(key=lambda x: x['sequence'])

        start_period = period_data[0]['name']
        end_period = period_data[-1]['name']

        # Nếu chỉ có 1 kỳ thì start = end

        return start_period, end_period

    def _get_applied_months(self, month_items):
        """Lấy danh sách các tháng (sequence) được áp dụng"""
        months = set()
        for item in month_items:
            if item.kpi_objective_year_month_main_id and item.kpi_objective_year_month_main_id.monthly_period_id:
                period = item.kpi_objective_year_month_main_id.monthly_period_id
                if period.sequence:
                    months.add(period.sequence)
        return months

    def _generate_cnnv_code(self, service_id, type_id):
        """Tạo mã CNNV theo thứ tự xuất hiện trong item_ids"""
        roman_numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
                          'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX']

        # Lấy danh sách unique combinations theo đúng thứ tự trong item_ids
        ordered_combinations = []
        seen = set()

        for item in self.item_ids:
            s_id = item.service_id.id if item.service_id else 0
            t_id = item.type_id.id if item.type_id else 0
            key = (s_id, t_id)

            # Chỉ thêm vào list nếu chưa xuất hiện (để giữ thứ tự xuất hiện đầu tiên)
            if key not in seen:
                seen.add(key)
                ordered_combinations.append(key)

        try:
            # Tìm index của nhóm hiện tại trong danh sách đã order
            current_key = (service_id if service_id else 0, type_id if type_id else 0)
            index = ordered_combinations.index(current_key)

            if index < len(roman_numerals):
                return roman_numerals[index]
            else:
                return str(index + 1)
        except (ValueError, IndexError):
            return 'I'

    def _write_excel_footer(self, sheet, styles, last_row):
        """Viết phần footer - tổng trọng số và chữ ký"""
        # Lấy số cột dựa trên số kỳ kế hoạch
        monthly_periods = []
        if self.yearly_period_id and self.yearly_period_id.monthly_period_ids:
            monthly_periods = self.yearly_period_id.monthly_period_ids.sorted(
                key=lambda x: x.sequence)

        periods_count = len(monthly_periods)
        total_cols = 13 + periods_count  # Tổng số cột

        row = last_row + 1

        # # Dòng tổng trọng số - chỉ ghi vào cột trọng số (cột 4)
        # sheet.write(row, 4, '100%', styles['total'])

        row += 2

        # Tính số cột cho mỗi phần chữ ký
        half_cols = total_cols // 2

        # Dòng 1: NGƯỜI THỰC HIỆN và CÁN BỘ QUẢN LÝ
        sheet.merge_range(row, 0, row, half_cols - 1, 'NGƯỜI THỰC HIỆN (Ký, ghi rõ họ tên)', styles['footer'])
        sheet.merge_range(row, half_cols, row, total_cols - 1, 'CÁN BỘ QUẢN LÝ (Ký, ghi rõ họ tên)', styles['footer'])

        row += 1

        # Merge 3 dòng trống cho chữ ký thành 1 ô lớn
        sheet.merge_range(row, 0, row + 2, half_cols - 1, '', styles['footer'])
        sheet.merge_range(row, half_cols, row + 2, total_cols - 1, '', styles['footer'])

        row += 3

        # Dòng cuối: Ngày
        sheet.merge_range(row, 0, row, half_cols - 1, 'Ngày ………../…………/…………', styles['footer'])
        sheet.merge_range(row, half_cols, row, total_cols - 1, 'Ngày ………../…………/…………', styles['footer'])

    def _set_column_widths(self, sheet):
        """Thiết lập độ rộng các cột"""
        # Lấy số kỳ kế hoạch
        monthly_periods = []
        if self.yearly_period_id and self.yearly_period_id.monthly_period_ids:
            monthly_periods = self.yearly_period_id.monthly_period_ids.sorted(
                key=lambda x: x.sequence)

        periods_count = len(monthly_periods)

        widths = {
            0: 10,  # STT
            1: 50,  # Hạng mục công việc
            2: 55,  # Nội dung công việc
            3: 55,  # Kết quả cần đạt
            4: 10,  # Trọng số
            5: 8,  # ĐVT
            6: 12,  # Bắt đầu
            7: 12,  # Kết thúc
            8: 8,  # Mã
        }

        # Các kỳ kế hoạch (col 9 đến 8+periods_count)
        for i in range(periods_count):
            widths[9 + i] = 15

        # Kết quả thực hiện
        result_start_col = 9 + periods_count
        widths[result_start_col] = 15  # Nhân sự thực hiện
        widths[result_start_col + 1] = 15  # Kết quả
        widths[result_start_col + 2] = 10  # % HT
        widths[result_start_col + 3] = 35  # Diễn giải

        for col, width in widths.items():
            sheet.set_column(col, col, width)

        # Set row heights cho header
        sheet.set_row(4, 35)
        sheet.set_row(5, 25)

    def _set_column_widths(self, sheet):
        """Thiết lập độ rộng các cột"""
        monthly_periods = []
        if self.yearly_period_id and self.yearly_period_id.monthly_period_ids:
            monthly_periods = self.yearly_period_id.monthly_period_ids.sorted(
                key=lambda x: x.sequence)

        periods_count = len(monthly_periods)

        # Thiết lập độ rộng mặc định cho các cột cố định
        widths = {
            0: 6,  # STT
            1: 45,  # Hạng mục công việc/Nhiệm vụ
            2: 45,  # Nội dung công việc triển khai
            3: 45,  # Kết quả cần đạt được
            4: 10,  # Trọng số
            5: 10,  # ĐVT
            6: 15,  # Bắt đầu
            7: 15,  # Kết thúc
            8: 10,  # Mã
        }

        # Thiết lập độ rộng cho các cột phân bổ động (Quý 1, T1, etc.)
        for i in range(periods_count):
            # Tăng độ rộng để không bị co hẹp
            widths[9 + i] = 12

        # Thiết lập độ rộng cho các cột kết quả thực hiện
        result_start_col = 9 + periods_count
        widths[result_start_col] = 20  # Nhân sự thực hiện
        widths[result_start_col + 1] = 20  # Kết quả
        widths[result_start_col + 2] = 10  # % HT
        widths[result_start_col + 3] = 45  # Diễn giải và kiến nghị

        # Áp dụng độ rộng cho sheet
        for col, width in widths.items():
            sheet.set_column(col, col, width)

    # ==================== EXPORT EXCEL - KẾT THÚC ====================

    def check_can_delete(self):
        return self.state == 'draft'

    # tìm kiếm mục tiêu năm
    def get_objective_year_item_list(self, filter_conditions,
                                     sort='create_date DESC'):
        domain = []
        type_id = filter_conditions.get('type_id', False)
        keyword = filter_conditions.get('keyword', False)
        objective_id = filter_conditions.get('objective_id', False)
        if type_id:
            domain.extend(
                [('type_id', '=', type_id)])
        if objective_id:
            domain.extend(
                [('kpi_objective_year_main_id', '=', objective_id)])
        if keyword:
            domain.extend(
                ['|', ('year_objective_code', 'ilike', keyword.strip()),
                 ('year_objective_name', 'ilike', keyword.strip())])
        records = self.env['kpi.objective.year.item'].search(domain, order=sort)
        data = []
        for rec in records:
            data.append({
                "id": rec.id,
                "type_id": rec.type_id.id or 0,
                "year_objective_code": rec.year_objective_code or '',
                "year_objective_name": rec.year_objective_name or '',
                "applied_for_months": rec.applied_for_months,
            })
        return {
            'records': data,
        }

    def _validate_record_by_time(self, year, month):
        current_month = fields.Date.today().month
        current_year = fields.Date.today().year
        if year < current_year or (
                year == current_year and int(month) < current_month):
            raise ValidationError('Không thể thao tác với dữ liệu quá khứ!')

    # danh sách mục tiêu
    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        service_ids = filter_conditions.get('service_ids', False)
        yearly_period_ids = filter_conditions.get('yearly_period_ids', False)
        year = filter_conditions.get('year', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        create_uid = filter_conditions.get('create_uid', [])
        state_list = filter_conditions.get('state_list', False)
        domain = []
        if keyword:
            domain.extend(['|', '|', '|', '|', ('version', 'ilike', keyword.strip()),
                           ('name', 'ilike', keyword.strip()),
                           ('code', 'ilike', keyword.strip()),
                           ('request_ids.name', 'ilike', keyword.strip()),
                           ('create_uid.name', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend([('department_id', 'in', department_ids)])
        if service_ids:
            domain.extend([('service_ids', 'in', service_ids)])
        if yearly_period_ids:
            domain.extend([('yearly_period_id', 'in', yearly_period_ids)])
        if year:
            domain.extend([('year', '=', year)])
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
        objective_list = self.search(domain, offset=offset, limit=limit,
                                     order=sort)
        total_record = self.search_count(domain)
        data = []
        for objective in objective_list:
            objective_data = objective.get_data_for_list()
            data.append(objective_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    def get_data_for_list(self):
        objective_data = self.get_objective_data()
        return objective_data

    def get_objective_data(self):
        service_ids = []
        for service in self.service_ids:
            service_ids.append({
                'id': service.id or 0,
                'name': service.name or '',
                'code': service.code or '',
            })
        extra_info = self.get_extra_info()
        request_id = {
            'id': 0,
            'name': '',
            'name_request': '',
            'children': []
        }
        if self.request_ids:
            request_id = {
                'id': self.request_ids[0].id if self.request_ids else 0,
                'name': self.request_ids[0].name if self.request_ids else '',
                'name_request': self.request_ids[0].name_request if self.request_ids else '',
                'children': []
            }
            for child in self.request_ids[0].child_ids.sorted(key=lambda c: c.id):
                request_id['children'].append({
                    'id': child.id,
                    'name': child.name or '',
                    'name_request': child.name_request or '',
                    'user_id': {
                        'id': child.user_id.id or 0,
                        'name': child.user_id.name or '',
                    },
                    'state': child.get_style_by_status()
                })
        return {
            'id': self.id or 0,
            'version': self.version or '',
            'name': self.name or '',
            'code': self.code or '',
            'edit_type': self.edit_type or '',
            'service_ids': service_ids,
            'extra_info': extra_info,
            'yearly_period_id': self.yearly_period_id.get_detail() if self.yearly_period_id else {},
            'old_version_id': {
                'id': self.old_version_id.id or 0,
                'version': self.old_version_id.version or '',
                'name': self.old_version_id.name or '',
            },
            'year': self.year or '',
            'state': self.state or '',
            'create_date': self.create_date or '',
            'create_uid': {
                'id': self.create_uid.id or 0,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login or '',
                'avatar': self.create_uid.get_avatar_url() or '',
            },
            'request_id': request_id,
            'department_id': {
                'id': self.department_id.id or 0,
                'name': self.department_id.name or '',
                'code': self.department_id.code or '',
            },
        }

    def get_extra_info(self):
        info = []
        for extra_info in self.extra_ids:
            info.append({
                'type_id': extra_info.type_id.id or 0,
                'type_name': extra_info.type_id.name or '',
                'type_code': extra_info.type_id.code or '',
                'expect_result': extra_info.expect_result or '',
                'ratio': extra_info.ratio,
            })
        return info

    def _generate_objective_code(self, department_id, year):
        department_code = ''
        department = self.env['hr.department'].search(
            [('id', '=', department_id)])
        if department:
            if department.org_level <= 3:
                department_code = department.code
            if department.org_level > 3:
                # Nếu phòng ban là level 4 trở đi, thêm mã org lv 3 ở đầu
                if department.org_level_4 and department.org_level_4.parent_id and department.org_level_4.parent_id.code:
                    department_code = f"{department.org_level_4.parent_id.code}-{department.code}"
                else:
                    department_code = department.code
        exist_record = self.search(
            [('department_id', '=', department_id), ('year', '=', year)],
            order="id DESC", limit=1)
        exist_record_sequence = 0
        if exist_record and exist_record.version:
            exist_record_sequence = int(exist_record.version.split('.')[-1])
        index = exist_record_sequence + 1
        return f"MT.{str(year)[-2:]}.{department_code}.{str(index).zfill(3)}"

    def _generate_objective_month_item_code(self, year, month, index):
        if month in [10, 11, 12, '10', '11', '12']:
            return f"MT.{str(year)[-2:]}.{month}.{str(index).zfill(3)}"
        else:
            return f"MT.{str(year)[-2:]}.0{month}.{str(index).zfill(3)}"

    def _validate_objective_record(self, obj: dict) -> None:
        if not obj['year'] or obj['year'] < fields.Date.today().year:
            raise ValidationError('Dữ liệu năm không hợp lệ!')
        if not obj['department_id']:
            raise ValidationError('Vui lòng nhập Đơn vị!')

    def _validate_kpi_objective_year_item_record(self, obj: dict) -> None:
        if not obj['year_objective_code']:
            raise ValidationError('Thiếu dữ liệu mã mục tiêu năm!')
        if not obj['year_objective_name']:
            raise ValidationError('Thiếu dữ liệu tên mục tiêu năm!')
        if not obj['kpi_objective_year_main_id']:
            raise ValidationError('Thiếu dữ liệu ID mục tiêu!')
        if not obj['type_id']:
            raise ValidationError('Thiếu dữ liệu ID CNNV!')

    def check_editable(self):
        return self.state == 'draft' and self.year >= fields.Date.today().year

    # Tạo tờ trình
    def create_request(self):
        local_date = self.get_local_date()
        if self.yearly_period_id and self.yearly_period_id.modify_deadline and local_date > self.yearly_period_id.modify_deadline:
            raise ValidationError(
                f'Bạn không thể trình do đã vượt quá hạn chỉnh sửa {self.yearly_period_id.modify_deadline.strftime("%d/%m/%Y")}, vui lòng hủy bảng mục tiêu!')
        # kiểm tra trạng thái tờ trình các bản ghi mục tiêu khác
        to_do_objectives = self.search_count([('state', 'in', ['draft', 'wait']),
                                              ('yearly_period_id', '=', self.yearly_period_id.id),
                                              ('id', '!=', self.id),
                                              ('department_id', '=', self.department_id.id)])
        if to_do_objectives > 0:
            raise ValidationError(
                'Vẫn còn tờ trình phiên bản mục tiêu trước đó đang thực hiện, vui lòng xử lý trước khi trình hiệu lực!')
        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể trình hiệu lực ở trạng thái đang soạn thảo!')
        if len(self.request_ids) > 0:
            raise ValidationError('Mục tiêu đã được trình!')
        create_request_rule_env = self.env['kpi.masterdata.create.request.rule']
        author_department = self.department_id
        create_request_rule_domain = create_request_rule_env._prepare_rule_config_domain(
            author_department.id, self.env.user.employee_id.id, False, False,
            'objective')
        create_request_rule = create_request_rule_env.search(
            create_request_rule_domain, order="create_date desc", limit=1)
        if not create_request_rule:
            raise ValidationError('Chưa cấu hình quy tắc tạo tờ trình!')
        request_vals = create_request_rule._prepare_base_request_vals(self.edit_type)
        name_request = f"Phê duyệt Mục tiêu {self.department_id.name} {self.yearly_period_id.description}"
        request_vals['name_request'] = name_request
        request_vals['kpi_objective_year_main_id'] = self.id
        request = self.env['request.request'].action_create(request_vals)
        request.action_start()
        return request.id
