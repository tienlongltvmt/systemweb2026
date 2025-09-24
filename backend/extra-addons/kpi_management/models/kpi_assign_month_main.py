# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import xlsxwriter
from io import BytesIO
import base64


class KPIAssignMonthMain(models.Model):
    _name = 'kpi.assign.month.main'
    _rec_name = 'version'
    _description = 'Bảng giao KPI'

    kpi_plan_id = fields.Many2one(
        'kpi.plan.month.main', 'Kế hoạch tháng')
    old_version_id = fields.Many2one('kpi.assign.month.main', 'Phiên bản cũ')
    version = fields.Char(string='Version')
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('wait', _('Chờ duyệt')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực'))],
                             string=_('Trạng thái'), compute='_compute_state',
                             store=True)
    request_ids = fields.One2many('request.request', 'kpi_assign_id',
                                  string="Tờ trình")
    detail_ids = fields.One2many('kpi.assign.month.main.detail',
                                 'kpi_assign_id',
                                 string="Chi tiết")

    @api.depends('request_ids', 'request_ids.status')
    def _compute_state(self):
        for rec in self:
            state = 'draft'
            if rec.request_ids:
                state = 'wait'
                if rec.request_ids[0].status in ['flag_cancel', 'refuse_done',
                                                 'flag_reject']:
                    state = 'inactive'
                elif rec.request_ids[0].status in ['closed']:
                    state = 'active'
            rec.sudo().state = state

    def _get_published_model_action(self):
        published_model_action = super(KPIAssignMonthMain,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'create_assign',
            'get_data_for_create',
            'get_detail',
            'update_assign',
            'delete_assign',
            'get_list',
            'clone_assign',
            'export_assign',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIAssignMonthMain,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'update_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'delete_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'clone_assign': [
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_data_for_create': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_detail': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'get_list': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
            'export_assign': [
                'kpi_management.res_permissions_kpi_assign_user',
                'kpi_management.res_permissions_kpi_assign_setting'],
        })
        return published_action_permissions

    # Tạo bảng giao
    def create_assign(self, data):
        kpi_plan_id = data.get('kpi_plan_id', False)
        if not kpi_plan_id:
            raise ValidationError('Thiếu dữ liệu để tạo bảng giao!')
        kpi_plan = self.env['kpi.plan.month.main'].search(
            [('id', '=', kpi_plan_id)])
        if not kpi_plan:
            raise ValidationError('Không tồn tại bản ghi kế hoạch tháng!')
        year = kpi_plan.kpi_objective_month_main_id.kpi_objective_year_main_id.year
        department_id = kpi_plan.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id
        month = kpi_plan.kpi_objective_month_main_id.month
        self._validate_record_by_time(year, month)
        # Mục tiêu
        assign_vals = {
            'kpi_plan_id': kpi_plan_id,
            'version': self._generate_assign_code(department_id, year,
                                                  str(month)),
        }
        details = []
        for line in data.get('details', []):
            target_kpi_id = line.get('target_kpi_id', False)
            if not target_kpi_id:
                raise ValidationError('Thiếu dữ liệu để tạo bảng giao!')
            else:
                detail_vals = {
                    'target_kpi_id': target_kpi_id,
                    'ratio': line.get('ratio', 0),
                    'target_amount': line.get('target_amount', ''),
                    'note': line.get('note', ''),
                }
                self._validate_detail_record(detail_vals)
                details.append((0, 0, detail_vals))
        assign_vals['detail_ids'] = details
        assign = self.create(assign_vals)
        return {
            'record': {
                'id': assign.id,
                'kpi_plan_id': assign.kpi_plan_id.id,
                'version': assign.version or '',
            }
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
        sheet.write(2, 5, period)
        sheet.write(3, 4, 'Version sao chép:')
        sheet.write(3, 5, self.old_version_id.version or '')

        sheet.write(5, 1, 'Mã mục tiêu', style_dict['table_header_center'])
        sheet.write(5, 2, 'Tên mục tiêu tháng', style_dict['table_header_center'])
        sheet.write(5, 3, 'KPI', style_dict['table_header_center'])
        sheet.write(5, 4, 'Cách đo lường', style_dict['table_header_center'])
        sheet.write(5, 5, 'Đơn vị tính', style_dict['table_header_center'])
        sheet.write(5, 6, 'Trọng số', style_dict['table_header_center'])
        sheet.write(5, 7, 'Chỉ tiêu giao', style_dict['table_header_center'])
        sheet.write(5, 8, 'Loại KPI', style_dict['table_header_center'])
        sheet.write(5, 9, 'Thông tin tham chiếu/Ghi chú', style_dict['table_header_center'])
        data_row = 6
        for detail in self.detail_ids:
            objective_code = detail.target_kpi_id.plan_item_id.objective_month_item_id.month_objective_name or ''
            objective_name = detail.target_kpi_id.plan_item_id.objective_month_item_id.month_objective_name or ''
            kpi_name = detail.target_kpi_id.kpi_id.kpi_name or ''
            kpi_unit_name = detail.target_kpi_id.kpi_id.kpi_unit_id.name or ''
            ratio = detail.ratio or ''
            target_amount = detail.target_amount or ''
            formula = detail.target_kpi_id.kpi_id.formula or ''
            kpi_type = self.get_kpi_type_label(detail.target_kpi_id.kpi_id.kpi_type)
            note = detail.note or ''
            sheet.write(data_row, 1, objective_code,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 2, objective_name,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 3, kpi_name,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 4, formula,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 5, kpi_unit_name,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 6, ratio,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 7, target_amount,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 8, kpi_type,
                        style_dict['table_normal_left'])
            sheet.write(data_row, 9, note,
                        style_dict['table_normal_left'])
            data_row += 1

    def get_kpi_type_label(self, kpi_type):
        if kpi_type == 'positive':
            return "Thuận"
        elif kpi_type == 'negative':
            return "Nghịch"
        else:
            return ""

    def get_detail(self):
        details = []
        for line in self.detail_ids:
            details.append(line.get_detail())
        return {
            'id': self.id,
            'kpi_plan_id': {
                'id': self.kpi_plan_id.id or 0,
                'version': self.kpi_plan_id.version or '',
            },
            'version': self.version,
            'old_version_id': {
                'id': self.old_version_id.id or 0,
                'version': self.old_version_id.version or '',
            },
            'state': self.state,
            'details': details,
            'request_id': {
                'id': self.request_ids[0].id if self.request_ids else 0,
                'name': self.request_ids[0].name if self.request_ids else '',
            },
        }

    def get_data_for_create(self, filter_conditions):
        year = filter_conditions.get('year', False)
        month = filter_conditions.get('month', False)
        department_id = filter_conditions.get('department_id', False)
        if not year or not month or not department_id:
            raise ValidationError('Thiếu dữ liệu!')
        # tìm kế hoạch tháng
        plan = self.env['kpi.plan.month.main'].search(
            [('kpi_objective_month_main_id.month', '=', str(month)),
             ('kpi_objective_month_main_id.kpi_objective_year_main_id.year',
              '=', year),
             ('kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
              '=', department_id),
             ('state', '=', 'active')],
            limit=1)
        if not plan:
            raise ValidationError('Không tìm thấy kế hoạch tháng!')
        data = []
        for line in plan.item_ids.target_kpi_ids:
            data.append(self.get_target_kpi_data(line))
        return {
            'kpi_plan_id': plan.id,
            'year': year,
            'month': month,
            'department_id': department_id,
            'details': data,
        }

    def update_assign(self, details_data):
        if self.state != 'draft':
            raise ValidationError(
                'Chỉ có thể chỉnh sửa bản ghi đang soạn thảo!')
        for detail in details_data:
            detail_id = detail.get('detail_id', False)
            detail_vals = {
                'ratio': detail.get('ratio', 0),
                'target_amount': detail.get('target_amount', ''),
                'note': detail.get('note', ''),
            }
            self._validate_detail_record(detail_vals)
            for detail_record in self.detail_ids:
                if detail_record.id == detail_id:
                    detail_record.write(detail_vals)
                    break
        return self.id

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
                 sort='version ASC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        year = filter_conditions.get('year', False)
        month = filter_conditions.get('month', False)
        state_list = filter_conditions.get('state_list', False)
        domain = []
        if keyword:
            domain.extend(
                ['|', '|',
                 ('detail_ids.target_kpi_id.kpi_id',
                  'ilike',
                  keyword.strip()),
                 ('detail_ids.target_kpi_id.kpi_id.formula', 'ilike',
                  keyword.strip()),
                 ('detail_ids.target_kpi_id.plan_item_id.objective_month_item_id.month_objective_name',
                  'ilike',
                  keyword.strip())])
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
            domain.extend([('state', 'in', state_list)])
        offset = limit * (page - 1)
        assign_list = self.search(domain, offset=offset, limit=limit,
                                  order=sort)
        total_record = self.search_count(domain)
        data = []
        for assign in assign_list:
            assign_data = assign.get_detail()
            data.append(assign_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    def clone_assign(self):
        details = []
        department_id = self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id.id
        year = self.kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year
        month = self.kpi_plan_id.kpi_objective_month_main_id.month
        for detail in self.detail_ids:
            details.append({
                "target_kpi_id": detail.target_kpi_id.id,
                "ratio": detail.ratio,
                "target_amount": detail.target_amount,
                "note": detail.note,
            })
        clone_assign_vals = {
            'kpi_plan_id': self.kpi_plan_id.id,
            'old_version_id': self.id,
            'version': self._generate_assign_code(department_id, year, month),
            'details': details
        }
        new_assign = self.create_assign(clone_assign_vals)
        return new_assign

    def get_target_kpi_data(self, rec):
        return {
            'target_kpi_id': rec.id,
            'objective_month_item_id': {
                'id': rec.plan_item_id.objective_month_item_id.id or 0,
                'name': rec.plan_item_id.objective_month_item_id.month_objective_name or '',
                'code': rec.plan_item_id.objective_month_item_id.month_objective_code or '',
            },
            'kpi_id': {
                'id': rec.kpi_id.id or 0,
                'name': rec.kpi_id.kpi_name or '',
                'code': rec.kpi_id.kpi_code or '',
            },
            'kpi_unit_id': {
                'id': rec.kpi_id.kpi_unit_id.id or 0,
                'name': rec.kpi_id.kpi_unit_id.name or '',
            },
            'formula': rec.kpi_id.formula or '',
            'kpi_type': rec.kpi_id.kpi_type or '',
            'ratio_validate': rec.kpi_id.ratio,
        }

    def _generate_assign_code(self, department_id, year, month):
        department_code = ''
        department = self.env['hr.department'].search(
            [('id', '=', department_id)])
        if department:
            if department.org_level == 3:
                department_code = department.code
            if department.org_level > 3:
                if department.parent_id and department.parent_id.code:
                    department_code = f"{department.code}-{department.parent_id.code}"
                else:
                    department_code = department.code
        exist_record = self.search(
            [('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.department_id',
              '=', department_id),
             ('kpi_plan_id.kpi_objective_month_main_id.kpi_objective_year_main_id.year',
              '=', year),
             ('kpi_plan_id.kpi_objective_month_main_id.month', '=', month)], order="id DESC", limit=1)
        exist_record_sequence = 0
        if exist_record and exist_record.version:
            exist_record_sequence = int(exist_record.version.split('.')[-1])
        index = exist_record_sequence + 1
        if month in [10, 11, 12, '10', '11', '12']:
            return f"BG.{str(year)[-2:]}{month}.{department_code}.{str(index).zfill(3)}"
        else:
            return f"BG.{str(year)[-2:]}0{month}.{department_code}.{str(index).zfill(3)}"

    def _validate_record_by_time(self, year, month):
        current_month = fields.Date.today().month
        current_year = fields.Date.today().year
        if year < current_year or (
                year == current_year and int(month) < current_month):
            raise ValidationError('Không thể thao tác với dữ liệu quá khứ!')

    def _validate_detail_record(self, obj: dict) -> None:
        if not obj['ratio']:
            raise ValidationError('Thiếu dữ liệu trọng số!')
        if not obj['target_amount']:
            raise ValidationError('Thiếu dữ liệu chỉ tiêu giao!')
