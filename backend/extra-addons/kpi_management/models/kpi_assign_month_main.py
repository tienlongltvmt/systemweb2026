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
        'kpi.plan.month.main', 'Kế hoạch tháng', index=True)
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
                                        string='Kỳ kế hoạch', index=True, required=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm',
                                       related='monthly_period_id.yearly_period_id',
                                       store=True)
    inactive = fields.Boolean(string='Hết hiệu lực',
                              default=False)  # dành cho case đã đc duyệt nhưng sau đó có version mới nên cần bỏ hiệu lực version cũ
    department_id = fields.Many2one('hr.department', 'Đơn vị', required=True, index=True)
    code = fields.Char(string='Mã', required=True)
    related_assign_ids = fields.Many2many('kpi.assign.month.main',
                                          'child_assign_month_main_rel',
                                          'parent_assign_id', 'child_assign_id',
                                          string='Bảng giao đơn vị con')
    kpi_objective_month_main_id = fields.Many2one(
        'kpi.objective.year.month.main', 'Mục tiêu tháng của Khối')
    additional_objective_ids = fields.Many2many('kpi.objective.year.month.item', 'kpi_assign_additional_objective_rel', 'assign_id', 'objective_id',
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

    def validate_objective_version_sync(self, department_id, monthly_period_id, is_upgrade=False):
        """
        TH3.2.1: Kiểm tra đồng bộ phiên bản mục tiêu giữa đơn vị và cấp dưới.

        So sánh:
        - Phiên bản MT tại Kế hoạch Chờ duyệt/Phê duyệt mới nhất của đơn vị
        - Phiên bản MT tại Kế hoạch gắn với Bảng giao của đơn vị cấp dưới liền kề
        """
        current_version = False
        if not is_upgrade:
            # Lấy Kế hoạch mới nhất (wait/active) của đơn vị hiện tại
            current_plan = self.env['kpi.plan.month.main'].search([
                ('department_id', '=', department_id),
                ('monthly_period_id', '=', monthly_period_id),
                ('state', 'in', ['active', 'wait'])
            ], limit=1, order='create_date DESC')

            if current_plan and current_plan.kpi_objective_month_main_id:
                current_obj_year_main = current_plan.kpi_objective_month_main_id.kpi_objective_year_main_id
                if current_obj_year_main:
                    current_version = current_obj_year_main.version
            else:
                # TH không Kế hoạch (đơn vị trung gian): Lấy Bản giao hiện tại nếu là Nâng cấp
                current_assign = self.search([
                    ('department_id', '=', department_id),
                    ('monthly_period_id', '=', monthly_period_id),
                    ('state', 'in', ['active', 'wait'])
                ], limit=1, order='create_date DESC')
                if current_assign and current_assign.kpi_objective_month_main_id:
                    current_obj_year_main = current_assign.kpi_objective_month_main_id.kpi_objective_year_main_id
                    if current_obj_year_main:
                        current_version = current_obj_year_main.version

        # Lấy đơn vị cấp dưới
        child_departments = self.env['hr.department'].search([
            ('parent_id', '=', department_id)
        ])

        if not child_departments:
            return  # Không có đơn vị con → bỏ qua

        # Kiểm tra từng đơn vị con
        for child_dept in child_departments:
            # Bảng giao hiệu lực hoặc chờ duyệt của đơn vị con
            child_assign = self.search([
                ('department_id', '=', child_dept.id),
                ('monthly_period_id', '=', monthly_period_id),
                ('state', 'in', ['active', 'wait'])
            ], limit=1, order='create_date DESC')

            # if not child_assign or not child_assign.kpi_plan_id:
            # if not child_assign or not child_assign.kpi_objective_month_main_id:
            if not child_assign:
                raise ValidationError('Đơn vị con %s chưa có bảng giao hiệu lực hoặc chờ phê duyệt.' % child_dept.name)

            # Phiên bản mục tiêu năm gắn với Kế hoạch của Bảng giao con
            # child_obj_year_main = child_assign.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id
            # child_obj_year_main = child_assign.kpi_objective_month_main_id.kpi_objective_year_main_id
            # SRS: Lấy version qua "kế hoạch gắn với bảng giao" (kpi_plan_id)
            # Fallback sang kpi_objective_month_main_id nếu không có kpi_plan_id (đơn vị trung gian)
            if child_assign.kpi_plan_id and child_assign.kpi_plan_id.kpi_objective_month_main_id:
                child_obj_year_main = child_assign.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id
            elif child_assign.kpi_objective_month_main_id:
                child_obj_year_main = child_assign.kpi_objective_month_main_id.kpi_objective_year_main_id
            else:
                continue

            if not child_obj_year_main:
                continue

            child_version = child_obj_year_main.version

            if not current_version:
                # Nếu Cha không Kế hoạch và không Bảng giao (Tạo mới đơn vị trung gian)
                # Lấy đứa con đầu tiên có Mục tiêu làm gốc tham chiếu cho các con sau
                current_version = child_version
            else:
                # So sánh phiên bản
                if current_version != child_version:
                    raise ValidationError(
                        'Vui lòng đồng bộ phiên bản mục tiêu tại bảng giao của đơn vị và cấp dưới'
                    )

    def check_create(self, department_id=False, monthly_period_id=False):
        """
            API check tồn tại bản ghi Bảng giao chưa:
            case 1: Tồn tại bản ghi ở trang thái ĐANG SOẠN THẢO => Chuyển đến màn chỉnh sửa
            case 2: Tồn tại bản ghi ở trang thái CHỜ DUYỆT hoặc ĐÃ DUYỆT => Luồng nâng version
            case 3: Chưa tồn tại bản ghi nào
                3.1 Nếu có đơn vị con:
                    3.1.1: Nếu tồn tại bản ghi Bảng giao đơn vị con đang ở trạng thái ĐANG SOẠN THẢO hoặc CHƯA CÓ => hệ thống thông báo lỗi và summary data bản ghi
                    3.1.2: Tạo mới và copy nội dụng các  bản ghi version của đơn vị con mới nhất được duyệt
                3.2 Nếu không có đơn vị con => Hệ thống hiển thị màn hình tạo bảng giao KPI, hệ thống liệt kê toàn bộ bảng mục tiêu công việc của đơn vị đã được gắn công việc trong bảng kế hoạch công việc theo đơn vị, kỳ KH, Kỳ năm Version mới nhất ở trạng thái (trình duyệt/ đã duyệt) để đưa vào tạo bảng giao
        """
        if not department_id or not monthly_period_id:
            raise ValidationError('Thiếu dữ liệu đơn vị hoặc Kỳ kế hoạch!')
        exist_record = self.search([('department_id', '=', department_id),
                                    ('monthly_period_id', '=',
                                     monthly_period_id)], limit=1,
                                   order='create_date DESC')
        if not exist_record:
            #Check active and wait plan
            department_plan = self.env['kpi.plan.month.main'].search(
                    [('state', 'in', ['active', 'wait']),
                     ('monthly_period_id', '=', monthly_period_id),
                     ('department_id', '=', department_id)], limit=1)
            if not department_plan:
                raise ValidationError('Kế hoạch của đơn vị chưa được trình hoặc phê duyệt!')
            lastest_record = self.search([('state', 'in', ['cancel', 'refuse']),
                                          ('department_id', '=', department_id),
                                          ('monthly_period_id', '=',
                                           monthly_period_id)], limit=1,
                                         order='create_date DESC')
            case = 3
            case_type = 'create'
            objective_month_main_id = False
            kpi_objective_main_data = {}
            kpi_plan_id = False
            related_assign_ids = []
            objectives_data = []
            additional_objectives = []
            child_department_assign_summary = {'has_assign': [], 'no_assign': []}
            child_departments = self.env['hr.department'].search(
                [('parent_id', '=', department_id)])
            if not child_departments:
                kpi_plan_id = department_plan.id
                additional_objectives = department_plan.additional_objective_ids.ids
                objective_month_main_id = department_plan.kpi_objective_month_main_id.id
                kpi_objective_main_data = department_plan.get_kpi_objective_main_data(department_plan.kpi_objective_month_main_id)

                # Use group_by_assign_items for consistency with get_detail
                # Pass empty items recordset since no assigns exist yet
                objectives_data = self.group_by_assign_items(
                    items=self.env['kpi.assign.month.item'],  # Empty recordset vì chưa có assign
                    objective_year_items=department_plan.kpi_objective_month_main_id.item_ids.mapped('kpi_objective_year_item_id'),
                    monthly_period_id=monthly_period_id,
                    additional_objective_ids=department_plan.additional_objective_ids,
                    objective_month_items=department_plan.kpi_objective_month_main_id.item_ids.ids
                )
            else:  # 3.1
                # TH3.2.1: Kiểm tra đồng bộ phiên bản mục tiêu
                self.validate_objective_version_sync(department_id, monthly_period_id)
                active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids, objective_month_main_ids, objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_assigns(child_departments, monthly_period_id, department_plan.additional_objective_ids)
                if active_assign_count != len(child_departments):  # 3.1.1
                    case_type = 'error'
                else:  # 3.1.2
                    # Don't pass objective_month_main_ids to get ALL month items from objective main
                    # not just those that exist in child department assigns
                    departments = child_departments.ids
                    departments.append(department_id)
                    objective_year_item_list, month_object_item_list = self.get_month_year_objective_for_kpi(departments, monthly_period_id)
                    if objective_year_item_list:
                        objective_year_item_list = self.env['kpi.objective.year.item'].browse(objective_year_item_list)
                    objectives_data = self.group_by_assign_items(
                        child_department_assign_items, 
                        objective_year_item_list,
                        monthly_period_id,
                        additional_objective_ids
                    )
                    if additional_objective_ids is not None:
                        additional_objectives = additional_objective_ids.ids
            data = {
                'case': case,
                'case_type': case_type,
                'lastest_version': lastest_record.version or '',
                'lastest_version_detail': lastest_record.get_detail(),
                'objective_month_main_id': objective_month_main_id,
                'kpi_objective_main_data': kpi_objective_main_data,
                'kpi_plan_id': kpi_plan_id,
                'related_assign_ids': related_assign_ids,
                'child_department_assign_summary': child_department_assign_summary,
                'additional_objective_ids': additional_objectives,
                'objectives_data': objectives_data
            }
        else:
            if exist_record.state == 'draft':
                data = {'case': 1, 'record_id': exist_record.get_detail()}
            else:
                child_department_assign_summary = {'has_assign': [], 'no_assign': []}
                case_type = 'can_upgrade'
                objectives_data = []
                additional_objectives = []
                kpi_objective_main_id = {
                    'id': '',
                    'name': '',
                    'code': '',
                    'version': '',
                    'state': '',
                }
                kpi_plan_id = 0
                objective_month_main_id = 0
                if exist_record.department_id.child_ids:
                    # TH3.2.2: Luồng Nâng cấp -> set is_upgrade=True để không ép Cha phải cùng version với Con
                    self.validate_objective_version_sync(department_id, monthly_period_id, is_upgrade=True)
                    has_child_department = True
                    active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids, objective_month_main_ids, kpi_objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_assigns(exist_record.department_id.child_ids, monthly_period_id)
                    if active_assign_count != len(exist_record.department_id.child_ids):
                        case_type = 'error'
                else:
                    has_child_department = False
                    # Nếu Kế hoạch cũ hết hạn (nâng cấp thành công) thì load dữ liệu Kế hoạch hiệu lực mới nhất
                    if exist_record.kpi_plan_id.state == 'inactive':
                        lastest_department_plan = self.env['kpi.plan.month.main'].search(
                                            [('state', 'in', ['active', 'wait']),
                                             ('monthly_period_id', '=', monthly_period_id),
                                             ('department_id', '=', department_id)], limit=1)
                        if lastest_department_plan:
                            kpi_plan_id = lastest_department_plan.id
                            objective_month_main_id = lastest_department_plan.kpi_objective_month_main_id.id
                            kpi_objective_main = lastest_department_plan.kpi_objective_month_main_id.kpi_objective_year_main_id
                            kpi_objective_main_id = {
                                'id': kpi_objective_main.id or '',
                                'name': kpi_objective_main.name or '',
                                'code': kpi_objective_main.code or '',
                                'version': kpi_objective_main.version or '',
                                'state': kpi_objective_main.state or '',
                            }
                            objectives_data = self.group_by_assign_items(
                                items=self.env['kpi.assign.month.item'],
                                objective_year_items=lastest_department_plan.kpi_objective_month_main_id.item_ids.mapped('kpi_objective_year_item_id'),
                                monthly_period_id=monthly_period_id,
                                additional_objective_ids=lastest_department_plan.additional_objective_ids,
                                objective_month_items=lastest_department_plan.kpi_objective_month_main_id.mapped('item_ids').ids
                            )
                            additional_objectives = lastest_department_plan.additional_objective_ids.ids
                data = {
                    'case': 2,
                    'case_type': case_type,
                    'has_child_department': has_child_department,
                    'objectives_data': objectives_data,
                    'kpi_plan_id': kpi_plan_id,
                    'objective_month_main_id': objective_month_main_id,
                    'kpi_objective_main_id': kpi_objective_main_id,
                    'child_department_assign_summary': child_department_assign_summary,
                    'additional_objective_ids': additional_objectives,
                    'current_version_data': exist_record.get_detail()
                }
        return data

    # Tạo bảng giao
    def create_assign(self, data, submit=False, upgrade=False):
        monthly_period_id = data.get('monthly_period_id', False)
        monthly_period = self.env['kpi.masterdata.monthly.period'].browse(monthly_period_id)
        if not monthly_period:
            raise ValidationError(f'Không tìm thấy kỳ kế hoạch với ID {monthly_period_id}')
        else:
            self.validate_editable(monthly_period)
        department_id = data.get('department_id', False)
        action_case = self.check_create(department_id, monthly_period_id)
        if not upgrade and (action_case.get('case', 0) != 3 or action_case.get('case_type', '') != 'create'):
            raise ValidationError('Không thể tạo mới Bảng giao!')
        if upgrade and (action_case.get('case', 0) != 2 or action_case.get('case_type', '') != 'can_upgrade'):
            raise ValidationError('Không thể nâng cấp phiên bản Bảng giao!')
        assign_val = {
            'code': data.get('code', False),
            'name': data.get('name', False),
            'old_version_id': data.get('old_version_id', False),
            'version': data.get('version', False),
            'monthly_period_id': monthly_period_id,
            'kpi_objective_month_main_id': data.get('objective_month_main_id', False),
            'kpi_plan_id': data.get('kpi_plan_id', False),
            'related_assign_ids': [(6, 0, data.get('related_assign_ids', []))],
            'additional_objective_ids': [(6, 0, data.get('additional_objective_ids', []))],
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
            period_ids = item.get('period_ids', [])
            period_vals = []
            for period in period_ids:
                if period.get('report_period_id', False):
                    period_vals.append((0, 0, {'report_period_id': period.get('report_period_id', False), 'amount': period.get('amount', 0)}))
            if period_vals:
                item_val['period_report_ids'] = period_vals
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
        # Nếu có đơn vị con thì copy bảng giao đơn vị con đã duyệt, nếu không có thì clone từ bản cũ
        if not self.department_id.child_ids:
            # TH3.2.2: Kiểm tra version Kế hoạch có thay đổi không
            if self.kpi_plan_id and self.kpi_plan_id.state == 'inactive':
                # Kế hoạch cũ đã hết hiệu lực => Lấy từ Kế hoạch hiệu lực/chờ duyệt mới nhất
                lastest_plan = self.env['kpi.plan.month.main'].search([
                    ('state', 'in', ['active', 'wait']),
                    ('department_id', '=', self.department_id.id),
                    ('monthly_period_id', '=', self.monthly_period_id.id)
                ], limit=1, order='create_date DESC')
                if lastest_plan:
                    assign_val['kpi_plan_id'] = lastest_plan.id
                    assign_val[
                        'kpi_objective_month_main_id'] = lastest_plan.kpi_objective_month_main_id.id if lastest_plan.kpi_objective_month_main_id else False
                    assign_val['related_assign_ids'] = [(6, 0, [])]
                    assign_val['additional_objective_ids'] = [(6, 0, lastest_plan.additional_objective_ids.ids)]
                    # Không copy items cũ - để trống vì plan đã đổi, user sẽ nhập lại
                else:
                    raise ValidationError('Không tìm thấy Kế hoạch hiệu lực mới nhất!')
            else:
                # Kế hoạch giữ nguyên => Copy từ bản cũ
                assign_val[
                    'kpi_objective_month_main_id'] = self.kpi_objective_month_main_id.id if self.kpi_objective_month_main_id else False
                assign_val['kpi_plan_id'] = self.kpi_plan_id.id if self.kpi_plan_id else False
                assign_val['related_assign_ids'] = [(6, 0, self.related_assign_ids.ids)]
                assign_val['additional_objective_ids'] = [(6, 0, self.additional_objective_ids.ids)]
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
            active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids, objective_month_main_ids, kpi_objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_assigns(self.department_id.child_ids, self.monthly_period_id.id)
            if active_assign_count != len(self.department_id.child_ids):
                raise ValidationError('Bảng giao của đơn vị cấp dưới chưa có hiệu lực hoặc chờ phê duyệt!')

            # TH3.2.1: Kiểm tra đồng bộ phiên bản mục tiêu
            self.validate_objective_version_sync(self.department_id.id, self.monthly_period_id.id)
            assign_val['kpi_plan_id'] = self.kpi_plan_id.id if self.kpi_plan_id else False
            assign_val['related_assign_ids'] = [(6, 0, related_assign_ids)]
            if additional_objective_ids is not None:
                assign_val['additional_objective_ids'] = [(6, 0, additional_objective_ids.ids)]
            assign_val['kpi_objective_month_main_id'] = kpi_objective_month_main_id
            item_group_by_data = {}
            department_assign_items = self.item_ids
            if child_department_assign_items:
                child_department_assign_items = self.env['kpi.assign.month.item'].browse([rec.id for rec in child_department_assign_items])
                department_assign_items |= child_department_assign_items
            for item in department_assign_items:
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
        period_update_vals = []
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
                period_ids = item.get('period_ids', [])
                period_vals = []
                for period in period_ids:
                    if period.get('report_period_id', False):
                        period_vals.append((0, 0, {'report_period_id': period.get('report_period_id', False), 'amount': period.get('amount', 0)}))
                if period_vals:
                    item_val['period_report_ids'] = period_vals
                item_need_to_create.append(item_val)
            else:
                period_ids = item.get('period_ids', [])
                for period in period_ids:
                    if period.get('id', False):
                        period_update_vals.append({'id': period.get('id', False), 'amount': period.get('amount', False)})
                item_need_to_update[item.get('item_id', False)] = item_val
                item_ids.append(item.get('item_id', False))
        for item_record in self.item_ids:
            if item_record.id not in item_ids:
                item_record.unlink()
            else:
                update_val = item_need_to_update.get(item_record.id, {})
                if update_val:
                    item_record.update(update_val)
        for period_update in period_update_vals:
            period = self.env['kpi.assign.month.item.period.report'].browse(period_update.get('id', False)).exists()
            if period:
                period.write({'amount': period_update.get('amount', 0)})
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

    def group_by_assign_items(self, items, objective_year_items=[], monthly_period_id=False, objective_month_items=[], show_all_objectives=False, additional_objective_ids=None):
        data = []  # Nhóm theo Mục tiêu năm > Mục tiêu cụ thể trong kỳ
        if len(objective_year_items) == 0:
            objective_year_items = self.env['kpi.objective.year.item']
        if not objective_year_items and not objective_month_items and self.item_ids:
            objective_year_items = self.item_ids.mapped('objective_year_item_id')
            objective_month_items = self.item_ids.mapped('objective_month_item_id').ids
        if not objective_year_items and self.kpi_plan_id:
            objective_year_items = self.kpi_plan_id.item_ids.mapped('objective_year_item_id')
            objective_month_items = self.kpi_plan_id.item_ids.mapped('objective_month_item_id').ids
        if self.related_assign_ids:
            child_year_items = self.related_assign_ids.item_ids.mapped('objective_year_item_id')
            child_month_items = self.related_assign_ids.item_ids.mapped('objective_month_item_id').ids
            if objective_year_items:
                objective_year_items |= child_year_items
            else:
                objective_year_items = child_year_items
            if objective_month_items:
                objective_month_items = list(set(objective_month_items + child_month_items))
            else:
                objective_month_items = child_month_items
        if self.monthly_period_id:
            monthly_period_id = self.monthly_period_id.id
        if not objective_year_items and self.kpi_objective_month_main_id:
            objective_year_items = self.kpi_objective_month_main_id.item_ids.kpi_objective_year_item_id
        if not objective_month_items and self.kpi_objective_month_main_id:
            objective_month_items = self.kpi_objective_month_main_id.item_ids.ids
        if additional_objective_ids is not None:
            objective_month_items += additional_objective_ids.ids
            objective_year_items = objective_year_items | additional_objective_ids.mapped('kpi_objective_year_item_id')
        for objective_year_item in objective_year_items:
            objective_year_item_val = {
                'obj_year_item_id': objective_year_item.id,
                'obj_year_item_name': objective_year_item.year_objective_name or '',
                'obj_year_item_code': objective_year_item.year_objective_code or '',
                'obj_month_items': [],
            }
            for objective_month_item in objective_year_item.objective_month_item_ids:
                # Chỉ filter khi show_all_objectives=False (để maintain backward compatibility)
                # if not show_all_objectives and objective_month_items and objective_month_item.id not in objective_month_items:
                if objective_month_items and objective_month_item.id not in objective_month_items:
                    continue
                if (additional_objective_ids is not None and objective_month_item.id in additional_objective_ids.ids) or objective_month_item.kpi_objective_year_month_main_id.monthly_period_id.id == monthly_period_id:
                    objective_month_item_val = {
                        'id': objective_month_item.id,
                        'name': objective_month_item.month_objective_name or '',
                        'code': objective_month_item.month_objective_code or '',
                        'monthly_period_id': objective_month_item.kpi_objective_year_month_main_id.monthly_period_id.get_detail(),
                        'kpi_data': []
                    }
                    for assign_item in items:
                        if assign_item.objective_year_item_id == objective_year_item and assign_item.objective_month_item_id == objective_month_item:
                            period_ids = []
                            if assign_item.period_report_ids:
                                for period in assign_item.period_report_ids:
                                    period_ids.append({
                                        'id': period.id,
                                        'amount': period.amount,
                                        'description': period.description,
                                        })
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
                                'item_department_id': {
                                    'id': assign_item.kpi_assign_id.department_id.id or 0,
                                    'name': assign_item.kpi_assign_id.department_id.name or '',
                                    'code': assign_item.kpi_assign_id.department_id.code or '',
                                },
                                'assign_ratio': assign_item.assign_ratio,
                                'assign_amount': assign_item.assign_amount,
                                'amount': assign_item.amount,
                                'total_amount_month': assign_item.total_amount_month,
                                'period_ids': period_ids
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

    def get_kpi_list(self, keyword=None, selected_ids=[], monthly_period_id=None):
        domain = [('id', 'not in', selected_ids), ('kpi_category_id.category_type', '=', 'professional')]
        data = []
        if keyword is not None:
            domain = expression.AND([domain, ['|', ('kpi_code', 'ilike', keyword.strip()), ('kpi_name', 'ilike', keyword.strip())]])
        records = self.env['kpi.masterdata.kpi'].search(domain)
        data_groupby = {}
        period_vals = []
        if monthly_period_id:
            period_reports = self.env['kpi.masterdata.report.period'].search([('monthly_period_id', '=', monthly_period_id)])
            for period in period_reports:
                period_vals.append({'report_period_id': period.id, 'description': period.description})
        for kpi in records:
            kpi_data = {
                'id': kpi.id,
                'name': kpi.kpi_name,
                'code': kpi.kpi_code,
                'type': kpi.kpi_type or '',
                'ratio': kpi.ratio,
                'formula': kpi.formula or '',
                'unit_id': {
                    'id': kpi.kpi_unit_id.id or 0,
                    'name': kpi.kpi_unit_id.name or '',
                },
                'period_ids': period_vals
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
    
    def get_month_year_objective_for_kpi(self, departments, monthly_period_id):
        objective_year_item_list = []
        objective_month_main_ids = []
        for department in departments:
            department_plan = self.env['kpi.plan.month.main'].search(
                    [('state', 'in', ['active', 'wait']),
                     ('monthly_period_id', '=', monthly_period_id),
                     ('department_id', '=', department)], limit=1)
            if department_plan:
                objective_year_items=department_plan.kpi_objective_month_main_id.item_ids.mapped('kpi_objective_year_item_id').ids
                objective_month_items=department_plan.kpi_objective_month_main_id.item_ids.mapped('kpi_objective_year_month_main_id').ids
                for objective_year_item in objective_year_items:
                    if objective_year_item not in objective_year_item_list:
                        objective_year_item_list.append(objective_year_item)
                for objective_month_item in objective_month_items:
                    if objective_month_item not in objective_month_main_ids:
                        objective_month_main_ids.append(objective_month_item)
        return objective_year_item_list, objective_month_main_ids
    
    def get_lastest_child_assigns(self, departments, monthly_period_id, additional_objective_ids = None):
        active_assign_count = 0
        child_department_assign_items = []
        related_assign_ids = []
        objective_month_main_ids = []
        objective_year_item_list = []
        kpi_objective_month_main_id = False
        kpi_objective_main_data = {}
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
            # check xem có bản ghi hiệu lực/chờ duyệt chưa, nếu chưa thì lấy bản mới nhất
            child_department_assign = self.search(
                [('department_id', '=', department.id),
                 ('state', 'in', ['active', 'wait']),
                 ('monthly_period_id', '=', monthly_period_id)], limit=1,
                order='create_date DESC')
            if not child_department_assign:
                child_department_assign = self.search(
                    [('department_id', '=', department.id),
                     ('monthly_period_id', '=', monthly_period_id)], limit=1,
                    order='create_date DESC')

            if not child_department_assign:
                child_department_assign_summary['no_assign'].append(
                    department_val)
            else:
                if child_department_assign.kpi_objective_month_main_id and not kpi_objective_month_main_id:
                    kpi_objective_month_main_id = child_department_assign.kpi_objective_month_main_id.id
                    kpi_objective_main_data = {
                        'id': child_department_assign.kpi_objective_month_main_id.kpi_objective_year_main_id.id or 0,
                        'name': child_department_assign.kpi_objective_month_main_id.kpi_objective_year_main_id.name or '',
                        'code': child_department_assign.kpi_objective_month_main_id.kpi_objective_year_main_id.code or '',
                        'version': child_department_assign.kpi_objective_month_main_id.kpi_objective_year_main_id.version or '',
                        'state': child_department_assign.kpi_objective_month_main_id.kpi_objective_year_main_id.state or '',
                    }
                if child_department_assign.additional_objective_ids:
                    if additional_objective_ids is None:
                        additional_objective_ids = child_department_assign.additional_objective_ids
                    else:
                        additional_objective_ids = additional_objective_ids | child_department_assign.additional_objective_ids
                related_assign_ids.append(child_department_assign.id)
                child_dep_assign_objective_year_items = child_department_assign.kpi_plan_id.item_ids.mapped(
                    'objective_year_item_id')
                if not child_dep_assign_objective_year_items:
                    child_dep_assign_objective_year_items = child_department_assign.kpi_objective_month_main_id.item_ids.kpi_objective_year_item_id
                for oyi in child_dep_assign_objective_year_items:
                    if oyi not in objective_year_item_list:
                        objective_year_item_list.append(oyi)
                department_val['assign_state'] = child_department_assign.state
                child_department_assign_summary['has_assign'].append(
                    department_val)
                if child_department_assign.state in ['active', 'wait']:
                    active_assign_count += 1
            for assign_item in child_department_assign.item_ids:
                child_department_assign_items.append(assign_item)
                if assign_item.objective_month_item_id.id not in objective_month_main_ids:
                    objective_month_main_ids.append(assign_item.objective_month_item_id.id)
        return active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids, objective_month_main_ids, kpi_objective_month_main_id, kpi_objective_main_data, additional_objective_ids

    def get_detail(self):
        data = self.get_assign_data()
        data['items'] = self.group_by_assign_items(items=self.item_ids, additional_objective_ids=self.additional_objective_ids)
        data['additional_objective_ids'] = self.additional_objective_ids.ids
        child_department_assign_summary = {}
        if self.department_id.child_ids:
            active_assign_count, child_department_assign_items, objective_year_item_list, child_department_assign_summary, related_assign_ids, objective_month_main_ids, kpi_objective_month_main_id, kpi_objective_main_data, additional_objective_ids = self.get_lastest_child_assigns(
                self.department_id.child_ids, self.monthly_period_id.id)
        data['child_department_plans_summary'] = child_department_assign_summary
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

    def delete_assign(self, assign_id):
        if not assign_id:
            raise ValidationError('Thiếu dữ liệu!')
        assign = self.search([('id', '=', assign_id)])
        if not assign:
            raise ValidationError(
                'Không tồn tại bản ghi!')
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
        yearly_period_id = filter_conditions.get('yearly_period_id', False)
        state_list = filter_conditions.get('state_list', False)
        assign_target = filter_conditions.get('assign_target', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        create_uid = filter_conditions.get('create_uid', [])
        domain = []
        if keyword:
            domain.extend(
                ['|', '|', '|', ('version', 'ilike', keyword.strip()),
                ('code', 'ilike', keyword.strip()),
                ('name', 'ilike', keyword.strip()),
                ('request_ids.name', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend([('department_id', 'in', department_ids)])
        if monthly_period_ids:
            domain.extend([('monthly_period_id', 'in', monthly_period_ids)])
        if assign_target:
            domain.extend(
                [('assign_target', '=', assign_target)])
        if yearly_period_id:
            domain.extend(
                [('monthly_period_id.yearly_period_id', '=', yearly_period_id)])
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
        if self.kpi_plan_id:
            kpi_objective_main_id = self.kpi_plan_id.get_kpi_objective_main_data(
                self.kpi_objective_month_main_id)
        else:
            kpi_objective_main_id = {
                'id': self.kpi_objective_month_main_id.kpi_objective_year_main_id.id or 0,
                'name': self.kpi_objective_month_main_id.kpi_objective_year_main_id.name or '',
                'code': self.kpi_objective_month_main_id.kpi_objective_year_main_id.code or '',
                'version': self.kpi_objective_month_main_id.kpi_objective_year_main_id.version or '',
                'state': self.kpi_objective_month_main_id.kpi_objective_year_main_id.state or '',
            }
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
            'kpi_plan_id': {
                'id': self.kpi_plan_id.id or 0,
                'name': self.kpi_plan_id.name or '',
                'code': self.kpi_plan_id.code or '',
                'version': self.kpi_plan_id.version or '',
                'state': self.kpi_plan_id.state,
            },
            'kpi_objective_main_id': kpi_objective_main_id,
        }

    # Tạo tờ trình
    def create_request(self):
        local_date = self.get_local_date()
        if self.monthly_period_id and self.monthly_period_id.modify_deadline and local_date > self.monthly_period_id.modify_deadline:
            raise ValidationError(
                f'Bạn không thể trình do đã vượt quá hạn chỉnh sửa {self.monthly_period_id.modify_deadline.strftime("%d/%m/%Y")}, vui lòng hủy bảng giao!')
        to_do_assigns = self.search_count(
            [('state', 'in', ['draft', 'wait']),
             ('monthly_period_id', '=', self.monthly_period_id.id),
             ('id', '!=', self.id),
             ('department_id', '=', self.department_id.id)])
        if to_do_assigns > 0:
            raise ValidationError(
                'Vẫn còn tờ trình phiên bản bảng giao trước đó đang đợi phê duyệt, vui lòng xử lý trước khi trình hiệu lực!')
        if self.kpi_plan_id and self.kpi_plan_id.state not in ['active', 'inactive']:
            raise ValidationError('Phiên bản kế hoạch tương ứng chưa có hiệu lực, không thể trình hiệu lực bảng giao!')
        if self.state != 'draft':
            raise ValidationError('Chỉ có thể trình hiệu lực ở trạng thái đang soạn thảo!')
        if len(self.request_ids) > 0:
            raise ValidationError('Bảng giao đã được trình!')
        create_request_rule_env = self.env['kpi.masterdata.create.request.rule']
        author_department = self.department_id
        create_request_rule_domain = create_request_rule_env._prepare_rule_config_domain(
            author_department.id, self.env.user.employee_id.id, False, False,
            'assign')
        create_request_rule = create_request_rule_env.search(
            create_request_rule_domain, order="create_date desc", limit=1)
        if not create_request_rule:
            raise ValidationError('Chưa cấu hình quy tắc tạo tờ trình!')
        request_vals = create_request_rule._prepare_base_request_vals()
        request_vals['name_request'] = f"Phê duyệt Bảng giao chỉ tiêu (KPI) {self.department_id.name} {self.monthly_period_id.description}/{self.yearly_period_id.description}"
        request_vals['kpi_assign_id'] = self.id
        request = self.env['request.request'].action_create(request_vals)
        request.action_start()
        return request.id

    # ------------------ Xử lý bảng giao cá nhân (bỏ ko dùng nữa)-------------------------------
    employee_assign_state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('confirmed', _('Xác nhận'))],
                                        default='draft',
                                        string='Trạng thái bảng giao cá nhân')