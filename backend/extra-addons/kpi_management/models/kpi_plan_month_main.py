# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import xlsxwriter
from io import BytesIO
import base64
from odoo.tools.misc import get_lang
from odoo.osv import expression
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
import pytz


class KpiPlanMonthMain(models.Model):
    _name = 'kpi.plan.month.main'
    _rec_name = 'version'
    _description = 'Kế hoạch tháng'

    kpi_objective_month_main_id = fields.Many2one(
        'kpi.objective.year.month.main', 'Mục tiêu tháng của Khối')
    item_ids = fields.One2many('kpi.plan.month.item',
                               'plan_id')
    old_version_id = fields.Many2one('kpi.plan.month.main', 'Phiên bản cũ')
    version = fields.Char(string='Version', required=True)
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('wait', _('Chờ phê duyệt')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực')),
                                        ('refuse', _('Từ chối')),
                                        ('cancel', _('Hủy'))],
                             default='draft',
                             compute='_compute_state',
                             store=True, index=True,
                             string=_('Trạng thái'))
    request_ids = fields.One2many('request.request', 'kpi_plan_id',
                                  string="Tờ trình")
    name = fields.Char(string="Tên", required=True)
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch', index=True, required=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                        string='Kỳ năm', related='monthly_period_id.yearly_period_id', store=True)
    inactive = fields.Boolean(string='Hết hiệu lực',
                              default=False)  # dành cho case đã đc duyệt nhưng sau đó có version mới nên cần bỏ hiệu lực version cũ
    department_id = fields.Many2one('hr.department', 'Đơn vị', index=True, required=True)
    code = fields.Char(string='Mã', required=True)
    related_plan_ids = fields.Many2many('kpi.plan.month.main', 'child_plan_month_main_rel', 'parent_plan_id', 'child_plan_id', string='Kế hoạch đơn vị con')
    additional_objective_ids = fields.Many2many('kpi.objective.year.month.item', 'kpi_plan_additional_objective_rel', 'plan_id', 'objective_id',
                                              string='Mục tiêu bổ sung')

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
                        if rec.request_ids[
                            0].flag_closed_change_status == 'refuse_request_request':
                            state = 'refuse'
                        elif rec.request_ids[
                            0].flag_closed_change_status == 'save_request_request':
                            state = 'wait'
                        elif rec.request_ids[
                            0].flag_closed_change_status == 'refuse_after_approved_request_request':
                            state = 'cancel'
                        else:
                            state = 'active'
            rec.sudo().state = state

    def _get_published_model_action(self):
        published_model_action = super(KpiPlanMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'create_plan',
            'check_create',
            'update_plan',
            'create_new_version',
            'get_detail',
            'get_objective_month_item',
            'get_objective_month_item_detail',
            'update_request_kpi_for_plan',
            'get_list',
            'get_request_for_plan',
            'get_data_for_list',
            'clone_plan',
            'export_plan',
            'delete_plan_item',
            'delete_plan',
            'create_request',
            'get_request_for_plan_v2',
            'get_all_objective',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KpiPlanMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_plan': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'check_create': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'update_plan': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'create_new_version': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'create_request': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'clone_plan': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'delete_plan_item': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'delete_plan': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'update_request_kpi_for_plan': [
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_objective_month_item': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_objective_month_item_detail': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_request_for_plan': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_data_for_list': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'export_plan': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_request_for_plan_v2': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
            'get_all_objective': [
                'kpi_management.res_permissions_kpi_plan_user',
                'kpi_management.res_permissions_kpi_plan_setting'],
        })
        return published_action_permissions

    # Tạo kế hoạch
    def create_plan(self, data, submit=False, upgrade=False):
        monthly_period_id = data.get('monthly_period_id', False)
        monthly_period = self.env['kpi.masterdata.monthly.period'].browse(monthly_period_id)
        if not monthly_period:
            raise ValidationError(f'Không tìm thấy kỳ kế hoạch với ID {monthly_period_id}')
        else:
            self.validate_editable(monthly_period)
        department_id = data.get('department_id', False)
        action_case = self.check_create(department_id, monthly_period_id)
        if not upgrade and (action_case.get('case', 0) != 3 or action_case.get('case_type', '') != 'create'):
            raise ValidationError('Không thể tạo mới Kế hoạch!')
        if upgrade and (action_case.get('case', 0) != 2 or action_case.get('case_type', '') != 'can_upgrade'):
            raise ValidationError('Không thể nâng cấp phiên bản Kế hoạch!')
        plan_val = {
            'code': data.get('code', False),
            'name': data.get('name', False),
            'old_version_id': data.get('old_version_id', False),
            'version': data.get('version', False),
            'monthly_period_id': monthly_period_id,
            'kpi_objective_month_main_id': data.get('objective_month_main_id', False),
            'related_plan_ids': [(6, 0, data.get('related_plan_ids', []))],
            'additional_objective_ids': [(6, 0, data.get('additional_objective_ids', []))],
            'department_id': data.get('department_id', False),
        }
        items_data = []
        items = data.get('items', [])
        for item in items:
            item_val = {
                'request_id': item.get('request_id', False),
                'source_item_id': item.get('source_item_id', False),
                'objective_month_item_id': item.get('objective_month_item_id', False),
                'objective_year_item_id': item.get('objective_year_item_id', False),
            }
            items_data.append((0, 0, item_val))
        plan_val['item_ids'] = items_data
        plan = self.create(plan_val)
        if submit:
            plan.create_request()
        return {
            'record': plan.get_detail()
        }

    def get_local_date(self):
        user_tz = self.env.user.tz or 'UTC'
        tz = pytz.timezone(user_tz)
        now_utc = datetime.utcnow()
        local_date = pytz.utc.localize(now_utc).astimezone(tz).date()
        return local_date

    def validate_editable(self, monthly_period):
        local_date = self.get_local_date()
        if monthly_period and monthly_period.modify_deadline and local_date > monthly_period.modify_deadline:
            raise ValidationError(f'Đã quá hạn chỉnh sửa kỳ kế hoạch!')

    def get_lastest_child_plans(self, departments, monthly_period_id):
        active_plan_count = 0
        child_department_plan_items = []
        objective_year_item_list = []
        child_department_plans_summary = {'has_plan': [], 'no_plan': []}
        related_plan_ids = []
        kpi_objective_month_main_id = False
        additional_objective_ids = None
        kpi_objective_main_data = {}

        for department in departments:
            department_val = {
                'department': {
                    'id': department.id,
                    'name': department.name or '',
                    'code': department.code or '',
                },
                'plan_state': '',
                'objective_month_main_state': '',
                'plan_id': 0,
            }
            # check xem có bản ghi hiệu lực chưa, nếu chưa thì lấy bản mới nhất
            child_department_plan = self.search(
                [('department_id', '=', department.id),
                 ('state', '=', 'active'),
                 ('monthly_period_id', '=', monthly_period_id)], limit=1,
                order='create_date DESC')

            if not child_department_plan:
                child_department_plan = self.search(
                    [('department_id', '=', department.id),
                     ('monthly_period_id', '=', monthly_period_id)], limit=1,
                    order='create_date DESC')

            if not child_department_plan:
                child_department_plans_summary['no_plan'].append(department_val)
            else:
                if not kpi_objective_month_main_id:
                    kpi_objective_month_main_id = child_department_plan.kpi_objective_month_main_id.id
                    if child_department_plan.kpi_objective_month_main_id and child_department_plan.kpi_objective_month_main_id.kpi_objective_year_main_id:
                        kpi_objective_main_data = self.get_kpi_objective_main_data(
                            child_department_plan.kpi_objective_month_main_id
                        )

                related_plan_ids.append(child_department_plan.id)
                if child_department_plan.additional_objective_ids:
                    if additional_objective_ids is None:
                        additional_objective_ids = child_department_plan.additional_objective_ids
                    else:
                        additional_objective_ids = additional_objective_ids | child_department_plan.additional_objective_ids
                child_dep_plan_objective_year_items = child_department_plan.kpi_objective_month_main_id.item_ids.mapped(
                    'kpi_objective_year_item_id')

                for oyi in child_dep_plan_objective_year_items:
                    if oyi not in objective_year_item_list:
                        objective_year_item_list.append(oyi)

                department_val['plan_state'] = child_department_plan.state
                department_val['objective_month_main_state'] = child_department_plan.kpi_objective_month_main_id.kpi_objective_year_main_id.state
                department_val['plan_id'] = child_department_plan.id
                child_department_plans_summary['has_plan'].append(
                    department_val)

                if child_department_plan.state == 'active':
                    active_plan_count += 1

            for plan_item in child_department_plan.item_ids:
                child_department_plan_items.append(plan_item)

        return active_plan_count, child_department_plan_items, objective_year_item_list, child_department_plans_summary, related_plan_ids, kpi_objective_month_main_id, kpi_objective_main_data, additional_objective_ids

    def create_new_version(self, code, name, version):
        action_case = self.check_create(self.department_id.id, self.monthly_period_id.id)
        if action_case.get('case', 0) != 2 or action_case.get('case_type', '') != 'can_upgrade':
            raise ValidationError('Không thể nâng cấp phiên bản Kế hoạch!')
        plan_val = {
            'code': code,
            'name': name,
            'old_version_id': self.id,
            'version': version,
            'monthly_period_id': self.monthly_period_id.id,
            'department_id': self.department_id.id,
        }
        items_data = []
        # Nếu có đơn vị con thì copy kế hoạch đơn vị con đã duyệt, nếu không có thì clone từ bản cũ
        if not self.department_id.child_ids:
            # plan_val['kpi_objective_month_main_id'] = self.kpi_objective_month_main_id.id if self.kpi_objective_month_main_id else False
            if self.kpi_objective_month_main_id.kpi_objective_year_main_id.state == 'inactive':
                division_department = self.department_id.get_org_level_3(self.department_id)
                lastest_objective = self.env['kpi.objective.year.month.main'].search(
                    [('kpi_objective_year_main_id.state', '=', 'active'),
                     ('monthly_period_id', '=', self.monthly_period_id.id),
                     ('kpi_objective_year_main_id.department_id', '=', division_department.id)],
                    limit=1, order='create_date DESC')
                plan_val['kpi_objective_month_main_id'] = lastest_objective.id if lastest_objective else self.kpi_objective_month_main_id.id
            else:
                plan_val['kpi_objective_month_main_id'] = self.kpi_objective_month_main_id.id
            plan_val['related_plan_ids'] = [(6, 0, self.related_plan_ids.ids)]
            plan_val['additional_objective_ids'] = [(6, 0, self.additional_objective_ids.ids)]
            for item in self.item_ids:
                item_val = {
                    'request_id': item.request_id.id,
                    'source_item_id': item.source_item_id.id,
                    'objective_month_item_id': item.objective_month_item_id.id
                }
                items_data.append((0, 0, item_val))
        else:
            active_plan_count, child_department_plan_items, objective_year_item_list, child_department_plans_summary, related_plan_ids, kpi_objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_plans(
                self.department_id.child_ids, self.monthly_period_id.id)
            if active_plan_count != len(self.department_id.child_ids):
                raise ValidationError('Kế hoạch của đơn vị cấp dưới chưa có hiệu lực!')
            plan_val['related_plan_ids'] = [(6, 0, related_plan_ids)]
            if additional_objective_ids is not None:
                plan_val['additional_objective_ids'] = [(6, 0, additional_objective_ids.ids)]
            plan_val['kpi_objective_month_main_id'] = kpi_objective_month_main_id
            item_group_by_data = {}
            for item in child_department_plan_items:
                if item.objective_month_item_id.id not in item_group_by_data:
                    item_group_by_data[item.objective_month_item_id.id] = {
                        'request_ids': [item.request_id.id],
                        'details': {item.request_id.id: item.id}
                    }
                else:
                    if item.request_id.id not in item_group_by_data[item.objective_month_item_id.id]['request_ids']:
                        item_group_by_data[item.objective_month_item_id.id]['request_ids'].append(item.request_id.id)
                        item_group_by_data[item.objective_month_item_id.id]['details'][item.request_id.id] = item.id
            for objective_month_item_id in item_group_by_data:
                for request_id in item_group_by_data[objective_month_item_id]['details']:
                    item_val = {
                        'request_id': request_id,
                        'source_item_id': item_group_by_data[objective_month_item_id]['details'][request_id],
                        'objective_month_item_id': objective_month_item_id
                    }
                    items_data.append((0, 0, item_val))
        plan_val['item_ids'] = items_data
        plan = self.create(plan_val)
        return {
            'record': plan.get_detail()
        }

    def update_plan(self, data, submit=False):
        if self.state != 'draft':
            raise ValidationError('Chỉ có thể chỉnh sửa Mục tiêu đang soạn thảo!')
        self.validate_editable(self.monthly_period_id)
        items = data.get('items', [])
        item_need_to_create = []
        item_ids = []
        for item in items:
            if not item.get('item_id', False):
                item_need_to_create.append(
                    {
                        'plan_id': self.id,
                        'request_id': item.get('request_id', False),
                        'objective_month_item_id': item.get('objective_month_item_id', False)
                    }
                )
            else:
                item_ids.append(item.get('item_id', False))
        for item_record in self.item_ids:
            if item_record.id not in item_ids:
                item_record.unlink()
        if len(item_need_to_create) > 0:
            self.env['kpi.plan.month.item'].create(item_need_to_create)
        additional_objective_ids = data.get('additional_objective_ids', None)
        if additional_objective_ids is not None:
            self.additional_objective_ids = [(6, 0, additional_objective_ids)]
        if submit:
            self.create_request()
        return self.get_detail()

    def check_create(self, department_id=False, monthly_period_id=False):
        """
            API check tồn tại bản ghi Kế hoạch chưa:
            case 1: Tồn tại bản ghi ở trang thái ĐANG SOẠN THẢO => Chuyển đến màn chỉnh sửa
            case 2: Tồn tại bản ghi ở trang thái CHỜ DUYỆT hoặc ĐÃ DUYỆT => Luồng nâng version
            case 3: Chưa tồn tại bản ghi nào
                3.1 Nếu có đơn vị con:
                    3.1.1: Nếu tồn tại bản ghi kế hoạch đơn vị con đang ở trạng thái ĐANG SOẠN THẢO hoặc CHƯA CÓ => hệ thống thông báo lỗi và summary data bản ghi
                    3.1.2: Tạo mới và copy nội dụng các  bản ghi version của đơn vị con mới nhất được duyệt
                3.2 Nếu không có đơn vị con => Hệ thống hiển thị màn hình tạo kế hoạch công việc, hệ thống liệt kê toàn bộ bảng mục tiêu công việc của Khối mà đơn vị trực thuộc trên danh mục Mục tiêu để NSD lựa chọn kéo công việc vào kế hoạch
        """
        if not department_id or not monthly_period_id:
            raise ValidationError('Thiếu dữ liệu đơn vị hoặc Kỳ kế hoạch!')

        monthly_period = self.env['kpi.masterdata.monthly.period'].browse(monthly_period_id)
        if not monthly_period.exists():
            raise ValidationError('Không tồn tại bản ghi Kỳ kế hoạch!')

        exist_record = self.search([('department_id', '=', department_id),
                                    ('monthly_period_id', '=',
                                     monthly_period_id)], limit=1, order='create_date DESC')
        current_department = self.env['hr.department'].browse(department_id)
        if not current_department:
            raise ValidationError(
                f'Không tìm thấy phòng ban với ID {department_id}!')
        division_department = current_department.get_org_level_3(
                current_department)

        if not division_department:
            raise ValidationError(
                f'Không tìm thấy Khối của phòng ban với ID {department_id}!')

        if not exist_record:
            lastest_record = self.search([('state', 'in', ['cancel', 'refuse']),
                                          ('department_id', '=', department_id),
                                          ('monthly_period_id', '=', monthly_period_id)],
                                         limit=1, order='create_date DESC')

            case = 3
            case_type = 'create'
            objective_month_main_id = False
            related_plan_ids = []
            objectives_data = []
            additional_objective = []
            child_department_plans_summary = {'has_plan': [], 'no_plan': []}
            kpi_objective_main_data = {}

            child_departments = self.env['hr.department'].search([('parent_id', '=', department_id)])

            if not child_departments:
                division_objective = self.env['kpi.objective.year.month.main'].search(
                    [('kpi_objective_year_main_id.state', 'in', ['active', 'wait']),
                     ('monthly_period_id', '=', monthly_period_id),
                     ('kpi_objective_year_main_id.department_id', '=', division_department.id)],
                    limit=1)

                if not division_objective or not division_objective.item_ids:
                    raise ValidationError('Chưa có mục tiêu Khối!')
                else:
                    objectives_dict = {}
                    objective_month_main_id = division_objective.id
                    if division_objective.kpi_objective_year_main_id:
                        kpi_objective_main_data = self.get_kpi_objective_main_data(division_objective)

                    for item in division_objective.item_ids:
                        item_data = {
                            'id': item.id,
                            'name': item.month_objective_name or '',
                            'code': item.month_objective_code or '',
                        }
                        objective_month_item_type_id = item.kpi_objective_year_item_id.type_id
                        if objective_month_item_type_id:
                            item_data['type_id'] = {
                                'id': objective_month_item_type_id.id or 0,
                                'name': objective_month_item_type_id.name or '',
                                'code': objective_month_item_type_id.code or '',
                            }
                            if objective_month_item_type_id.service_ids:
                                default_service = objective_month_item_type_id.service_ids[0]
                                item_data['service_id'] = {
                                    'id': default_service.id or 0,
                                    'name': default_service.name or '',
                                    'code': default_service.code or '',
                                }
                        if item.kpi_objective_year_item_id and item.kpi_objective_year_item_id.id not in objectives_dict:
                            objectives_dict[item.kpi_objective_year_item_id.id] = {
                                'name': item.kpi_objective_year_item_id.year_objective_name or '',
                                'code': item.kpi_objective_year_item_id.year_objective_code or '',
                                'obj_month_items': [item_data]
                            }
                        else:
                            objectives_dict[item.kpi_objective_year_item_id.id]['obj_month_items'].append(item_data)

                    for obj_year_item_id in objectives_dict:
                        objectives_data.append({
                            'obj_year_item_id': obj_year_item_id,
                            'obj_year_item_name': objectives_dict[obj_year_item_id]['name'],
                            'obj_year_item_code': objectives_dict[obj_year_item_id]['code'],
                            'obj_month_items': objectives_dict[obj_year_item_id]['obj_month_items'],
                        })
            else:
                active_plan_count, child_department_plan_items, objective_year_item_list, child_department_plans_summary, related_plan_ids, objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_plans(
                    child_departments, monthly_period_id)

                if active_plan_count != len(child_departments):
                    case_type = 'error'
                else:
                    child_request_ids = set(
                        item.request_id.id for item in child_department_plan_items
                    )
                    objectives_data = self.group_by_plan_items(child_department_plan_items, objective_year_item_list,
                                                               monthly_period_id, child_request_ids=child_request_ids, additional_objective_ids=additional_objective_ids)
                    if additional_objective_ids is not None:
                        additional_objective = additional_objective_ids.ids

            data = {
                'case': case,
                'case_type': case_type,
                'lastest_version': lastest_record.version or '',
                'lastest_version_detail': lastest_record.get_detail(),
                'objective_month_main_id': objective_month_main_id,
                'kpi_objective_main_id': kpi_objective_main_data,  # ← ĐÃ CÓ
                'monthly_period_id': monthly_period.get_detail(),
                'yearly_period_id': monthly_period.yearly_period_id.get_detail(),
                'related_plan_ids': related_plan_ids,
                'child_department_plans_summary': child_department_plans_summary,
                'additional_objective_ids': additional_objective,
                'objectives_data': objectives_data
            }
        else:
            if exist_record.state == 'draft':
                data = {'case': 1, 'record_id': exist_record.get_detail()}
            else:
                lastest_division_objective_data = {}
                child_department_plans_summary = {'has_plan': [], 'no_plan': []}
                case_type = 'can_upgrade'
                if exist_record.department_id.child_ids:
                    has_child_department = True
                    active_plan_count, child_department_plan_items, objective_year_item_list, child_department_plans_summary, related_plan_ids, kpi_objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_plans(
                        exist_record.department_id.child_ids, monthly_period_id)

                    if active_plan_count != len(exist_record.department_id.child_ids):
                        case_type = 'error'
                else:
                    has_child_department = False
                    # Nếu Mục tiêu của Kế hoạch cũ hết hạn (nâng cấp thành công) thì load dữ liệu Mục tiêu hiệu lực mới nhất
                    # if exist_record.kpi_objective_month_main_id.kpi_objective_year_main_id.state == 'inactive':
                    #     lastest_division_objective = self.env['kpi.objective.year.month.main'].search(
                    #         [('kpi_objective_year_main_id.state', '=', 'active'),
                    #          ('monthly_period_id', '=', monthly_period_id),
                    #          ('kpi_objective_year_main_id.department_id', '=', division_department.id)],
                    #         limit=1, order='create_date DESC')
                    #
                    #     if lastest_division_objective:
                    #         objectives_data, objective_month_main_id = self.get_group_by_objective_data(
                    #             lastest_division_objective)
                    #         lastest_division_objective_data = {
                    #             'objective_month_main_id': objective_month_main_id,
                    #             'objectives_data': objectives_data,
                    #         }
                data = {
                    'case': 2,
                    'case_type': case_type,
                    'child_department_plans_summary': child_department_plans_summary,
                    'has_child_department': has_child_department,
                    'lastest_division_objective_data': lastest_division_objective_data,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    def get_group_by_objective_data(self, objective_record):
        objectives_dict = {}
        objectives_data = []
        objective_month_main_id = objective_record.id
        for item in objective_record.item_ids:
            item_data = {
                'id': item.id,
                'name': item.month_objective_name or '',
                'code': item.month_objective_code or '',
            }
            objective_month_item_type_id = item.kpi_objective_year_item_id.type_id
            if objective_month_item_type_id:
                item_data['type_id'] = {
                    'id': objective_month_item_type_id.id or 0,
                    'name': objective_month_item_type_id.name or '',
                    'code': objective_month_item_type_id.code or '',
                }
                if objective_month_item_type_id.service_ids:
                    default_service = objective_month_item_type_id.service_ids[0]
                    item_data['service_id'] = {
                        'id': default_service.id or 0,
                        'name': default_service.name or '',
                        'code': default_service.code or '',
                    }
            if item.kpi_objective_year_item_id and item.kpi_objective_year_item_id.id not in objectives_dict:
                objectives_dict[item.kpi_objective_year_item_id.id] = {
                    'name': item.kpi_objective_year_item_id.year_objective_name or '',
                    'code': item.kpi_objective_year_item_id.year_objective_code or '',
                    'obj_month_items': [item_data]
                }
            else:
                objectives_dict[item.kpi_objective_year_item_id.id][
                    'obj_month_items'].append(item_data)
        for obj_year_item_id in objectives_dict:
            objectives_data.append({
                'obj_year_item_id': obj_year_item_id,
                'obj_year_item_name': objectives_dict[obj_year_item_id]['name'],
                'obj_year_item_code': objectives_dict[obj_year_item_id]['code'],
                'obj_month_items': objectives_dict[obj_year_item_id][
                    'obj_month_items'],
            })
        return objectives_data, objective_month_main_id

    def group_by_plan_items(self, items, objective_year_items=[], monthly_period_id=False, child_request_ids=None, additional_objective_ids=None):
        data = [] # Nhóm theo Mục tiêu năm > Mục tiêu cụ thể trong kỳ > Công việc cha (nếu có)
        if len(objective_year_items) == 0:
            objective_year_items = self.env['kpi.objective.year.item']
        if child_request_ids is None:
            child_request_ids = set()
        if self.related_plan_ids:
            child_request_ids = child_request_ids | set(
                self.related_plan_ids.mapped('item_ids.request_id').ids
            )
        if self.kpi_objective_month_main_id:
            objective_year_items = self.kpi_objective_month_main_id.item_ids.mapped('kpi_objective_year_item_id')
        if self.related_plan_ids:
            objective_year_items = self.related_plan_ids.kpi_objective_month_main_id.item_ids.mapped('kpi_objective_year_item_id')
        if additional_objective_ids is not None:
            objective_year_items = objective_year_items | additional_objective_ids.mapped('kpi_objective_year_item_id')
        if self.monthly_period_id:
            monthly_period_id = self.monthly_period_id.id
        for objective_year_item in objective_year_items:
            objective_year_item_val = {
                'obj_year_item_id': objective_year_item.id,
                'obj_year_item_name': objective_year_item.year_objective_name or '',
                'obj_year_item_code': objective_year_item.year_objective_code or '',
                'obj_month_items': [],
            }
            for objective_month_item in objective_year_item.objective_month_item_ids:
                if (additional_objective_ids is not None and objective_month_item.id in additional_objective_ids.ids) or objective_month_item.kpi_objective_year_month_main_id.monthly_period_id.id == monthly_period_id:
                    objective_month_item_val = {
                        'id': objective_month_item.id,
                        'name': objective_month_item.month_objective_name or '',
                        'code': objective_month_item.month_objective_code or '',
                        'monthly_period_id': objective_month_item.kpi_objective_year_month_main_id.monthly_period_id.get_detail(),
                        'requests': [],
                        'number_items': len(items)
                    }
                    objective_month_item_type_id = objective_month_item.kpi_objective_year_item_id.type_id
                    if objective_month_item_type_id:
                        objective_month_item_val['type_id'] = {
                            'id': objective_month_item_type_id.id or 0,
                            'name': objective_month_item_type_id.name or '',
                            'code': objective_month_item_type_id.code or '',
                        }
                        if objective_month_item_type_id.service_ids:
                            default_service = objective_month_item_type_id.service_ids[0]
                            objective_month_item_val['service_id'] = {
                                'id': default_service.id or 0,
                                'name': default_service.name or '',
                                'code': default_service.code or '',
                            }
                    obj_request_ids = []
                    for plan_item in items:
                        if plan_item.objective_year_item_id == objective_year_item and plan_item.objective_month_item_id == objective_month_item:
                            if plan_item.request_id.id in obj_request_ids:
                                continue
                            obj_request_ids.append(plan_item.request_id.id)
                            request_val = self._get_request_summary_data(plan_item.request_id)
                            request_val['item_id'] = plan_item.id
                            request_val['source_item_id'] = plan_item.source_item_id.id
                            request_val['is_from_child_plan'] = plan_item.request_id.id in child_request_ids
                            request_val['item_create_uid'] = {
                                'id': plan_item.create_uid.id,
                                'name': plan_item.create_uid.name,
                            }
                            objective_month_item_val['requests'].append(request_val)
                    objective_year_item_val['obj_month_items'].append(objective_month_item_val)
            data.append(objective_year_item_val)
        return data

    # Danh sách mục tiêu cụ thể của tháng
    def get_objective_month_item(self, filter_conditions,
                                 sort='month_objective_name ASC'):
        keyword = filter_conditions.get('keyword', False)
        objective_month_main_id = filter_conditions.get(
            'objective_month_main_id', False)
        domain = [
            ('kpi_objective_year_month_main_id', '=', objective_month_main_id)]
        if keyword:
            domain.extend(['|', '|',
                           ('kpi_objective_year_item_id.year_objective_name',
                            'ilike', keyword.strip()),
                           ('month_objective_name', 'ilike', keyword.strip()),
                           ('plan_item_ids.request_id', 'ilike',
                            keyword.strip())])
        objective_month_items = self.env[
            'kpi.objective.year.month.item'].search(domain, order=sort)
        month_items_dict = {}  # key là ID mục tiêu năm, value là obj dữ liệu đi kèm
        lang = get_lang(self.env)
        for item in objective_month_items:
            objective_request = []
            for line in item.plan_item_ids:
                if line.plan_id != self:
                    continue
                # nhóm theo Công việc > Danh mục KPI
                # mỗi công việc gán với nhiều KPI, mỗi KPI gán với nhiều tiêu chí KPI
                target_kpi_group_by_kpi = self.get_target_kpi_group_by_kpi(line)
                for kpi_id in target_kpi_group_by_kpi:
                    kpi_data = target_kpi_group_by_kpi[kpi_id]
                    objective_request.append(
                        self.get_request_data_for_kpi(line.request_id, lang,
                                                      kpi_data))
            item_data = {
                'id': item.id,
                'name': item.month_objective_name or '',
                'code': item.month_objective_code or '',
                'requests': objective_request
            }
            if item.kpi_objective_year_item_id.id not in month_items_dict:
                month_items_dict[item.kpi_objective_year_item_id.id] = {
                    'name': item.kpi_objective_year_item_id.year_objective_name,
                    'code': item.kpi_objective_year_item_id.year_objective_code,
                    'month_items': [item_data]
                }
            else:
                month_items_dict[item.kpi_objective_year_item_id.id][
                    'month_items'].append(item_data)
        data = []
        for objective_year_id in month_items_dict:
            data.append({
                'id': objective_year_id,
                'name': month_items_dict[objective_year_id]['name'],
                'code': month_items_dict[objective_year_id]['code'],
                'month_items': month_items_dict[objective_year_id][
                    'month_items'],
            })
        return {
            'records': data
        }

    # Chi tiết mục tiêu cụ thể trong tháng
    def get_objective_month_item_detail(self, item_id):
        if not item_id:
            raise ValidationError('Thiếu ID mục tiêu!')
        objective_month_item = self.env['kpi.objective.year.month.item'].search(
            [('id', '=', item_id)])
        if not objective_month_item:
            raise ValidationError('Không tồn tại bản ghi!')
        objective_request = []
        for line in objective_month_item.plan_item_ids:
            if line.plan_id != self:
                continue
            objective_request.append({
                'id': line.request_id.id or 0,
                'name': line.request_id.name or '',
                'type': line.request_id.type or '',
                'name_request': line.request_id.name_request or '',
                'execution_start_date': line.request_id.execution_start_date or '',
                'execution_end_date': line.request_id.execution_end_date or '',
            })
        return {
            'id': objective_month_item.id,
            'name': objective_month_item.month_objective_name or '',
            'code': objective_month_item.month_objective_code or '',
            'state': objective_month_item.kpi_objective_year_item_id.kpi_objective_year_main_id.state or '',
            'department_id': {
                'id': objective_month_item.kpi_objective_year_item_id.kpi_objective_year_main_id.department_id.id or 0,
                'name': objective_month_item.kpi_objective_year_item_id.kpi_objective_year_main_id.department_id.name or '',
                'code': objective_month_item.kpi_objective_year_item_id.kpi_objective_year_main_id.department_id.code or '',
            },
            'create_date': objective_month_item.create_date,
            'type_id': self.get_request_type_data(
                objective_month_item.kpi_objective_year_item_id.type_id),
            'parent_type_id': self.get_request_type_data(
                objective_month_item.kpi_objective_year_item_id.type_id.parent_id),
            'service_id': {
                'id': objective_month_item.kpi_objective_year_item_id.service_id.id or 0,
                'name': objective_month_item.kpi_objective_year_item_id.service_id.name or '',
                'code': objective_month_item.kpi_objective_year_item_id.service_id.code or '',
            },
            'requests': objective_request
        }

    # Bổ sung thông tin (gán công việc/KPI cho kế hoạch cụ thể trong tháng)
    def update_request_kpi_for_plan(self, item_id, plan_id, data):
        request_id = data.get('request_id', False)
        kpi_criteria_ids = data.get('kpi_criteria_ids', [])
        if not item_id or not request_id or not plan_id or not kpi_criteria_ids:
            raise ValidationError('Thiếu thông tin!')
        plan = self.search([('id', '=', plan_id)])
        if not plan:
            raise ValidationError('Không tồn tại bản ghi Kế hoạch!')
        if plan.state != 'draft':
            raise ValidationError(
                'Chỉ có thể chỉnh sửa Kế hoạch đang soạn thảo!')
        # check record plan item gán với công việc và kế hoạch tháng tương ứng
        # nếu chưa có thì tạo mới, nếu có rồi thì append thêm
        plan_item = self.env['kpi.plan.month.item'].search(
            [('plan_id', '=', plan_id), ('request_id', '=', request_id),
             ('objective_month_item_id', '=', item_id)], limit=1)
        if not plan_item:
            plan_item_vals = {
                'plan_id': plan_id,
                'objective_month_item_id': item_id,
                'request_id': request_id,
                'target_kpi_ids': [(0, 0, {
                    'kpi_criteria_id': kpi_criteria_id
                }) for kpi_criteria_id in kpi_criteria_ids]}
            self.env['kpi.plan.month.item'].create(plan_item_vals)
        else:
            exist_criteria_ids = plan_item.target_kpi_ids.kpi_criteria_id.ids
            item_target_kpi_vals = []
            for kpi_criteria_id in kpi_criteria_ids:
                if kpi_criteria_id not in exist_criteria_ids:
                    item_target_kpi_vals.append({
                        'plan_item_id': plan_item.id,
                        'kpi_criteria_id': kpi_criteria_id
                    })
            if len(item_target_kpi_vals) > 0:
                self.env['kpi.plan.month.item.target.kpi'].create(
                    item_target_kpi_vals)
        return item_id

    # danh sách kế hoạch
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
                ['|', '|', '|', ('version', 'ilike', keyword.strip()),
                 ('name', 'ilike', keyword.strip()),('code', 'ilike', keyword.strip()),
                 ('request_ids.name', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend(
                [('department_id', 'in', department_ids)])
        if yearly_period_id:
            domain.extend(
                [('monthly_period_id.yearly_period_id', '=', yearly_period_id)])
        if monthly_period_ids:
            domain.extend(
                [('monthly_period_id', 'in', monthly_period_ids)])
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
            to_date = datetime.strptime(to_date_str, '%Y-%m-%d') + relativedelta(days=1) - diff_tz
            domain.extend([('create_date', '<', to_date)])
        offset = limit * (page - 1)
        plan_list = self.search(domain, offset=offset, limit=limit,
                                order=sort)
        total_record = self.search_count(domain)
        data = []
        for plan in plan_list:
            plan_data = plan.get_data_for_list()
            data.append(plan_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    # Thông tin chi tiết
    def get_data_for_list(self):
        return self.get_plan_data()

    def get_target_kpi_group_by_kpi(self, item):
        target_kpi_group_by_kpi = {}
        for target in item.target_kpi_ids.sorted(key=lambda r: r.id, reverse=True):
            if target.kpi_id.id not in target_kpi_group_by_kpi:
                target_kpi_group_by_kpi[target.kpi_id.id] = {
                    'kpi_id': {
                        'id': target.kpi_id.id or 0,
                        'name': target.kpi_id.kpi_name or '',
                        'code': target.kpi_id.kpi_code or '',
                    },
                    'kpi_criteria_id': [
                        self.get_kpi_criteria_detail(target.kpi_criteria_id)
                    ]
                }
            else:
                target_kpi_group_by_kpi[target.kpi_id.id][
                    'kpi_criteria_id'].append(
                    self.get_kpi_criteria_detail(target.kpi_criteria_id))
        return target_kpi_group_by_kpi

    def get_kpi_criteria_detail(self, rec):
        return {
            'id': rec.id or 0,
            'name': rec.kpi_criteria_name or '',
            'code': rec.kpi_criteria_code or '',
        }

    def get_request_data_for_kpi(self, request_id, lang, kpi_data):
        deadline_date = lang.get_format_datetime_for_api(
            request_id.deadline_date,
            type='datetime_format') if request_id.deadline_date else ''
        assign_date = lang.get_format_datetime_for_api(
            request_id.date_assigned,
            type='datetime_format') if request_id.date_assigned else ''
        default_impact_label_dict = dict(
            request_id._fields['default_impact']._description_selection(
                request_id.env))
        default_impact_label = default_impact_label_dict.get(
            request_id.default_impact, '') or ''
        default_impact = {
            'code': request_id.default_impact,
            'name': default_impact_label,
        }
        return {
            'id': request_id.id or 0,
            'name': request_id.name or '',
            'type': request_id.type or '',
            'name_request': request_id.name_request or '',
            'execution_start_date': request_id.execution_start_date or '',
            'execution_end_date': request_id.execution_end_date or '',
            'bas_limit_time': request_id.get_bas_limit_time_format(),
            'state': request_id.get_style_by_status(),
            'deadline_date': deadline_date,
            'assign_date': assign_date,
            'default_impact': default_impact,
            'kpi_data': kpi_data,
            'category_id': {
                'id': request_id.category_id.id or 0,
                'name': request_id.category_id.name or '',
            },
            'project_management_id': {
                'id': request_id.project_management_id.id or 0,
                'name': request_id.project_management_id.name or '',
            },
            'type_id': {
                'id': request_id.type_id.id or 0,
                'name': request_id.type_id.name or '',
            },
            'service_id': {
                'id': request_id.service_id.id or 0,
                'name': request_id.service_id.name or '',
            },
        }

    # clone/duplicate/copy KH
    def clone_plan(self, clone_year=None, clone_month=None, clone_department_id=None):
        objective_month_main = self.kpi_objective_month_main_id
        if clone_year is not None and clone_month is not None and clone_department_id is not None:
            objective_month_main = self.env[
                'kpi.objective.year.month.main'].search(
                [('month', '=', str(clone_month)),
                 ('kpi_objective_year_main_id.year', '=', clone_year),
                 ('kpi_objective_year_main_id.department_id', '=',
                  clone_department_id),
                 ('kpi_objective_year_main_id.state', '=', 'active')], limit=1)
            if not objective_month_main:
                raise ValidationError('Không tìm thấy mục tiêu tháng!')
        department_id = objective_month_main.kpi_objective_year_main_id.department_id.id
        year = objective_month_main.kpi_objective_year_main_id.year
        month = objective_month_main.month
        items_vals = []
        for item in self.item_ids:
            target_vals = []
            for target in item.target_kpi_ids:
                target_vals.append((0, 0, {
                    'kpi_criteria_id': target.kpi_criteria_id.id
                }))
            items_vals.append((0, 0, {
                'request_id': item.request_id.id,
                'objective_month_item_id': item.objective_month_item_id.id,
                'target_kpi_ids': target_vals,
            }))
        plan_vals = {
            'kpi_objective_month_main_id': objective_month_main.id,
            'old_version_id': self.id,
            'item_ids': items_vals,
            'version': self._generate_plan_code(department_id, year, month),
        }
        plan = self.create(plan_vals)
        return plan.get_data_for_list()

    def export_plan(self):
        file = self._create_export_excel_file()
        return {
            "file": base64.b64encode(file.read())
        }

    def _create_export_excel_file(self):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self.env['request.utils'].get_cell_format(workbook)
        self.create_plan_data_file(sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def create_plan_data_file(self, sheet, style_dict):
        sheet.set_column(2, 2, 40)
        sheet.set_column(6, 6, 40)
        sheet.set_column(7, 7, 40)

        sheet.merge_range(1, 1, 1, 7, 'KẾ HOẠCH CÔNG VIỆC ',
                          style_dict['eighteen_normal_header_center'])
        sheet.write(2, 2, 'Đơn vị')
        sheet.write(2, 3,
                    self.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.name or '')

        sheet.write(3, 2, 'Version')
        sheet.write(3, 3, self.version or '')

        period = f"{self.kpi_objective_month_main_id.month}/{self.kpi_objective_month_main_id.kpi_objective_year_main_id.year}"
        sheet.write(2, 5, 'Kỳ khai báo')
        sheet.write(2, 6, period)
        sheet.write(3, 5, 'Version sao chép:')
        sheet.write(3, 6, self.old_version_id.version or '')

        sheet.write(5, 1, 'Mã mục tiêu', style_dict['table_header_center'])
        sheet.write(5, 2, 'Tên mục tiêu tháng',
                    style_dict['table_header_center'])
        sheet.write(5, 3, 'Mã công việc', style_dict['table_header_center'])
        sheet.write(5, 4, 'Tiêu đề công việc',
                    style_dict['table_header_center'])
        sheet.write(5, 5, 'Thời gian thực hiện',
                    style_dict['table_header_center'])
        sheet.write(5, 6, 'KPI theo mục tiêu công việc',
                    style_dict['table_header_center'])
        sheet.write(5, 7, 'Tiêu chí kết quả cần đạt được theo KPI',
                    style_dict['table_header_center'])
        data_row = 6
        for item in self.item_ids:
            objective_code = item.objective_month_item_id.month_objective_code or ''
            objective_name = item.objective_month_item_id.month_objective_name or ''
            request_name = item.request_id.name or ''
            request_code = item.request_id.name_request or ''
            request_period_list = []
            if item.request_id.execution_start_date:
                request_period_list.append(
                    item.request_id.execution_start_date.strftime('%d/%m/%Y'))
            if item.request_id.execution_end_date:
                request_period_list.append(
                    item.request_id.execution_end_date.strftime('%d/%m/%Y'))
            request_period_str = ' - '.join(request_period_list)
            kpi_info = ''
            kpi_criteria_info = ''
            if item.target_kpi_ids:
                if item.target_kpi_ids[0].kpi_id:
                    kpi_info = f"[{item.target_kpi_ids[0].kpi_id.kpi_code}]{item.target_kpi_ids[0].kpi_id.kpi_name}"
                if item.target_kpi_ids[0].kpi_criteria_id:
                    kpi_criteria_info = f"[{item.target_kpi_ids[0].kpi_criteria_id.kpi_criteria_code}]{item.target_kpi_ids[0].kpi_criteria_id.kpi_criteria_name}"
            sheet.write(data_row, 1, objective_code,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 2, objective_name,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 3, request_name,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 4, request_code,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 5, request_period_str,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 6, kpi_info,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 7, kpi_criteria_info,
                        style_dict['table_normal_left'])
            data_row += 1

    # Bỏ gán công việc cho mục tiêu
    def delete_plan_item(self, request_id, objective_month_item_id, plan_id,
                         kpi_id):
        if not request_id or not objective_month_item_id or not plan_id or not kpi_id:
            raise ValidationError('Thiếu dữ liệu!')
        plan_item_target = self.env['kpi.plan.month.item.target.kpi'].search(
            [('plan_item_id.request_id', '=', request_id), ('plan_item_id.plan_id', '=', plan_id),
             ('plan_item_id.objective_month_item_id', '=', objective_month_item_id),
             ('kpi_id', '=', kpi_id)])
        if not plan_item_target:
            raise ValidationError('Không tồn tại bản ghi công việc được gán!')
        else:
            if plan_item_target.plan_item_id.plan_id.state != 'draft':
                raise ValidationError(
                    'Chỉ có thể chỉnh sửa bản ghi đang soạn thảo!')
            plan_item = plan_item_target.plan_item_id
            plan_item_id = plan_item.id
            plan_item_target.unlink()
            if len(plan_item.target_kpi_ids) == 0:
                plan_item.unlink()
            return plan_item_id

    # Xóa kế hoạch
    def delete_plan(self, plan_id):
        if not plan_id:
            raise ValidationError('Thiếu dữ liệu!')
        plan = self.search([('id', '=', plan_id)])
        if not plan:
            raise ValidationError(
                'Không tồn tại bản ghi!')
        else:
            if plan.state != 'draft':
                raise ValidationError('Chỉ có thể xóa bản ghi đang soạn thảo!')
            plan_id = plan.id
            plan.item_ids.unlink()
            plan.unlink()
            return plan_id

    def get_plan_data(self):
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
            'monthly_period_id': self.monthly_period_id.get_detail(),
            'yearly_period_id': self.monthly_period_id.yearly_period_id.get_detail(),
            'old_version_id': {
                'id': self.old_version_id.id or 0,
                'version': self.old_version_id.version or '',
                'name': self.old_version_id.name or '',
            },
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
            'objective_month_main_id': self.kpi_objective_month_main_id.id or 0,
            'kpi_objective_main_id': self.get_kpi_objective_main_data(self.kpi_objective_month_main_id),
        }

    def get_kpi_objective_main_data(self, kpi_objective_month_main_id):
        return {
            'id': kpi_objective_month_main_id.kpi_objective_year_main_id.id or 0,
            'name': kpi_objective_month_main_id.kpi_objective_year_main_id.name or '',
            'code': kpi_objective_month_main_id.kpi_objective_year_main_id.code or '',
            'version': kpi_objective_month_main_id.kpi_objective_year_main_id.version or '',
            'state': kpi_objective_month_main_id.kpi_objective_year_main_id.state or '',
        }

    def get_detail(self):
        data = self.get_plan_data()
        data['items'] = self.group_by_plan_items(items=self.item_ids, additional_objective_ids=self.additional_objective_ids)
        data['additional_objective_ids'] = self.additional_objective_ids.ids
        child_department_plans_summary = {}
        if self.department_id.child_ids:
            active_plan_count, child_department_plan_items, objective_year_item_list, child_department_plans_summary, related_plan_ids, objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_plans(
                self.department_id.child_ids, self.monthly_period_id.id)
        data['child_department_plans_summary'] = child_department_plans_summary
        return data

    def get_request_type_data(self, type_id):
        return {
            'id': type_id.id or 0,
            'name': type_id.name or '',
            'code': type_id.code or '',
        }

    def _generate_plan_code(self, department_id, year, month):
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
            [('kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
              '=', department_id),
             ('kpi_objective_month_main_id.kpi_objective_year_main_id.year',
              '=', year), ('kpi_objective_month_main_id.month', '=', month)],
            order="id DESC", limit=1)
        exist_record_sequence = 0
        if exist_record and exist_record.version:
            exist_record_sequence = int(exist_record.version.split('.')[-1])
        index = exist_record_sequence + 1
        if month in [10, 11, 12, '10', '11', '12']:
            return f"KH.{str(year)[-2:]}{month}.{department_code}.{str(index).zfill(3)}"
        else:
            return f"KH.{str(year)[-2:]}0{month}.{department_code}.{str(index).zfill(3)}"

    def _validate_record_by_time(self, year, month):
        current_month = fields.Date.today().month
        current_year = fields.Date.today().year
        if year < current_year or (
                year == current_year and int(month) < current_month):
            raise ValidationError('Không thể thao tác với dữ liệu quá khứ!')

    # Tạo tờ trình
    def create_request(self):
        if not self.item_ids:
            raise ValidationError('Chưa gán công việc nào cho mục tiêu của Kế hoạch!')
        local_date = self.get_local_date()
        if self.monthly_period_id and self.monthly_period_id.modify_deadline and local_date > self.monthly_period_id.modify_deadline:
            raise ValidationError(
                f'Bạn không thể trình do đã vượt quá hạn chỉnh sửa {self.monthly_period_id.modify_deadline.strftime("%d/%m/%Y")}, vui lòng hủy bảng kế hoạch!')
        to_do_plans = self.search_count(
            [('state', 'in', ['draft', 'wait']),
             ('monthly_period_id', '=', self.monthly_period_id.id),
             ('id', '!=', self.id),
             ('department_id', '=', self.department_id.id)])
        if to_do_plans > 0:
            raise ValidationError('Vẫn còn tờ trình phiên bản kế hoạch trước đó đang đợi phê duyệt, vui lòng xử lý trước khi trình hiệu lực!')
        if self.kpi_objective_month_main_id:
            if self.kpi_objective_month_main_id.kpi_objective_year_main_id.state == 'wait':
                raise ValidationError(
                    'Phiên bản mục tiêu tương ứng đang chờ phê duyệt, không thể trình hiệu lực kế hoạch!')
            elif self.kpi_objective_month_main_id.kpi_objective_year_main_id.state not in ['active', 'inactive']:
                raise ValidationError('Phiên bản mục tiêu tương ứng chưa có hiệu lực!')
        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể trình hiệu lực ở trạng thái đang soạn thảo!')
        if len(self.request_ids) > 0:
            raise ValidationError('Kế hoạch đã được trình!')
        create_request_rule_env = self.env['kpi.masterdata.create.request.rule']
        author_department = self.department_id
        create_request_rule_domain = create_request_rule_env._prepare_rule_config_domain(
            author_department.id, self.env.user.employee_id.id, False, False,
            'plan')
        create_request_rule = create_request_rule_env.search(
            create_request_rule_domain, order="create_date desc", limit=1)
        if not create_request_rule:
            raise ValidationError('Chưa cấu hình quy tắc tạo tờ trình!')
        request_vals = create_request_rule._prepare_base_request_vals()
        request_vals['name_request'] = f"Phê duyệt Kế hoạch {self.department_id.name} {self.monthly_period_id.description}/{self.yearly_period_id.description}"
        request_vals['kpi_plan_id'] = self.id
        request = self.env['request.request'].action_create(request_vals)
        request.action_start()
        return request.id
    
    def get_request_query(self, filter_conditions=None, limit=None, page=None):
        department_id = filter_conditions and filter_conditions.get('department_id', False) or False
        keyword = filter_conditions and filter_conditions.get('keyword', False) or False
        exist_ids = filter_conditions and filter_conditions.get('exist_ids', []) or False
        query = """SELECT r.id
            FROM request_request r
            LEFT JOIN request_request p ON p.id = r.parent_id
            WHERE
                r.status NOT IN ('flag_cancel', 'flag_reject')"""
        if exist_ids:
            query += """ AND r.id NOT IN (%s)""" % ','.join([str(exist_id) for exist_id in exist_ids])
        if keyword:
            query += f""" AND (r.name ILIKE '%{keyword}%' OR r.name_request ILIKE '%{keyword}%')"""
        if department_id:
            query += """ AND (
                            (r.create_uid = %s AND r.assign_department IS NULL)
                            OR r.assign_department = %s
                        )
            """ % (str(self.env.user.id), department_id)
        else:
            query += """ AND (
                            (r.create_uid = %s AND r.assign_department IS NULL)
                            OR r.assign_department IS NULL
                        )
            """ % str(self.env.user.id)
        query += """ AND r.kpi_objective_year_main_id IS NULL
                AND r.kpi_plan_id IS NULL
                AND r.kpi_assign_id IS NULL
                AND (
                    r.parent_id IS NULL
                    OR (
                        p.kpi_objective_year_main_id IS NULL
                        AND p.kpi_plan_id IS NULL
                        AND p.kpi_assign_id IS NULL
                    )
                )
                AND (
                    r.status != 'started'
                    OR r.type != 'cms'
                    OR r.parent_id IS NOT NULL
                )
                AND (
                    r.status != 'closed'
                    OR r.flag_closed_change_status != 'refuse_request_request'
                )"""
        if limit:
            query += f""" LIMIT {str(limit)}"""
        if page and page > 0:
            offset = limit * (page - 1)
            query += f""" OFFSET {str(offset)}"""
        return query
        
    def get_request_domain(self, filter_conditions=None):
        # Lọc: ((Là người tạo và chưa có đơn vị thực hiện) hoặc đơn vị thực hiện là đơn vị làm kế hoạch) và (Loại là task hoặc dịch vụ hỗ trợ) và (trạng thái khác Hủy/ Từ chối) và chưa đc gán cho kế hoạch (khác hủy/ từ chối) nào
        #: Hiển thị: sort các bản ghi có deadline nằm trong kỳ lên đầu (FE), nhóm theo công việc cha
        department_id = filter_conditions.get('department_id', False)
        keyword = filter_conditions.get('keyword', False)
        # plan_request_ids = self.env['kpi.plan.month.item'].search(
        #     [('plan_id.state', 'not in', ['refuse', 'cancel'])]).request_id.ids
        # Loại bỏ: Hủy, Từ chối, công việc đã chọn
        exist_ids = filter_conditions.get('exist_ids', [])
        domain = [('status', 'not in', ['flag_cancel', 'flag_reject']), ('id', 'not in', exist_ids)]

        domain.extend([
            ('kpi_objective_year_main_id', '=', False),
            ('kpi_plan_id', '=', False),
            ('kpi_assign_id', '=', False)
        ])

        domain.extend([
            '|',
            ('parent_id', '=', False),  # Trường hợp không có cha thì mặc định thỏa mãn
            '&',  # Trường hợp có cha thì cha phải thỏa mãn 3 không
            ('parent_id.kpi_objective_year_main_id', '=', False),
            '&',
            ('parent_id.kpi_plan_id', '=', False),
            ('parent_id.kpi_assign_id', '=', False)
        ])

        # Loại bỏ: Bản nháp / Đang soạn thảo
        # Logic: Loại request có status='started' VÀ là CMS gốc (không có parent) VÀ do user hiện tại tạo
        domain.extend([
            '|',  # OR 1
            ('status', '!=', 'started'),
            '|',  # OR 2 (nested)
            ('type', '!=', 'cms'),
            ('parent_id', '!=', False),
        ])

        # Loại bỏ: Không duyệt
        # Logic: Loại request có status='closed' VÀ flag_closed_change_status='refuse_request_request'
        domain.extend([
            '|',
            ('status', '!=', 'closed'),  # Giữ lại nếu không phải 'closed'
            ('flag_closed_change_status', '!=', 'refuse_request_request'),  # Hoặc không phải 'Không duyệt'
        ])

        additional_domain = ['|', '&', ('create_uid', '=', self.env.user.id),
                             ('assign_department', '=', False),
                             ('assign_department', '=', department_id)]
        domain = expression.AND([domain, additional_domain])
        if keyword:
            domain = expression.AND([domain, ['|', ('name', 'ilike', keyword),
                                              ('name_request', 'ilike',
                                               keyword)]])
        return domain

    def get_request_for_plan(self, filter_conditions=None, limit=None, page=None):
        # domain = self.get_request_domain(filter_conditions)
        # if limit is None:
        #     request_records = self.env['request.request'].search(domain)
        #     total_record = len(request_records)
        # else:
        #     # Xử lý pagination với page
        #     if page and page > 0:
        #         offset = limit * (page - 1)
        #         request_records = self.env['request.request'].search(domain, offset=offset, limit=limit)
        #     else:
        #         request_records = self.env['request.request'].search(domain, limit=limit)
        #     total_record = self.env['request.request'].search_count(domain)
        total_query = self.get_request_query(filter_conditions)
        self.env.cr.execute(total_query)
        all_list = self.env.cr.dictfetchall()
        total_record = len(all_list)
        query = self.get_request_query(filter_conditions, limit, page)
        self.env.cr.execute(query)
        list_ids = self.env.cr.dictfetchall()
        ids = [int(item.get('id', False)) for item in list_ids]
        request_records = self.env['request.request'].browse(ids).exists()
        data_group = {}
        for rec in request_records:
            if rec.parent_id:
                parent = rec.parent_id
                if parent.id not in data_group:
                    parent_request_data = self._get_request_summary_data(parent)
                    parent_request_data['children'] = []
                    data_group[parent.id] = parent_request_data
                data_group[parent.id]['children'].append(self._get_request_summary_data(rec))
            else:
                if rec.id not in data_group:
                    request_data = self._get_request_summary_data(rec)
                    request_data['children'] = []
                    data_group[rec.id] = request_data
        results = list(data_group.values())
        return {
            'data': results,
            'total_record': total_record,
        }

    def _get_request_general_data(self, request):
        return {
            'id': request.id,
            'name': request.name or '',
            'name_request': request.name_request or '',
            'date_assigned': request.date_assigned or request.create_date,
            'deadline_date': request.deadline_date or '',
            'type': request.type or '',
            'expect_work_result': request.expect_work_result or '',
            'user_id': {
                'id': request.user_id.id or 0,
                'name': request.user_id.name or '',
                'email': request.user_id.email or '',
            },
            'display_type': request.display_type or '',
        }

    def _get_request_summary_data(self, request):
        create_uid = request.s_user_id if request.s_user_id else request.create_uid
        if request.partner_department_id:
            partner_department = request.partner_department_id
            author_department_id = {
                "id": partner_department.id or 0,
                "name": partner_department.name or '',
                "code": partner_department.code or '',
            }
        else:
            author_department = request.author_department_id
            author_department_id = {
                "id": author_department.id or 0,
                "name": author_department.name or '',
                "code": author_department.code or '',
            }
        assign_department = request.assign_department
        user_id = request.user_id
        service_id = request.service_id
        type_id = request.type_id
        category_id = request.category_id
        project_id = request.project_id
        document_type_id = request.document_type_id
        counter_unit = request.counter_unit_id
        user_current_department = create_uid.current_department_id
        return {
            'id': request.id,
            'name': request.name or '',
            'state': request.get_style_by_status(),
            'request_progress': request.get_display_request_progress(),
            'date_assigned': request.date_assigned or request.create_date,
            'type': request.type or '',
            'expect_work_result': request.expect_work_result or '',
            "assign_department": {
                "id": assign_department.id or 0,
                "name": assign_department.name or '',
                "code": assign_department.code or ''
            },
            'user_id': {
                'id': user_id.id or 0,
                'name': user_id.name or '',
                'email': user_id.email or '',
                'avatar': user_id.get_avatar_url(),
            },
            'service_id': {
                'id': service_id.id or 0,
                'name': service_id.name or '',
                'code': service_id.code or '',
            },
            'type_id': {
                'id': type_id.id or 0,
                'name': type_id.name or '',
                'code': type_id.code or '',
            },
            'category_id': {
                'id': category_id.id or 0,
                'name': category_id.name or '',
                'code': category_id.code or '',
            },
            'display_type': request.display_type or '',
            'deadline_date': request.deadline_date or '',
            'create_date': request.create_date or '',
            'name_request': request.name_request or '',
            'default_impact': request.default_impact,
            'actual_performance': request.actual_performance,
            'employee_actual_complete_date': request.employee_actual_complete_date or '',
            'bas_limit_time': request.get_bas_limit_time_format(),
            'project_id': {
                'id': project_id.id or 0,
                'name': project_id.name or '',
                'code': project_id.code or '',
                'name_sap': project_id.name_sap or '',
            },
            'number_of_artifacts': request.number_of_artifacts,
            'document_type_id': {
                'id': document_type_id.id or 0,
                'name': document_type_id.name or '',
            },
            'counter_unit': {
                'id': counter_unit.id or 0,
                'name': counter_unit.name or '',
                'code': counter_unit.code or ''
            },
            "author_department_id": author_department_id,
            "request_create_uid": {
                "id": create_uid.id,
                "name": create_uid.name or '',
                "avatar": create_uid.get_avatar_url(),
                "login": create_uid.login,
                "email": create_uid.email or '',
                'user_department_id': {
                    'id': user_current_department.id,
                    'name': user_current_department.name,
                    'code': user_current_department.code or '',
                }
            },
            'is_from_child_plan': False,
        }

    def get_request_for_plan_v2(self, filter_conditions=None):
        # Lọc: ((Là người tạo và chưa có đơn vị thực hiện) hoặc đơn vị thực hiện là đơn vị làm kế hoạch) và (Loại là task hoặc dịch vụ hỗ trợ) và (trạng thái khác Hủy/ Từ chối) và chưa đc gán cho kế hoạch (khác hủy/ từ chối) nào
        #: Hiển thị: sort các bản ghi có deadline nằm trong kỳ lên đầu (FE), nhóm theo công việc cha
        department_id = filter_conditions.get('department_id', False)
        keyword = filter_conditions.get('keyword', False)
        plan_request_ids = self.env['kpi.plan.month.item'].search(
            [('plan_id.state', 'not in', ['refuse', 'cancel'])]).request_id.ids
        # Loại bỏ: Hủy, Từ chối
        domain = [('id', 'not in', plan_request_ids), ('status', 'not in', ['flag_cancel', 'flag_reject'])]

        domain.extend([
            ('kpi_objective_year_main_id', '=', False),
            ('kpi_plan_id', '=', False),
            ('kpi_assign_id', '=', False)
        ])

        domain.extend([
            '|',
            ('parent_id', '=', False),  # Trường hợp không có cha thì mặc định thỏa mãn
            '&',  # Trường hợp có cha thì cha phải thỏa mãn 3 không
            ('parent_id.kpi_objective_year_main_id', '=', False),
            '&',
            ('parent_id.kpi_plan_id', '=', False),
            ('parent_id.kpi_assign_id', '=', False)
        ])

        # Loại bỏ: Bản nháp / Đang soạn thảo
        # Logic: Loại request có status='started' VÀ là CMS gốc (không có parent) VÀ do user hiện tại tạo
        domain.extend([
            '|',  # OR 1
            ('status', '!=', 'started'),
            '|',  # OR 2 (nested)
            ('type', '!=', 'cms'),
            ('parent_id', '!=', False),
        ])

        # Loại bỏ: Không duyệt
        # Logic: Loại request có status='closed' VÀ flag_closed_change_status='refuse_request_request'
        domain.extend([
            '|',
            ('status', '!=', 'closed'),  # Giữ lại nếu không phải 'closed'
            ('flag_closed_change_status', '!=', 'refuse_request_request'),  # Hoặc không phải 'Không duyệt'
        ])

        additional_domain = ['|', '&', ('create_uid', '=', self.env.user.id),
                             ('assign_department', '=', False),
                             ('assign_department', '=', department_id)]
        domain = expression.AND([domain, additional_domain])
        if keyword:
            domain = expression.AND([domain, ['|', ('name', 'ilike', keyword),
                                              ('name_request', 'ilike',
                                               keyword)]])

        request_records = self.env['request.request'].search(domain)
        # Lấy parent_ids không nằm trong request_records
        request_ids_set = set(request_records.ids)
        parent_ids_to_load = set()
        for rec in request_records:
            if rec.parent_id and rec.parent_id.id not in request_ids_set:
                parent_ids_to_load.add(rec.parent_id.id)
        # Gộp records
        all_records = request_records
        if parent_ids_to_load:
            parent_records = self.env['request.request'].browse(list(parent_ids_to_load))
            all_records = request_records | parent_records

        # Lấy trước dữ liệu
        fields_to_read = [
            'id', 'name', 'status', 'flag_closed_change_status', 'request_progress',
            'date_assigned', 'create_date', 'type', 'expect_work_result', 'display_type',
            'deadline_date', 'name_request', 'default_impact', 'actual_performance',
            'employee_actual_complete_date', 'number_of_artifacts', 'bas_limit_time',
            'parent_id', 's_user_id', 'create_uid', 'partner_department_id',
            'author_department_id', 'assign_department', 'user_id', 'service_id',
            'type_id', 'category_id', 'project_id', 'document_type_id', 'counter_unit_id',
            'child_ids'
        ]
        records_data = {r['id']: r for r in all_records.read(fields_to_read)}
        user_ids = set()
        department_ids = set()
        service_ids = set()
        type_ids = set()
        category_ids = set()
        project_ids = set()
        document_type_ids = set()
        counter_unit_ids = set()

        # Điền id các bản ghi dữ liệu đã tải trước vào các set
        for data in records_data.values():
            if data.get('s_user_id'):
                user_ids.add(data['s_user_id'][0])
            if data.get('create_uid'):
                user_ids.add(data['create_uid'][0])
            if data.get('user_id'):
                user_ids.add(data['user_id'][0])
            if data.get('partner_department_id'):
                department_ids.add(data['partner_department_id'][0])
            if data.get('author_department_id'):
                department_ids.add(data['author_department_id'][0])
            if data.get('assign_department'):
                department_ids.add(data['assign_department'][0])
            if data.get('service_id'):
                service_ids.add(data['service_id'][0])
            if data.get('type_id'):
                type_ids.add(data['type_id'][0])
            if data.get('category_id'):
                category_ids.add(data['category_id'][0])
            if data.get('project_id'):
                project_ids.add(data['project_id'][0])
            if data.get('document_type_id'):
                document_type_ids.add(data['document_type_id'][0])
            if data.get('counter_unit_id'):
                counter_unit_ids.add(data['counter_unit_id'][0])

        # Lấy các dữ liệu từ danh sách set id
        users_data = {}
        if user_ids:
            users = self.env['res.users'].browse(list(user_ids)).read(
                ['id', 'name', 'email', 'login', 'current_department_id'])
            users_data = {u['id']: u for u in users}

        departments_data = {}
        if department_ids:
            departments = self.env['hr.department'].browse(list(department_ids)).read(['id', 'name', 'code'])
            departments_data = {d['id']: d for d in departments}

        # Load current_department_id của users
        user_dept_ids = set()
        for u in users_data.values():
            if u.get('current_department_id'):
                user_dept_ids.add(u['current_department_id'][0])
        if user_dept_ids:
            user_depts = self.env['hr.department'].browse(list(user_dept_ids)).read(['id', 'name', 'code'])
            for d in user_depts:
                if d['id'] not in departments_data:
                    departments_data[d['id']] = d

        services_data = {}
        if service_ids:
            services = self.env['generic.service'].browse(list(service_ids)).read(['id', 'name', 'code'])
            services_data = {s['id']: s for s in services}

        types_data = {}
        if type_ids:
            types = self.env['request.type'].browse(list(type_ids)).read(['id', 'name', 'code'])
            types_data = {t['id']: t for t in types}

        categories_data = {}
        if category_ids:
            categories = self.env['request.category'].browse(list(category_ids)).read(['id', 'name', 'code'])
            categories_data = {c['id']: c for c in categories}

        projects_data = {}
        if project_ids:
            projects = self.env['project.management'].browse(list(project_ids)).read(['id', 'name', 'code', 'name_sap'])
            projects_data = {p['id']: p for p in projects}

        document_types_data = {}
        if document_type_ids:
            doc_types = self.env['bas.document.type'].browse(list(document_type_ids)).read(['id', 'name'])
            document_types_data = {d['id']: d for d in doc_types}

        counter_units_data = {}
        if counter_unit_ids:
            counter_units = self.env['request.artifact.counter.unit'].browse(list(counter_unit_ids)).read(
                ['id', 'name', 'code'])
            counter_units_data = {c['id']: c for c in counter_units}

        # Lấy từ hàm get_style_by_status
        state_style_list = self.env['access.info.screen'].get_states('request.request', 'detail_request')
        state_style_dict = {s['code']: s for s in state_style_list}
        # Lấy từ hàm get_avatar_url_by_id
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        avatar_url_template = base_url + '/api/image/user_avatar/%s'

        # Lấy từ hàm get_avatar_url_by_id
        def get_avatar_url(user_id):
            return avatar_url_template % user_id if user_id else ''

        # Lấy từ hàm get_bas_limit_time_format
        def format_bas_limit_time(bas_limit_time):
            if not bas_limit_time:
                return '0h00'
            bas_limit_time = bas_limit_time or 0
            minutes = str(int(bas_limit_time % 60)).zfill(2)
            return '{}h{}'.format(int(bas_limit_time // 60), minutes)

        # Tách từ hàm get_display_request_progress
        # Compute cho trường hợp not child_ids
        def compute_not_child_progress(data):
            status = data.get('status')
            flag_closed = data.get('flag_closed_change_status')
            if status == 'flag_reject':
                return 100
            elif flag_closed == 'refuse_request_request':
                return 100
            elif status == 'closed' or flag_closed == 'approved_request_request':
                return 100
            elif status == 'flag_cancel':
                return 0
            else:
                return data.get('request_progress') or 0

        # Compute cho trường hợp có child_ids
        def compute_progress(request_id, progress_cache):
            # Nếu tìm thấy đã tính request_id => trả về luôn
            if request_id in progress_cache:
                return progress_cache[request_id]

            data = records_data.get(request_id)
            if not data:
                return 0

            child_ids = data.get('child_ids', [])
            if not child_ids:
                progress = compute_not_child_progress(data)
            else:
                total = sum(compute_progress(cid, progress_cache) for cid in child_ids)
                progress = round(total / len(child_ids)) if child_ids else 0
            # Lưu vào cache để không tính lại
            progress_cache[request_id] = progress
            return progress

        def build_summary(request_id, progress_cache):
            data = records_data.get(request_id)
            if not data:
                return {}

            # Lấy dữ liệu từ các data ở trên đã tải trước
            s_user_id = data.get('s_user_id')
            create_uid_tuple = data.get('create_uid')
            actual_create_uid_id = s_user_id[0] if s_user_id else (create_uid_tuple[0] if create_uid_tuple else 0)
            create_uid_data = users_data.get(actual_create_uid_id, {})
            partner_dept = data.get('partner_department_id')
            author_dept = data.get('author_department_id')
            if partner_dept:
                author_dept_data = departments_data.get(partner_dept[0], {})
            else:
                author_dept_data = departments_data.get(author_dept[0], {}) if author_dept else {}
            user_dept_id = create_uid_data.get('current_department_id')
            user_dept_data = departments_data.get(user_dept_id[0], {}) if user_dept_id else {}
            assign_dept = data.get('assign_department')
            assign_dept_data = departments_data.get(assign_dept[0], {}) if assign_dept else {}
            user_id = data.get('user_id')
            user_data = users_data.get(user_id[0], {}) if user_id else {}
            service = data.get('service_id')
            service_data = services_data.get(service[0], {}) if service else {}
            type_rec = data.get('type_id')
            type_data = types_data.get(type_rec[0], {}) if type_rec else {}
            category = data.get('category_id')
            category_data = categories_data.get(category[0], {}) if category else {}
            project = data.get('project_id')
            project_data = projects_data.get(project[0], {}) if project else {}
            doc_type = data.get('document_type_id')
            doc_type_data = document_types_data.get(doc_type[0], {}) if doc_type else {}
            counter_unit = data.get('counter_unit_id')
            counter_unit_data = counter_units_data.get(counter_unit[0], {}) if counter_unit else {}

            return {
                'id': data['id'],
                'name': data.get('name') or '',
                'state': state_style_dict.get(data.get('status'), {}).copy(),
                'request_progress': compute_progress(request_id, progress_cache),
                'date_assigned': data.get('date_assigned') or data.get('create_date'),
                'type': data.get('type') or '',
                'expect_work_result': data.get('expect_work_result') or '',
                'assign_department': {
                    'id': assign_dept_data.get('id', 0),
                    'name': assign_dept_data.get('name', ''),
                    'code': assign_dept_data.get('code', '')
                },
                'user_id': {
                    'id': user_data.get('id', 0),
                    'name': user_data.get('name', ''),
                    'email': user_data.get('email', ''),
                    'avatar': get_avatar_url(user_data.get('id'))
                },
                'service_id': {
                    'id': service_data.get('id', 0),
                    'name': service_data.get('name', ''),
                    'code': service_data.get('code', '')
                },
                'type_id': {
                    'id': type_data.get('id', 0),
                    'name': type_data.get('name', ''),
                    'code': type_data.get('code', '')
                },
                'category_id': {
                    'id': category_data.get('id', 0),
                    'name': category_data.get('name', ''),
                    'code': category_data.get('code', '')
                },
                'display_type': data.get('display_type') or '',
                'deadline_date': data.get('deadline_date') or '',
                'create_date': data.get('create_date') or '',
                'name_request': data.get('name_request') or '',
                'default_impact': data.get('default_impact'),
                'actual_performance': data.get('actual_performance'),
                'employee_actual_complete_date': data.get('employee_actual_complete_date') or '',
                'bas_limit_time': format_bas_limit_time(data.get('bas_limit_time')),
                'project_id': {
                    'id': project_data.get('id', 0),
                    'name': project_data.get('name', ''),
                    'code': project_data.get('code', ''),
                    'name_sap': project_data.get('name_sap', '')
                },
                'number_of_artifacts': data.get('number_of_artifacts'),
                'document_type_id': {
                    'id': doc_type_data.get('id', 0),
                    'name': doc_type_data.get('name', '')
                },
                'counter_unit': {
                    'id': counter_unit_data.get('id', 0),
                    'name': counter_unit_data.get('name', ''),
                    'code': counter_unit_data.get('code', '')
                },
                'author_department_id': {
                    'id': author_dept_data.get('id', 0),
                    'name': author_dept_data.get('name', ''),
                    'code': author_dept_data.get('code', '')
                },
                'request_create_uid': {
                    'id': create_uid_data.get('id', 0),
                    'name': create_uid_data.get('name', ''),
                    'avatar': get_avatar_url(create_uid_data.get('id')),
                    'login': create_uid_data.get('login', ''),
                    'email': create_uid_data.get('email', ''),
                    'user_department_id': {
                        'id': user_dept_data.get('id', 0),
                        'name': user_dept_data.get('name', ''),
                        'code': user_dept_data.get('code', '')
                    }
                }
            }

        summary = {}
        progress_cache = {}

        def get_summary(request_id):
            if request_id not in summary:
                summary[request_id] = build_summary(request_id, progress_cache)
            return summary[request_id]

        data_group = {}
        child_records = []

        # Lấy data_group cho các record không có parent_id
        for rec in request_records:
            data = records_data.get(rec.id)
            if not data:
                continue
            parent = data.get('parent_id')
            if not parent:
                d_summary = get_summary(rec.id)
                if d_summary:
                    d_summary['children'] = []
                    data_group[rec.id] = d_summary
            else:
                child_records.append(rec.id)

        # Lấy data_group cho các record có parent_id
        for rec_id in child_records:
            data = records_data.get(rec_id)
            if not data:
                continue
            parent_id = data['parent_id'][0]
            if parent_id not in data_group:
                parent_summary = get_summary(parent_id)
                if parent_summary:
                    parent_summary['children'] = []
                    data_group[parent_id] = parent_summary
            child_summary = get_summary(rec_id)
            if child_summary and parent_id in data_group:
                data_group[parent_id]['children'].append(child_summary)

        results = list(data_group.values())
        return {
            'data': results,
        }

    def get_all_objective(self, kpi_objective_main_id):
        # lấy danh sách toàn bộ Mục tiêu cụ thể trong Mục tiêu năm
        objectives_month = self.env['kpi.objective.year.month.main'].search([('kpi_objective_year_main_id', '=', kpi_objective_main_id)])
        data = []
        for objective_month in objectives_month:
            objective_month_data = {
                'monthly_period_id': objective_month.monthly_period_id.get_detail(),
                'objectives': []
            }
            for item in objective_month.item_ids:
                objective_month_data['objectives'].append({
                    'id': item.id,
                    'code': item.month_objective_code or '',
                    'name': item.month_objective_name or '',
                    'obj_year_item_id': {
                        'id': item.kpi_objective_year_item_id.id,
                        'name': item.kpi_objective_year_item_id.year_objective_name,
                        'code': item.kpi_objective_year_item_id.year_objective_code,
                    }
                })
            data.append(objective_month_data)
        return data

