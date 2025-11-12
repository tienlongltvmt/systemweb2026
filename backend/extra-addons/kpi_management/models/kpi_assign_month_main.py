# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import xlsxwriter
from io import BytesIO
import base64
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
import pytz
from odoo.osv import expression


class KPIAssignMonthMain(models.Model):
    _name = 'kpi.assign.month.main'
    _rec_name = 'version'
    _description = 'Bảng giao KPI'

    kpi_plan_id = fields.Many2one(
        'kpi.plan.month.main', 'Kế hoạch tháng')
    old_version_id = fields.Many2one('kpi.assign.month.main', 'Phiên bản cũ')
    version = fields.Char(string='Version', required=True)
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('wait', _('Chờ phê duyệt')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực')),
                                        ('refuse', _('Từ chối')),
                                        ('cancel', _('Hủy'))],
                             default='draft',
                             compute='_compute_state',
                             store=True,
                             string=_('Trạng thái'))
    request_ids = fields.One2many('request.request', 'kpi_assign_id',
                                  string="Tờ trình")
    item_ids = fields.One2many('kpi.assign.month.item',
                               'kpi_assign_id',
                               string="Chi tiết")
    assign_target = fields.Selection(
        selection=[('department', _('Phòng ban/Đơn vị')),
                   ('division', _('Khối')),
                   ('employee', _('Nhân viên/cá nhân')), ],
        string=_('Loại bảng giao'))
    name = fields.Char(string="Tên", required=True)
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch', required=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm',
                                       related='monthly_period_id.yearly_period_id',
                                       store=True)
    inactive = fields.Boolean(string='Hết hiệu lực',
                              default=False)  # dành cho case đã đc duyệt nhưng sau đó có version mới nên cần bỏ hiệu lực version cũ
    department_id = fields.Many2one('hr.department', 'Đơn vị', required=True)
    code = fields.Char(string='Mã', required=True)
    related_assign_ids = fields.Many2many('kpi.assign.month.main',
                                          'child_assign_month_main_rel',
                                          'parent_assign_id', 'child_assign_id',
                                          string='Bảng giao đơn vị con')
    kpi_objective_month_main_id = fields.Many2one(
        'kpi.objective.year.month.main', 'Mục tiêu tháng của Khối')

    def _generate_assign_name(self, employee_id, department_id, month, year):
        if employee_id:
            employee = self.env['hr.employee'].browse(employee_id)
            department = self.env['hr.department'].browse(department_id)
            return f"Bảng giao {employee.name}-{department.name_short}-{month}/{year}"
        else:
            department = self.env['hr.department'].browse(department_id)
            return f"Bảng giao {department.name_short}-{month}/{year}"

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

    def check_create(self, department_id=False, monthly_period_id=False):
        """
            API check tồn tại bản ghi Bảng giao chưa:
            case 1: Tồn tại bản ghi ở trang thái ĐANG SOẠN THẢO => Chuyển đến màn chỉnh sửa
            case 2: Tồn tại bản ghi ở trang thái CHỜ DUYỆT hoặc ĐÃ DUYỆT => Luồng nâng version
            case 3: Chưa tồn tại bản ghi nào
                3.1 Nếu có đơn vị con:
                    3.1.1: Nếu tồn tại bản ghi Bảng giao đơn vị con đang ở trạng thái ĐANG SOẠN THẢO hoặc CHƯA CÓ => hệ thống thông báo lỗi và summary data bản ghi
                    3.1.2: Tạo mới và copy nội dụng các  bản ghi version của đơn vị con mới nhất được duyệt
                3.2 Nếu không có đơn vị con => Hệ thống hiển thị màn hình tạo Bảng giao công việc, hệ thống liệt kê toàn bộ bảng mục tiêu công việc của Khối mà đơn vị trực thuộc trên danh mục Mục tiêu để NSD lựa chọn kéo công việc vào kế hoạch
        """
        if not department_id or not monthly_period_id:
            raise ValidationError('Thiếu dữ liệu đơn vị hoặc Kỳ kế hoạch!')
        exist_record = self.search([('state', 'not in', ['cancel', 'refuse']),
                                    ('department_id', '=', department_id),
                                    ('monthly_period_id', '=',
                                     monthly_period_id)], limit=1,
                                   order='create_date DESC')
        if not exist_record:
            lastest_record = self.search([('state', 'in', ['cancel', 'refuse']),
                                          ('department_id', '=', department_id),
                                          ('monthly_period_id', '=',
                                           monthly_period_id)], limit=1,
                                         order='create_date DESC')
            case = 3
            case_type = 'create'
            objective_month_main_id = False
            related_assign_ids = []
            objectives_data = []
            child_department_assign_summary = {'has_assign': [], 'no_assign': []}
            child_departments = self.env['hr.department'].search(
                [('parent_id', '=', department_id)])
            if not child_departments:
                current_department = self.env['hr.department'].browse(department_id)
                if not current_department:
                    raise ValidationError(f'Không tìm thấy phòng ban với ID {department_id}!')
                division_department = current_department.get_org_level_3(current_department)
                if not division_department:
                    raise ValidationError(f'Không tìm thấy Khối của phòng ban với ID {department_id}!')
                division_objective = self.env[
                    'kpi.objective.year.month.main'].search(
                    [('kpi_objective_year_main_id.state', 'in',
                      ['active', 'wait']),
                     ('monthly_period_id', '=', monthly_period_id),
                     ('kpi_objective_year_main_id.department_id', '=',
                      division_department.id)], limit=1)
                if not division_objective or not division_objective.item_ids:
                    raise ValidationError('Chưa có mục tiêu Khối!')
                else:  # 3.2
                    objectives_dict = {}
                    objective_month_main_id = division_objective.id
                    for item in division_objective.item_ids:
                        item_data = {
                            'id': item.id,
                            'name': item.month_objective_name or '',
                            'code': item.month_objective_code or '',
                        }
                        if item.kpi_objective_year_item_id and item.kpi_objective_year_item_id.id not in objectives_dict:
                            objectives_dict[
                                item.kpi_objective_year_item_id.id] = {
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
            else:  # 3.1
                active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids = self.get_lastest_child_assigns(child_departments, monthly_period_id)
                if active_assign_count != len(child_departments):  # 3.1.1
                    case_type = 'error'
                else:  # 3.1.2
                    objectives_data = self.group_by_assign_items(child_department_assign_items, objective_year_item_list, monthly_period_id)
            data = {
                'case': case,
                'case_type': case_type,
                'lastest_version': lastest_record.version or '',
                'lastest_version_detail': lastest_record.get_detail(),
                'objective_month_main_id': objective_month_main_id,
                'related_assign_ids': related_assign_ids,
                'child_department_assign_summary': child_department_assign_summary,
                'objectives_data': objectives_data
            }
        else:
            if exist_record.state == 'draft':
                data = {'case': 1, 'record_id': exist_record.get_detail()}
            else:
                child_department_plans_summary = {'has_plan': [], 'no_plan': []}
                case_type = 'can_upgrade'
                if exist_record.department_id.child_ids:
                    active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids = self.get_lastest_child_assigns(exist_record.department_id.child_ids, monthly_period_id)
                    if active_assign_count != len(exist_record.department_id.child_ids):
                        case_type = 'error'
                data = {
                    'case': 2,
                    'case_type': case_type,
                    'child_department_plans_summary': child_department_plans_summary,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    # Tạo bảng giao
    def create_assign(self, data, submit=False):
        monthly_period_id = data.get('monthly_period_id', False)
        monthly_period = self.env['kpi.masterdata.monthly.period'].browse(monthly_period_id)
        if not monthly_period:
            raise ValidationError(f'Không tìm thấy kỳ kế hoạch với ID {monthly_period_id}')
        else:
            self.validate_editable(monthly_period)
        department_id = data.get('department_id', False)
        action_case = self.check_create(department_id, monthly_period_id)
        if action_case.get('case', 0) != 3 or action_case.get('case_type', '') != 'create':
            raise ValidationError('Không thể tạo mới Bảng giao!')
        assign_val = {
            'code': data.get('code', False),
            'name': data.get('name', False),
            'old_version_id': data.get('old_version_id', False),
            'version': data.get('version', False),
            'monthly_period_id': monthly_period_id,
            'kpi_objective_month_main_id': data.get('objective_month_main_id', False),
            'related_assign_ids': [(6, 0, data.get('related_assign_ids', []))],
            'department_id': data.get('department_id', False),
        }
        items_data = []
        items = data.get('items', [])
        for item in items:
            item_val = {
                'kpi_id': item.get('kpi_id', False),
                'assign_ratio': item.get('assign_ratio', 0),
                'assign_amount': item.get('assign_amount', 0),
                'amount': item.get('amount', 0),
                'objective_month_item_id': item.get('objective_month_item_id', False),
            }
            items_data.append((0, 0, item_val))
        assign_val['item_ids'] = items_data
        assign = self.create(assign_val)
        if submit:
            assign.create_request()
        return {
            'record': assign.get_detail()
        }

    def create_new_version(self, code, name, version):
        action_case = self.check_create(self.department_id.id, self.monthly_period_id.id)
        if action_case.get('case', 0) != 2 or action_case.get('case_type', '') != 'can_upgrade':
            raise ValidationError('Không thể nâng cấp phiên bản Bảng giao!')
        self.validate_upgrade_version_by_plan(self.department_id.id, self.monthly_period_id.id)
        assign_val = {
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
            assign_val['kpi_objective_month_main_id'] = self.kpi_objective_month_main_id.id if self.kpi_objective_month_main_id else False
            assign_val['related_assign_ids'] = [(6, 0, self.related_assign_ids.ids)]
            for item in self.item_ids:
                item_val = {
                    'kpi_id': item.kpi_id.id,
                    'assign_ratio': item.assign_ratio,
                    'assign_amount': item.assign_amount,
                    'amount': item.amount,
                    'objective_month_item_id': item.objective_month_item_id.id
                }
                items_data.append((0, 0, item_val))
        else:
            active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids = self.get_lastest_child_assigns(self.department_id.child_ids, self.monthly_period_id.id)
            if active_assign_count != len(self.department_id.child_ids):
                raise ValidationError('Bảng giao của đơn vị cấp dưới chưa có hiệu lực!')
            assign_val['related_assign_ids'] = [(6, 0, related_assign_ids)]
            item_group_by_data = {}
            for item in child_department_assign_items:
                item_data = {
                    'kpi_id': item.kpi_id.id,
                    'assign_ratio': item.assign_ratio,
                    'assign_amount': item.assign_amount,
                    'amount': item.amount,
                    'objective_month_item_id': item.objective_month_item_id.id
                }
                if item.objective_month_item_id.id not in item_group_by_data:
                    item_group_by_data[item.objective_month_item_id.id] = {
                        'kpi_ids': [item.kpi_id.id],
                        'data': [item_data]
                    }
                else:
                    if item.kpi_id.id not in item_group_by_data[item.objective_month_item_id.id]['kpi_ids']:
                        item_group_by_data[item.objective_month_item_id.id]['kpi_ids'].append(item.kpi_id.id)
                        item_group_by_data[item.objective_month_item_id.id]['data'].append(item_data)
                    # copy bảng giao của 2 đơn vị cấp dưới nhưng trọng số/ mục tiêu và giá trị giao khác nhau đối với cùng 1 KPI thì cộng tổng
                    else:
                        for kpi_data in item_group_by_data[item.objective_month_item_id.id]['data']:
                            if kpi_data.get('kpi_id', False) == item.kpi_id.id:
                                kpi_data['assign_ratio'] += item.assign_ratio
                                kpi_data['assign_amount'] += item.assign_amount
                                kpi_data['amount'] += item.amount
                                break
            for objective_month_item_id in item_group_by_data:
                for data in item_group_by_data[objective_month_item_id]['data']:
                    items_data.append((0, 0, data))
        assign_val['item_ids'] = items_data
        plan = self.create(assign_val)
        return {
            'record': plan.get_detail()
        }

    def update_assign(self, data, submit=False):
        if self.state != 'draft':
            raise ValidationError('Chỉ có thể chỉnh sửa Mục tiêu đang soạn thảo!')
        self.validate_editable(self.monthly_period_id)
        items = data.get('items', [])
        item_need_to_create = []
        item_need_to_update = {}
        item_ids = []
        for item in items:
            item_val = {
                'kpi_id': item.get('kpi_id', False),
                'assign_ratio': item.get('assign_ratio', 0),
                'assign_amount': item.get('assign_amount', 0),
                'amount': item.get('amount', 0),
                'objective_month_item_id': item.get('objective_month_item_id', False),
            }
            if not item.get('item_id', False):
                item_val['kpi_assign_id'] = self.id
                item_need_to_create.append(item_val)
            else:
                item_need_to_update[item.get('item_id', False)] = item_val
                item_ids.append(item.get('item_id', False))
        for item_record in self.item_ids:
            if item_record.id not in item_ids:
                item_record.unlink()
            else:
                update_val = item_need_to_update.get(item_record.id, {})
                if update_val:
                    item_record.update(update_val)
        if len(item_need_to_create) > 0:
            self.env['kpi.assign.month.item'].create(item_need_to_create)
        if submit:
            self.create_request()
        return self.get_detail()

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

    def group_by_assign_items(self, items, objective_year_items=[], monthly_period_id=False):
        data = []  # Nhóm theo Mục tiêu năm > Mục tiêu cụ thể trong kỳ
        if self.kpi_objective_month_main_id:
            objective_year_items = self.kpi_objective_month_main_id.item_ids.mapped(
                'kpi_objective_year_item_id')
        if self.related_assign_ids:
            objective_year_items = self.related_assign_ids.kpi_objective_month_main_id.item_ids.mapped(
                'kpi_objective_year_item_id')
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
                if objective_month_item.kpi_objective_year_month_main_id.monthly_period_id.id == monthly_period_id:
                    objective_month_item_val = {
                        'id': objective_month_item.id,
                        'name': objective_month_item.month_objective_name or '',
                        'code': objective_month_item.month_objective_code or '',
                        'kpi_data': []
                    }
                    for assign_item in items:
                        if assign_item.objective_year_item_id == objective_year_item and assign_item.objective_month_item_id == objective_month_item:
                            kpi_val = {
                                'kpi_id': {
                                    'id': assign_item.kpi_id.id,
                                    'name': assign_item.kpi_id.kpi_name or '',
                                    'code': assign_item.kpi_id.kpi_code or '',
                                    'type': assign_item.kpi_id.kpi_type or '',
                                    'unit_id': {
                                        'id': assign_item.kpi_id.kpi_unit_id.id or 0,
                                        'name': assign_item.kpi_id.kpi_unit_id.name or '',
                                    },
                                },
                                'item_id': assign_item.id,
                                'objective_year_item_id': assign_item.objective_year_item_id.id,
                                'objective_month_item_id': assign_item.objective_month_item_id.id,
                                'item_create_uid': {
                                    'id': assign_item.create_uid.id,
                                    'name': assign_item.create_uid.name,
                                },
                                'assign_ratio': assign_item.assign_ratio,
                                'assign_amount': assign_item.assign_amount,
                                'amount': assign_item.amount,
                            }
                            need_insert = True
                            for kpi_data in objective_month_item_val['kpi_data']:
                                if kpi_data['kpi_id']['id'] == assign_item.kpi_id.id and kpi_data['objective_year_item_id'] == assign_item.objective_year_item_id.id and kpi_data['objective_month_item_id'] == assign_item.objective_month_item_id.id:
                                    kpi_data['assign_ratio'] += assign_item.assign_ratio
                                    kpi_data['assign_amount'] += assign_item.assign_amount
                                    kpi_data['amount'] += assign_item.amount
                                    need_insert = False
                                    break
                            if need_insert:
                                objective_month_item_val['kpi_data'].append(kpi_val)
                    objective_year_item_val['obj_month_items'].append(objective_month_item_val)
            data.append(objective_year_item_val)
        return data

    def validate_upgrade_version_by_plan(self, department_id, monthly_period_id):
        plan = self.env['kpi.plan.month.main'].search([('state', 'in', ['active', 'wait']), ('department_id', '=', department_id), ('monthly_period_id', '=', monthly_period_id)], limit=1, order='create_date DESC')
        if not plan:
            raise ValidationError('Kế hoạch của đơn vị chưa trình hoặc chưa được duyệt!')

    def get_kpi_list(self, keyword=None, selected_ids=[]):
        domain = [('id', 'not in', selected_ids)]
        data = []
        if keyword is not None:
            domain = expression.AND([domain, ['|', ('kpi_code', 'ilike', keyword.strip()), ('kpi_name', 'ilike', keyword.strip())]])
        records = self.env['kpi.masterdata.kpi'].search(domain)
        data_groupby = {}
        for kpi in records:
            kpi_data = {
                'id': kpi.id,
                'name': kpi.kpi_name,
                'code': kpi.kpi_code,
                'type': kpi.kpi_type or '',
                'unit_id': {
                    'id': kpi.kpi_unit_id.id or 0,
                    'name': kpi.kpi_unit_id.name or '',
                },
            }
            if kpi.kpi_category_id.id not in data_groupby:
                data_groupby[kpi.kpi_category_id.id] = {
                    'name': kpi.kpi_category_id.name or '',
                    'kpi_list': [kpi_data]
                }
            else:
                data_groupby[kpi.kpi_category_id.id]['kpi_list'].append(kpi_data)
        for category_id in data_groupby:
            data.append({
                'category_id': {
                    'id': category_id,
                    'name': data_groupby[category_id]['name'],
                    'kpi_list': data_groupby[category_id]['kpi_list']
                },
            })
        return data

    def get_lastest_child_assigns(self, departments, monthly_period_id):
        active_assign_count = 0
        child_department_assign_items = []
        related_assign_ids = []
        objective_year_item_list = []
        child_department_assign_summary = {'has_assign': [], 'no_assign': []}
        for department in departments:
            department_val = {
                'department': {
                    'id': department.id,
                    'name': department.name or '',
                    'code': department.code or '',
                },
                'assign_state': '',
            }
            child_department_assign = self.search(
                [('department_id', '=', department.id),
                 ('monthly_period_id', '=', monthly_period_id)], limit=1,
                order='create_date DESC')
            if not child_department_assign:
                child_department_assign_summary['no_assign'].append(
                    department_val)
            else:
                related_assign_ids.append(child_department_assign.id)
                child_dep_assign_objective_year_items = child_department_assign.kpi_objective_month_main_id.item_ids.mapped(
                    'kpi_objective_year_item_id')
                for oyi in child_dep_assign_objective_year_items:
                    if oyi not in objective_year_item_list:
                        objective_year_item_list.append(oyi)
                department_val['assign_state'] = child_department_assign.state
                child_department_assign_summary['has_assign'].append(
                    department_val)
                if child_department_assign.state == 'active':
                    active_assign_count += 1
            for assign_item in child_department_assign.item_ids:
                child_department_assign_items.append(assign_item)
        return active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids

    def get_detail(self):
        data = self.get_assign_data()
        data['items'] = self.group_by_assign_items(self.item_ids)
        return data

    def _get_published_model_action(self):
        published_model_action = super(KPIAssignMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'create_assign',
            'create_request',
            'create_new_version',
            'check_create',
            'update_assign',
            'get_kpi_list',
            'update_division_assign',
            'assign_kpi',
            'unassign_kpi',
            'delete_assign',
            'clone_assign',
            'get_master_data_kpi',
            'get_detail',
            'get_list',
            'get_assign_detail',
            'get_employee_list_data',
            'get_department_list_data',
            'export_assign',
            'get_employee_assign_data_for_create',
            'get_employee_assign_detail',
            'create_employee_assign',
            'update_employee_assign',
            'get_employee_assign_list',
            'confirm_employee_assign',
            'create_department_assign',
            'create_update_assign_ratio',
            'create_division_assign',
            'get_division_assign_detail',
            'get_division_assign_data_for_create',
            'get_kpi_assign_data',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIAssignMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'create_new_version': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'create_division_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'update_division_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'create_update_assign_ratio': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_division_assign_data_for_create': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_division_assign_detail': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_kpi_assign_data': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'create_request': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'check_create': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'update_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'delete_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'clone_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'assign_kpi': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'unassign_kpi': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_master_data_kpi': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_assign_detail': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_employee_list_data': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_kpi_list': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'export_assign': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_department_list_data': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'create_employee_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'update_employee_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'confirm_employee_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'create_department_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_employee_assign_data_for_create': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_employee_assign_detail': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_employee_assign_list': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
        })
        return published_action_permissions

    def clone_assign(self):
        year = self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year
        department_id = self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id
        month = self.kpi_plan_id.kpi_objective_month_main_id.month
        assign_vals = {
            'kpi_plan_id': self.kpi_plan_id.id,
            'old_version_id': self.id,
            'assign_target': self.assign_target,
            'version': self._generate_assign_code(department_id, year,
                                                  str(month),
                                                  self.assign_target),
        }
        items_vals = []
        for item in self.item_ids:
            item_val = {
                'kpi_id': item.kpi_id.id if item.kpi_id else False,
                'objective_month_item_id': item.objective_month_item_id.id if item.objective_month_item_id else False,
                'assign_ratio': item.assign_ratio,
                'assign_amount': item.assign_amount,
                'note': item.note,
                'employee_id': item.employee_id.id if item.employee_id else False,
                'department_id': item.department_id.id if item.department_id else False,
            }
            items_vals.append((0, 0, item_val))
        assign_vals['item_ids'] = items_vals
        new_assign = self.create(assign_vals)
        return {
            'record': new_assign.get_detail()
        }

    # danh sách danh mục KPI nhóm theo Mục tiêu tháng (lấy từ kế hoạch tháng)
    def get_master_data_kpi(self, filter_conditions):
        keyword = filter_conditions.get('keyword', False)
        search_model_env = 'kpi.plan.month.item.target.kpi'
        domain = [('plan_item_id.plan_id', '=', self.kpi_plan_id.id)]
        if keyword:
            domain.extend(
                ['|',
                 ('kpi_id.kpi_name',
                  'ilike',
                  keyword.strip()),
                 ('plan_item_id.objective_month_item_id.month_objective_name',
                  'ilike',
                  keyword.strip())])
        target_kpi_list = self.env[search_model_env].search(domain)
        data_group_by = self.group_by_kpi_data(target_kpi_list)
        return {
            'records': data_group_by,
        }

    def group_by_kpi_data(self, target_kpi_list):
        kpi_dict_data = {}
        data_group_by = []
        for target in target_kpi_list:
            if target.plan_item_id.objective_month_item_id.id not in kpi_dict_data:
                kpi_dict_data[
                    target.plan_item_id.objective_month_item_id.id] = {
                    'name': target.plan_item_id.objective_month_item_id.month_objective_name,
                    'code': target.plan_item_id.objective_month_item_id.month_objective_code,
                    'kpi_ids': [target.kpi_id.id],
                    'kpi_list': [self.get_kpi_detail(target.kpi_id,
                                                     target.plan_item_id.objective_month_item_id.id)]
                }
            else:
                if target.kpi_id.id not in kpi_dict_data[
                    target.plan_item_id.objective_month_item_id.id]['kpi_ids']:
                    kpi_dict_data[
                        target.plan_item_id.objective_month_item_id.id][
                        'kpi_ids'].append(target.kpi_id.id)
                    kpi_dict_data[
                        target.plan_item_id.objective_month_item_id.id][
                        'kpi_list'].append(self.get_kpi_detail(target.kpi_id,
                                                               target.plan_item_id.objective_month_item_id.id))
        for objective_month_item_id in kpi_dict_data:
            data_group_by.append({
                'id': objective_month_item_id,
                'name': kpi_dict_data[objective_month_item_id]['name'],
                'code': kpi_dict_data[objective_month_item_id]['code'],
                'children': kpi_dict_data[objective_month_item_id]['kpi_list'],
            })
        return data_group_by

    def get_kpi_assign_employee_list(self, objective_month_item_id, kpi_id):
        # tìm danh sách chi tiết bảng giao cá nhân gán với cùng kế hoạch
        assign_items = self.env['kpi.assign.month.item'].search(
                                        [('kpi_id', '=', kpi_id),
                                         ('objective_month_item_id', '=', objective_month_item_id),
                                         ('kpi_assign_id.assign_target', '=', 'employee'),
                                         ('kpi_assign_id.employee_assign_state', '=', 'confirmed'),
                                         ('kpi_assign_id.kpi_plan_id', '=', self.kpi_plan_id.id)])
        employee_ids = []
        assignments = []
        total_assign_amount = 0
        for item in assign_items:
            if item.employee_id and item.employee_id.id not in employee_ids:
                employee_ids.append(item.employee_id.id)
                assignments.append({
                    'id': item.employee_id.id or 0,
                    'name': item.employee_id.name or '',
                    'code': item.employee_id.barcode or '',
                })
            total_assign_amount += item.assign_amount
        return assignments, total_assign_amount

    # danh sách nhân viên
    def get_employee_list_data(self, filter_conditions, sort='name ASC'):
        keyword = filter_conditions.get('keyword', False)
        domain = [('department_id', '=',
                   self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id)]
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()),
                           ('barcode', 'ilike', keyword.strip())])
        employee_list = self.env['hr.employee'].search(domain, order=sort)
        data = []
        for employee in employee_list:
            data.append({
                'id': employee.id,
                'name': employee.name or '',
                'code': employee.barcode or '',
            })
        return {
            'records': data,
        }

    def get_department_list_data(self, filter_conditions, sort='name ASC'):
        keyword = filter_conditions.get('keyword', False)
        domain = [('parent_id', '=',
                   self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id)]
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()),
                           ('code', 'ilike', keyword.strip())])
        department_list = self.env['hr.department'].search(domain, order=sort)
        data = []
        for department in department_list:
            data.append({
                'id': department.id,
                'name': department.name or '',
                'code': department.code or '',
            })
        return {
            'records': data,
        }

    # Giao KPI cho cá nhân, đơn vị/phòng ban
    def assign_kpi(self, data):
        employee_id = data.get('employee_id', False)
        kpi_id = data.get('kpi_id', False)
        objective_month_item_id = data.get('objective_month_item_id', False)
        assign_vals = {
            'employee_id': employee_id,
            'objective_month_item_id': objective_month_item_id,
            'kpi_id': kpi_id,
            'assign_ratio': data.get('assign_ratio', False),
            'assign_amount': data.get('assign_amount', False),
            'note': data.get('note', False),
        }
        self._validate_assign_record(assign_vals)
        year = self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year
        month = self.kpi_plan_id.kpi_objective_month_main_id.month
        self._validate_record_by_time(year, month)
        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể chỉnh sửa bản ghi đang soạn thảo!')
        # cập nhật bảng giao cá nhân
        domain = self.prepare_kpi_assign_amount(kpi_id, objective_month_item_id,
                                                employee_id)
        assign_item = self.env['kpi.assign.month.item'].search(domain, limit=1)
        if not assign_item:
            raise ValidationError('Không tìm thấy bảng giao cá nhân đã gửi của nhân viên!')
        else:
            assign_item.update(assign_vals)
        return assign_item.id

    def get_assign_detail(self, employee_id=False, department_id=False,
                          kpi_id=False, objective_month_item_id=False):
        assign_record_domain = self._prepare_assign_record(employee_id,
                                                           department_id,
                                                           kpi_id,
                                                           objective_month_item_id)
        assign_record = self.env['kpi.assign.month.item'].search(
            assign_record_domain, limit=1)
        return assign_record.get_detail()

    def unassign_kpi(self, employee_id=False, department_id=False,
                     kpi_id=False, objective_month_item_id=False):
        assign_record_domain = self._prepare_assign_record(employee_id,
                                                           department_id,
                                                           kpi_id,
                                                           objective_month_item_id)
        assign_record = self.env['kpi.assign.month.item'].search(
            assign_record_domain, limit=1)
        if not assign_record:
            raise ValidationError('Không tồn tại bản ghi giao KPI!')
        assign_record_id = assign_record.id
        assign_record.unlink()
        return assign_record_id

    def _prepare_assign_record(self, employee_id=False, department_id=False,
                               kpi_id=False, objective_month_item_id=False):
        assign_record_domain = [('kpi_assign_id', '=', self.id),
                                ('kpi_id', '=', kpi_id),
                                ('objective_month_item_id', '=',
                                 objective_month_item_id)]
        if self.assign_target == 'department':
            assign_record_domain.append(('department_id', '=', department_id))
        if self.assign_target == 'employee':
            assign_record_domain.append(('employee_id', '=', employee_id))
        return assign_record_domain

    def _validate_assign_record(self, obj: dict) -> None:
        if not obj['assign_ratio']:
            raise ValidationError('Thiếu dữ liệu trọng số!')
        if not obj['assign_amount']:
            raise ValidationError('Thiếu dữ liệu chỉ tiêu giao!')
        if not obj['kpi_id']:
            raise ValidationError('Thiếu dữ liệu danh mục KPI!')
        if not obj['objective_month_item_id']:
            raise ValidationError('Thiếu dữ liệu mục tiêu!')

    def get_kpi_detail(self, rec, objective_month_item_id):
        assignment_data, total_assign_amount = self.get_kpi_assign_employee_list(
            objective_month_item_id, rec.id)
        department_assign_ratio = 0
        for item in self.item_ids:
            if item.kpi_id == rec and item.objective_month_item_id.id == objective_month_item_id:
                department_assign_ratio = item.assign_ratio
                break
        return {
            'id': rec.id,
            'name': rec.kpi_name or '',
            'code': rec.kpi_code or '',
            'formula': rec.formula or '',
            'frequency': rec.frequency or '',
            'ratio': rec.ratio,
            'kpi_type': rec.kpi_type or '',
            'total_assign_amount': total_assign_amount,
            'department_assign_ratio': department_assign_ratio,
            'assignments': assignment_data,
        }

    def export_assign(self):
        file = self._create_export_excel_file()
        return {
            "file": base64.b64encode(file.read())
        }

    def _create_export_excel_file(self):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self.env['request.utils'].get_cell_format(workbook)
        self.create_assign_data_file(sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def create_assign_data_file(self, sheet, style_dict):
        sheet.set_column(1, 1, 15)
        sheet.set_column(2, 2, 25)
        sheet.set_column(3, 3, 40)
        sheet.set_column(4, 4, 40)
        sheet.set_column(5, 5, 10)
        sheet.set_column(6, 6, 10)
        sheet.set_column(7, 7, 15)
        sheet.set_column(8, 8, 10)
        sheet.set_column(9, 9, 40)

        sheet.merge_range(1, 1, 1, 9, 'BẢNG GIAO KPI CÔNG VIỆC ',
                          style_dict['eighteen_normal_header_center'])
        sheet.write(2, 2, 'Đơn vị')
        sheet.write(2, 3,
                    self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.name or '')

        sheet.write(3, 2, 'Version')
        sheet.write(3, 3, self.version or '')

        period = f"{self.kpi_plan_id.kpi_objective_month_main_id.month}/{self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year}"
        sheet.write(2, 4, 'Kỳ khai báo')
        sheet.write(3, 4, 'Version sao chép:')
        sheet.write(3, 5, self.old_version_id.version or '')

        if self.assign_target == 'department':
            sheet.write(5, 1, 'Mã mục tiêu', style_dict['table_header_center'])
            sheet.write(5, 2, 'Tên mục tiêu tháng', style_dict['table_header_center'])
            sheet.write(5, 3, 'KPI', style_dict['table_header_center'])
            sheet.write(5, 4, 'Tên nhân viên', style_dict['table_header_center'])
            sheet.write(5, 5, 'Mã nhân viên', style_dict['table_header_center'])
            sheet.write(5, 6, 'Trọng số', style_dict['table_header_center'])
            sheet.write(5, 7, 'Chỉ tiêu giao', style_dict['table_header_center'])
            data_row = 6
            # tìm bảng giao cá nhân của các nhân viên trong phòng
            employees_assign_item = self.env['kpi.assign.month.item'].search(
                                        [('kpi_assign_id.assign_target', '=', 'employee'),
                                         ('kpi_assign_id.employee_assign_state', '=', 'confirmed'),
                                         ('kpi_assign_id.kpi_plan_id', '=', self.kpi_plan_id.id)])
            for item in employees_assign_item:
                objective_code = item.objective_month_item_id.month_objective_name or ''
                objective_name = item.objective_month_item_id.month_objective_name or ''
                kpi_name = item.kpi_id.kpi_name or ''
                employee_name = item.employee_id.name or ''
                employee_code = item.employee_id.barcode or ''
                ratio = item.assign_ratio
                assign_amount = item.assign_amount
                sheet.write(data_row, 1, objective_code,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 2, objective_name,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 3, kpi_name,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 4, employee_name,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 5, employee_code,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 6, ratio,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 7, assign_amount,
                            style_dict['table_normal_left'])
                data_row += 1
        elif self.assign_target == 'division':
            sheet.write(5, 1, 'Mã mục tiêu', style_dict['table_header_center'])
            sheet.write(5, 2, 'Tên mục tiêu tháng', style_dict['table_header_center'])
            sheet.write(5, 3, 'KPI', style_dict['table_header_center'])
            sheet.write(5, 4, 'Tên đơn vị', style_dict['table_header_center'])
            sheet.write(5, 5, 'Mã đơn vị', style_dict['table_header_center'])
            sheet.write(5, 6, 'Trọng số', style_dict['table_header_center'])
            sheet.write(5, 7, 'Chỉ tiêu giao', style_dict['table_header_center'])
            data_row = 6
            # tìm bảng giao đơn vị của các nhân viên trong phòng
            all_departments = self.env['hr.department'].search([('id', 'child_of', self.department_id.id)])
            year = 0
            month = 0
            if self.version:
                version_parts = self.version.split('.')
                yymm = version_parts[2]
                year = 2000 + int(yymm[:2])
                month = yymm[2:]
                period = f"{month}/{year}"
            departments_assign = self.env['kpi.assign.month.main'].search(
                [('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year',
                  '=', year), ('assign_target', '=', 'department'),
                 ('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
                  'in', all_departments.ids), ('state', '=', 'active'),
                 ('kpi_plan_id.kpi_objective_month_main_id.month', '=', month)])
            for item in departments_assign.item_ids:
                objective_code = item.objective_month_item_id.month_objective_name or ''
                objective_name = item.objective_month_item_id.month_objective_name or ''
                kpi_name = item.kpi_id.kpi_name or ''
                department_name = item.department_id.name or ''
                department_code = item.department_id.code or ''
                ratio = item.assign_ratio
                assign_amount = item.assign_amount
                sheet.write(data_row, 1, objective_code,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 2, objective_name,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 3, kpi_name,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 4, department_name,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 5, department_code,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 6, ratio,
                            style_dict['table_normal_left'])
                sheet.write(data_row, 7, assign_amount,
                            style_dict['table_normal_left'])
                data_row += 1
        sheet.write(2, 5, period)

    def get_kpi_type_label(self, kpi_type):
        if kpi_type == 'positive':
            return "Thuận"
        elif kpi_type == 'negative':
            return "Nghịch"
        else:
            return ""

    def delete_assign(self, assign_id):
        if not assign_id:
            raise ValidationError('Thiếu dữ liệu!')
        assign = self.search([('id', '=', assign_id)])
        if not assign:
            raise ValidationError(
                'Không tồn tại bản ghi!')
        else:
            if assign.assign_target == 'employee':
                if assign.employee_assign_state != 'draft':
                    raise ValidationError('Chỉ có thể xóa bản ghi đang soạn thảo!')
            else:
                if assign.state != 'draft':
                    raise ValidationError('Chỉ có thể xóa bản ghi đang soạn thảo!')
            assign.unlink()
            return assign_id

    # danh sách bảng giao
    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        monthly_period_ids = filter_conditions.get('monthly_period_ids', False)
        year = filter_conditions.get('year', False)
        month = filter_conditions.get('month', False)
        state_list = filter_conditions.get('state_list', False)
        assign_target = filter_conditions.get('assign_target', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        create_uid = filter_conditions.get('create_uid', [])
        domain = []
        if keyword:
            domain.extend(
                ['|', ('version', 'ilike', keyword.strip()),
                 ('request_ids.name', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend([('department_id', 'in', department_ids)])
        if department_ids:
            domain.extend([('monthly_period_id', 'in', monthly_period_ids)])
        if year:
            domain.extend(
                [('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year',
                  '=', year)])
        if month:
            domain.extend(
                [('kpi_plan_id.kpi_objective_month_main_id.month', '=', month)])
        if assign_target:
            domain.extend(
                [('assign_target', '=', assign_target)])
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
        assign_list = self.search(domain, offset=offset, limit=limit,
                                  order=sort)
        total_record = self.search_count(domain)
        data = []
        for assign in assign_list:
            assign_data = assign.get_assign_data()
            data.append(assign_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    def get_assign_data(self):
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
            'request_id': {
                'id': self.request_ids[0].id if self.request_ids else 0,
                'name': self.request_ids[0].name if self.request_ids else '',
            },
            'department_id': {
                'id': self.department_id.id or 0,
                'name': self.department_id.name or '',
                'code': self.department_id.code or '',
            },
        }

    def _generate_assign_code(self, department_id, year, month, assign_target):
        code_prefix = 'DV'
        if assign_target == 'employee':
            code_prefix = 'CN'
        if assign_target == 'division':
            code_prefix = 'K'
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
            [('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
              '=', department_id),
             ('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year',
              '=', year),
             ('kpi_plan_id.kpi_objective_month_main_id.month', '=', month),
             ('assign_target', '=', assign_target)], order="id DESC",
            limit=1)
        exist_record_sequence = 0
        if exist_record and exist_record.version:
            exist_record_sequence = int(exist_record.version.split('.')[-1])
        index = exist_record_sequence + 1
        if month in [10, 11, 12, '10', '11', '12']:
            return f"BG.{code_prefix}.{str(year)[-2:]}{month}.{department_code}.{str(index).zfill(3)}"
        else:
            return f"BG.{code_prefix}.{str(year)[-2:]}0{month}.{department_code}.{str(index).zfill(3)}"

    def _validate_record_by_time(self, year, month):
        current_month = fields.Date.today().month
        current_year = fields.Date.today().year
        if year < current_year or (
                year == current_year and int(month) < current_month):
            raise ValidationError('Không thể thao tác với dữ liệu quá khứ!')

    # Tạo tờ trình
    def create_request(self):
        if self.state != 'draft':
            raise ValidationError('Chỉ có thể trình hiệu lực ở trạng thái đang soạn thảo!')
        if len(self.request_ids) > 0:
            raise ValidationError('Bảng giao đã được trình!')
        # tất cả các giao KPI con phải "Đã giao" cho ít nhất 1 nhân viên/phòng ban
        # kpi_data = self.group_by_kpi_data(self.kpi_plan_id.item_ids.target_kpi_ids)
        # for rec in kpi_data:
        #     for child in rec.get('children', []):
        #         if len(child.get('assignments', [])) == 0:
        #             kpi_name = child.get('name', '')
        #             objective_month_name = rec.get('name', '')
        #             raise ValidationError(f'KPI {kpi_name} của mục tiêu {objective_month_name} chưa được giao!')
        create_request_rule_env = self.env['kpi.masterdata.create.request.rule']
        author_department = self.department_id
        year = self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year
        month = self.kpi_plan_id.kpi_objective_month_main_id.month
        create_request_rule_domain = create_request_rule_env._prepare_rule_config_domain(
            author_department.id, self.env.user.employee_id.id, year, month,
            'assign')
        create_request_rule = create_request_rule_env.search(
            create_request_rule_domain, order="create_date desc", limit=1)
        if not create_request_rule:
            raise ValidationError('Chưa cấu hình quy tắc tạo tờ trình!')
        request_vals = create_request_rule._prepare_base_request_vals()
        name_request = create_request_rule.get_name_request(year, month,
                                                            self.version)
        request_vals['name_request'] = name_request
        request_vals['kpi_assign_id'] = self.id
        request = self.env['request.request'].action_create(request_vals)
        # attachment_file_data = self._create_export_excel_file()
        # attachment_file_b64data = base64.b64encode(
        #     attachment_file_data.read())
        # file_name = f"Banggiao_{self.version}"
        # request.create_attachment_request(f"{file_name}.xlsx",
        #                                   attachment_file_b64data, None)
        request.action_start()
        return request.id

    # ------------------ Xử lý bảng giao cá nhân -------------------------------
    employee_assign_state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('confirmed', _('Xác nhận'))],
                                        default='draft',
                                        string='Trạng thái bảng giao cá nhân')

    # API lấy dữ liệu KPI nhóm theo mục tiêu cụ thể trong tháng (màn khai báo bảng giao cá nhân)
    def get_employee_assign_data_for_create(self, data):
        year = data.get('year', False)
        month = data.get('month', False)
        department_id = data.get('department_id', False)
        if not year or not month or not department_id:
            raise ValidationError('Thiếu dữ liệu!')
        kpi_plan = self.env['kpi.plan.month.main'].search(
            [('kpi_objective_month_main_id.kpi_objective_year_main_id.year',
              '=', year),
             ('kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
              '=', department_id), ('state', '=', 'active'),
             ('kpi_objective_month_main_id.month', '=', month)], limit=1)
        if not kpi_plan:
            raise ValidationError(
                'Bản ghi kế hoạch tháng không tồn tại hoặc chưa được active!')
        result = []
        plan_data_dict = self.get_plan_kpi(kpi_plan)
        for objective_month_item_id in plan_data_dict:
            result.append({
                'objective_month_item_id': objective_month_item_id,
                'objective_month_item_name': plan_data_dict[objective_month_item_id]['name'],
                'objective_month_item_code': plan_data_dict[objective_month_item_id]['code'],
                'kpi_data': plan_data_dict[objective_month_item_id]['kpi_data'],
            })
        return {
            'kpi_plan_id': kpi_plan.id,
            'lines': result,
        }

    # func nhóm KPI của kế hoạch theo ID mục tiêu cụ thể trong tháng
    def get_plan_kpi(self, plan):
        plan_data_dict = {}
        for target_kpi in plan.item_ids.target_kpi_ids:
            if target_kpi.plan_item_id and target_kpi.kpi_id and target_kpi.plan_item_id.objective_month_item_id:
                kpi_info = {
                    'id': target_kpi.kpi_id.id,
                    'name': target_kpi.kpi_id.kpi_name or '',
                    'code': target_kpi.kpi_id.kpi_code or '',
                }
                if target_kpi.plan_item_id.objective_month_item_id.id not in plan_data_dict:
                    plan_data_dict[
                        target_kpi.plan_item_id.objective_month_item_id.id] = {
                        'name': target_kpi.plan_item_id.objective_month_item_id.month_objective_name or '',
                        'code': target_kpi.plan_item_id.objective_month_item_id.month_objective_code or '',
                        'kpi_ids': [target_kpi.kpi_id.id],
                        'kpi_data': [kpi_info]
                    }
                else:
                    if target_kpi.kpi_id.id not in plan_data_dict[
                        target_kpi.plan_item_id.objective_month_item_id.id][
                        'kpi_ids']:
                        plan_data_dict[
                            target_kpi.plan_item_id.objective_month_item_id.id][
                            'kpi_ids'].append(target_kpi.kpi_id.id)
                        plan_data_dict[
                            target_kpi.plan_item_id.objective_month_item_id.id][
                            'kpi_data'].append(kpi_info)
        return plan_data_dict

    # API lấy chi tiết bảng giao cá nhân
    def get_employee_assign_detail(self):
        items = []
        items_dict = {} # nhóm theo ID mục tiêu cụ thể của tháng
        for item in self.item_ids:
            item_info = {
                'item_id': item.id,
                'kpi_id': {
                    'id': item.kpi_id.id,
                    'name': item.kpi_id.kpi_name or '',
                    'code': item.kpi_id.kpi_code or '',
                },
                'assign_ratio': item.assign_ratio,
                'assign_amount': item.assign_amount,
                'note': item.note or '',
            }
            if item.kpi_id and item.objective_month_item_id and item.objective_month_item_id.id not in items_dict:
                items_dict[item.objective_month_item_id.id] = {
                    'name': item.objective_month_item_id.month_objective_name or '',
                    'code': item.objective_month_item_id.month_objective_code or '',
                    'kpi_ids': [item.kpi_id.id],
                    'items_data': [item_info]
                }
            else:
                if item.kpi_id.id not in items_dict[item.objective_month_item_id.id]['kpi_ids']:
                    items_dict[item.objective_month_item_id.id]['kpi_ids'].append(item.kpi_id.id)
                    items_dict[item.objective_month_item_id.id]['items_data'].append(item_info)
        for objective_month_item_id in items_dict:
            items.append({
                'objective_month_item_id': objective_month_item_id,
                'objective_month_item_name': items_dict[objective_month_item_id]['name'],
                'objective_month_item_code':  items_dict[objective_month_item_id]['code'],
                'items_data': items_dict[objective_month_item_id]['items_data'],
            })
        assign_data = self.get_employee_assign_data()
        assign_data['items'] = items
        return assign_data

    # func trả về thông tin cơ bản của bảng giao KPI cá nhân
    def get_employee_assign_data(self):
        return {
            'id': self.id,
            'version': self.version or '',
            'name': self.name or '',
            'old_version_id': {
                'id': self.old_version_id.id or 0,
                'version': self.old_version_id.version or '',
                'name': self.old_version_id.name or '',
            },
            'department_id': {
                'id': self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id or 0,
                'name': self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.name or '',
                'code': self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.code or '',
            },
            'state': self.employee_assign_state,
            'year': self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year or 0,
            'month': self.kpi_plan_id.kpi_objective_month_main_id.month or '',
            'create_date': self.create_date or '',
            'assign_target': self.assign_target,
            'create_uid': {
                'id': self.create_uid.id or 0,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login or '',
                'avatar': self.create_uid.get_avatar_url() or '',
            },
            'kpi_plan_id': {
                'id': self.kpi_plan_id.id or 0,
                'version': self.kpi_plan_id.version or '',
            }
        }

    # Tạo bảng giao cá nhân
    def create_employee_assign(self, data, confirm=False):
        kpi_plan_id = data.get('kpi_plan_id', False)
        employee_id = data.get('employee_id', self.env.user.employee_id.id)
        items = data.get('items', [])
        if not kpi_plan_id:
            raise ValidationError('Thiếu thông tin ID kế hoạch!')
        kpi_plan = self.env['kpi.plan.month.main'].search([('id', '=', kpi_plan_id)])
        if not kpi_plan:
            raise ValidationError(f'Không tồn tại bản ghi kế hoạch với ID: {kpi_plan_id}!')
        if not items:
            raise ValidationError('Không có dữ liệu để tạo bảng giao!')
        department_id = kpi_plan.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id
        year = kpi_plan.kpi_objective_month_main_id.kpi_objective_year_main_id.year
        month = kpi_plan.kpi_objective_month_main_id.month
        self._validate_record_by_time(year, month)
        # validate trùng
        exist_assign_items = self.env['kpi.assign.month.item'].search_count(
            [('kpi_assign_id.assign_target', '=', 'employee'),
             ('employee_id', '=', employee_id),
             ('kpi_assign_id.kpi_plan_id', '=', kpi_plan_id)])
        if exist_assign_items > 0:
            raise ValidationError('Đã tồn tại Bảng giao cá nhân!')
        assign_vals = {
            'kpi_plan_id': kpi_plan_id,
            'assign_target': 'employee',
            'name': self._generate_assign_name(employee_id, department_id, month, year),
            'version': self._generate_assign_code(department_id, year,
                                                  str(month), 'employee'),
            'item_ids': []
        }
        for item in items:
            kpi_id = item.get('kpi_id', False)
            objective_month_item_id = item.get('objective_month_item_id', False)
            if not kpi_id or not objective_month_item_id:
                raise ValidationError('Thiếu thông tin KPI hoặc ID mục tiêu tháng!')
            assign_vals['item_ids'].append((0, 0, {
                'kpi_id': kpi_id,
                'objective_month_item_id': objective_month_item_id,
                'assign_ratio': item.get('assign_ratio', 0),
                'assign_amount': item.get('assign_amount', 0),
                'employee_id': employee_id,
                'note': item.get('note', ''),
            }))
        record = self.create(assign_vals)
        if confirm:
            record.confirm_employee_assign()
        return record.get_employee_assign_detail()

    # Cập nhật bảng giao cá nhân
    def update_employee_assign(self, items_data):
        year = self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year
        month = self.kpi_plan_id.kpi_objective_month_main_id.month
        self._validate_record_by_time(year, month)
        if self.employee_assign_state != 'draft':
            raise ValidationError(
                'Chỉ có thể chỉnh sửa bản ghi đang soạn thảo!')
        for item in items_data:
            item_id = item.get('item_id', False)
            item_vals = {
                'assign_ratio': item.get('assign_ratio', 0),
                'assign_amount': item.get('assign_amount', 0),
                'note': item.get('note', ''),
            }
            for item_record in self.item_ids:
                if item_record.id == item_id:
                    item_record.write(item_vals)
                    break
        return self.get_employee_assign_detail()

    # API lấy danh sách bảng giao cá nhân
    def get_employee_assign_list(self, filter_conditions, limit=20, page=1,
                 sort='create_date DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        year = filter_conditions.get('year', False)
        month = filter_conditions.get('month', False)
        state_list = filter_conditions.get('state_list', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        create_uid = filter_conditions.get('create_uid', [])
        domain = []
        if keyword:
            domain.extend([('version', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend(
                [('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
                  'in', department_ids)])
        if year:
            domain.extend(
                [('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year',
                  '=', year)])
        if month:
            domain.extend(
                [('kpi_plan_id.kpi_objective_month_main_id.month', '=', month)])
        if state_list:
            domain.extend([('employee_assign_state', 'in', state_list)])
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
        assign_list = self.search(domain, offset=offset, limit=limit,
                                  order=sort)
        total_record = self.search_count(domain)
        data = []
        for assign in assign_list:
            assign_data = assign.get_employee_assign_data()
            data.append(assign_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    # API xác nhận bảng giao cá nhân
    def confirm_employee_assign(self):
        if self.employee_assign_state == 'draft':
            self.employee_assign_state = 'confirmed'
            return self.id
        else:
            raise ValidationError('Chỉ có thể xác nhận bản ghi đang soạn thảo!')

    # ------------------ Xử lý bảng giao đơn vị -------------------------------

    # Tạo bảng giao
    def create_department_assign(self, data):
        year = data.get('year', False)
        month = data.get('month', False)
        department_id = data.get('department_id', False)
        if not year or not month or not department_id:
            raise ValidationError('Dữ liệu không hợp lệ!')
        kpi_plan = self.env['kpi.plan.month.main'].search(
            [('kpi_objective_month_main_id.kpi_objective_year_main_id.year',
              '=', year),
             ('kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
              '=', department_id), ('state', '=', 'active'),
             ('kpi_objective_month_main_id.month', '=', month)], limit=1)
        if not kpi_plan:
            raise ValidationError(
                'Bản ghi kế hoạch tháng không tồn tại hoặc chưa được active!')
        self._validate_record_by_time(year, month)
        # validate trùng
        exist_assign_items = self.env['kpi.assign.month.main'].search_count(
            [('assign_target', '=', 'department'), ('kpi_plan_id', '=', kpi_plan.id), ('state', '!=', 'inactive')])
        if exist_assign_items > 0:
            raise ValidationError('Đã tồn tại Bảng giao đơn vị!')
        # Mục tiêu
        assign_vals = {
            'kpi_plan_id': kpi_plan.id,
            'assign_target': 'department',
            'name': self._generate_assign_name(False, department_id, month, year),
            'version': self._generate_assign_code(department_id, year,
                                                  str(month), 'department'),
        }
        assign = self.create(assign_vals)
        return assign.get_detail()

    # Cập nhật trọng số
    def create_update_assign_ratio(self, data):
        kpi_id = data.get('kpi_id', False)
        assign_ratio = data.get('assign_ratio', 0)
        objective_month_item_id = data.get('objective_month_item_id', False)
        department_id = data.get('department_id', False)
        if self.assign_target == 'division' and not department_id:
            raise ValidationError('Thiếu dữ liệu ID phòng ban!')
        if not kpi_id or not objective_month_item_id:
            raise ValidationError('Thiếu dữ liệu!')
        items_vals = {
            'kpi_assign_id': self.id,
            'kpi_id': kpi_id,
            'objective_month_item_id': objective_month_item_id,
            'assign_ratio': assign_ratio,
            'department_id': department_id,
        }
        record_domain = [('kpi_assign_id', '=', self.id), ('kpi_id', '=', kpi_id),
                         ('objective_month_item_id', '=', objective_month_item_id)]
        if department_id:
            record_domain.append(('department_id', '=', department_id))
        record = self.env['kpi.assign.month.item'].search(record_domain, limit=1)
        if record:
            record.write(items_vals)
        else:
            record = self.env['kpi.assign.month.item'].create(items_vals)
        return record.id

    # chi tiết giao KPI
    def get_kpi_assign_data(self, kpi_id, objective_month_item_id, employee_id):
        domain = self.prepare_kpi_assign_amount(kpi_id, objective_month_item_id, employee_id)
        assign_item = self.env['kpi.assign.month.item'].search(domain, limit=1)
        if not assign_item:
            raise ValidationError(
                'Không tìm thấy bảng giao cá nhân đã gửi của nhân viên!')
        else:
            return assign_item.get_detail()

    def prepare_kpi_assign_amount(self, kpi_id, objective_month_item_id, employee_id):
        return [('kpi_id', '=', kpi_id),
             ('objective_month_item_id', '=', objective_month_item_id),
             ('employee_id', '=', employee_id),
             ('kpi_assign_id.assign_target', '=', 'employee'),
             ('kpi_assign_id.employee_assign_state', '=', 'confirmed'),
             ('kpi_assign_id.kpi_plan_id', '=', self.kpi_plan_id.id)]

    # ------------------ Xử lý bảng giao Khối -------------------------------
    department_id = fields.Many2one('hr.department', 'Khối')

    # API lấy dữ liệu KPI nhóm theo mục tiêu cụ thể trong tháng (màn khai báo bảng giao cá nhân)
    def get_division_assign_data_for_create(self, data):
        year = data.get('year', False)
        month = data.get('month', False)
        department_id = data.get('department_id', False)
        if not year or not month or not department_id:
            raise ValidationError('Thiếu dữ liệu!')
        #lấy danh sách đơn vị con
        all_departments = self.env['hr.department'].search([('id', 'child_of', department_id)])
        # tìm các bảng giao của đơn vị con
        kpi_assigns = self.env['kpi.assign.month.main'].search(
            [('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year',
              '=', year), ('assign_target', '=', 'department'),
             ('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
              'in', all_departments.ids), ('state', '=', 'active'),
             ('kpi_plan_id.kpi_objective_month_main_id.month', '=', month)])
        result = []
        for assign in kpi_assigns:
            department_info = {
                'id': assign.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id or 0,
                'name': assign.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.name or '',
                'code': assign.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.code or '',
            }
            kpi_plan = {
                'id': assign.kpi_plan_id.id or 0,
                'name': assign.kpi_plan_id.name or '',
                'version': assign.kpi_plan_id.version or '',
            }
            department_assign = assign.get_master_data_kpi({})
            result.append({
                'department_info': department_info,
                'kpi_plan': kpi_plan,
                'lines': department_assign.get('records', [])
            })
        return {
            'lines': result,
        }

    # Tạo bảng giao
    def create_division_assign(self, data):
        year = data.get('year', False)
        month = data.get('month', False)
        department_id = data.get('department_id', False)
        items = data.get('items', [])
        if not items:
            raise ValidationError('Không có dữ liệu để tạo bảng giao!')
        if not year or not month or not department_id:
            raise ValidationError('Dữ liệu không hợp lệ!')
        self._validate_record_by_time(year, month)
        # Mục tiêu
        assign_vals = {
            'assign_target': 'division',
            'department_id': department_id,
            'name': self._generate_assign_name(False, department_id, month, year),
            'version': self._generate_assign_code(department_id, year,
                                                  str(month), 'division'),
            'item_ids': []
        }
        for item in items:
            kpi_id = item.get('kpi_id', False)
            kpi_plan_id = item.get('kpi_plan_id', False)
            objective_month_item_id = item.get('objective_month_item_id', False)
            department_id = item.get('department_id', False)
            if not kpi_id or not objective_month_item_id:
                raise ValidationError(
                    'Thiếu thông tin KPI hoặc ID mục tiêu tháng!')
            assign_vals['item_ids'].append((0, 0, {
                'kpi_id': kpi_id,
                'kpi_plan_id': kpi_plan_id,
                'objective_month_item_id': objective_month_item_id,
                'department_id': department_id,
                'assign_ratio': item.get('assign_ratio', 0),
                'assign_amount': item.get('assign_amount', 0),
            }))
        record = self.create(assign_vals)
        return record.get_detail()

    # API lấy chi tiết bảng giao Khối
    def get_division_assign_detail(self):
        items_dict = {}
        lines = []
        for item in self.item_ids:
            department_id = item.department_id.id or 0
            objective_month_item_id = item.objective_month_item_id.id or 0
            kpi_id = item.kpi_id.id or 0
            department_info = {
                'name': item.department_id.name or '',
                'code': item.department_id.code or '',
            }
            objective_month_item_info = {
                'name': item.objective_month_item_id.month_objective_name or '',
                'code': item.objective_month_item_id.month_objective_code or '',
            }
            kpi_info = {
                'item_id': item.id,
                'id': kpi_id,
                'name': item.kpi_id.kpi_name or '',
                'code': item.kpi_id.kpi_code or '',
                'assign_ratio': item.assign_ratio or 0,
                'assign_amount': item.assign_amount or 0,
            }
            kpi_plan = {
                'id': item.kpi_plan_id.id or 0,
                'name': item.kpi_plan_id.name or '',
                'version': item.kpi_plan_id.version or '',
            }
            objective_month_item_all_info = {
                'id': objective_month_item_id,
                'name': objective_month_item_info['name'],
                'code': objective_month_item_info['code'],
                'kpi_ids': [kpi_id],
                'children': [kpi_info]
            }
            if department_id not in items_dict:
                items_dict[department_id] = {
                    'name': department_info['name'],
                    'code': department_info['code'],
                    'kpi_plan': kpi_plan,
                    'objective_month_item_ids': [objective_month_item_id],
                    'lines': [objective_month_item_all_info]
                }
            else:
                if objective_month_item_id not in items_dict[department_id]['objective_month_item_ids']:
                    items_dict[department_id]['objective_month_item_ids'].append(objective_month_item_id)
                    items_dict[department_id]['lines'].append(objective_month_item_all_info)
                else:
                    for objective_month_item_obj in items_dict[department_id]['lines']:
                        if objective_month_item_obj.get('id', False) == objective_month_item_id:
                            objective_month_item_obj['children'].append(kpi_info)
        for department_id in items_dict:
            lines.append({
                'department_info': {
                    'id': department_id,
                    'name': items_dict[department_id]['name'],
                    'code': items_dict[department_id]['code'],
                    'kpi_plan': items_dict[department_id]['kpi_plan'],
                    'lines': items_dict[department_id]['lines']
                }
            })
        detail_data = self.get_detail()
        detail_data['items'] = lines
        return detail_data

    def update_division_assign(self, items_data):
        if self.state != 'draft':
            raise ValidationError('Chỉ có thể chỉnh sửa bản ghi đang soạn thảo!')
        for item in items_data:
            item_id = item.get('item_id', False)
            item_vals = {
                'assign_ratio': item.get('assign_ratio', 0),
                'assign_amount': item.get('assign_amount', 0)
            }
            for item_record in self.item_ids:
                if item_record.id == item_id:
                    item_record.write(item_vals)
                    break
        return self.get_detail()