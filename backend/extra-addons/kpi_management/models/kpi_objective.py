# -*- coding:utf-8 -*-
from numpy.core.records import record
from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjective(models.Model):
    _name = 'kpi.objective'
    _rec_name = 'version'
    _description = 'Mục tiêu'
    _inherit = ['mail.thread']

    department_id = fields.Many2one('hr.department', 'Đơn vị', tracking=True, required=True)
    old_version_id = fields.Many2one('kpi.objective', 'Phiên bản cũ')
    version = fields.Char(string='Version')
    year = fields.Integer(string='Year', required=True)
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('wait', _('Chờ duyệt')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực'))],
                             string=_('Trạng thái'), compute='_compute_state', store=True)
    objective_request_type_ids = fields.One2many('kpi.objective.request.type', 'kpi_objective_id',
                                                 string="Danh sách mục tiêu theo Chức năng nhiệm vụ")
    request_ids = fields.One2many('request.request', 'kpi_objective_id', string="Tờ trình")

    @api.depends('request_ids', 'request_ids.status')
    def _compute_state(self):
        for rec in self:
            state = 'draft'
            if rec.request_ids:
                state = 'wait'
                if rec.request_ids[0].status in ['flag_cancel', 'refuse_done', 'flag_reject']:
                    state = 'inactive'
                elif rec.request_ids[0].status in ['closed']:
                    state = 'active'
            rec.sudo().state = state

    def _get_published_model_action(self):
        published_model_action = super(KpiObjective, self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
            'get_detail',
            'create_objective',
            'delete_objective',
            'create_update_objective_year',
            'create_update_objective_month_detail',
            'get_objective_year_by_request_type',
            'get_objective_year_list',
            'get_objective_month_by_objective_year',
            'get_request_types_for_objective',
            'apply_objective_year_for_month',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KpiObjective, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['kpi_management.res_permissions_objective_setting',
                         'kpi_management.res_permissions_objective_user',
                         'kpi_management.res_permissions_objective_admin'],
            'get_detail': ['kpi_management.res_permissions_objective_setting',
                           'kpi_management.res_permissions_objective_user',
                           'kpi_management.res_permissions_objective_admin'],
            'get_objective_year_by_request_type': ['kpi_management.res_permissions_objective_setting',
                                                   'kpi_management.res_permissions_objective_user',
                                                   'kpi_management.res_permissions_objective_admin'],
            'get_objective_year_list': ['kpi_management.res_permissions_objective_setting',
                                        'kpi_management.res_permissions_objective_user',
                                        'kpi_management.res_permissions_objective_admin'],
            'get_objective_month_by_objective_year': ['kpi_management.res_permissions_objective_setting',
                                                      'kpi_management.res_permissions_objective_user',
                                                      'kpi_management.res_permissions_objective_admin'],
            'get_request_types_for_objective': ['kpi_management.res_permissions_objective_setting',
                                                'kpi_management.res_permissions_objective_user',
                                                'kpi_management.res_permissions_objective_admin'],
            'create_objective': ['kpi_management.res_permissions_objective_setting',
                                 'kpi_management.res_permissions_objective_admin'],
            'delete_objective': ['kpi_management.res_permissions_objective_setting',
                                 'kpi_management.res_permissions_objective_admin'],
            'create_update_objective_year': ['kpi_management.res_permissions_objective_setting',
                                             'kpi_management.res_permissions_objective_admin'],
            'create_update_objective_month_detail': ['kpi_management.res_permissions_objective_setting',
                                                     'kpi_management.res_permissions_objective_admin'],
            'apply_objective_year_for_month': ['kpi_management.res_permissions_objective_setting',
                                                     'kpi_management.res_permissions_objective_admin'],
        })
        return published_action_permissions

    def get_list(self, filter_conditions, limit=20, page=1, sort='year DESC'):
        keyword = filter_conditions.get('keyword', False)
        department_ids = filter_conditions.get('department_ids', False)
        year = filter_conditions.get('year', False)
        state_list = filter_conditions.get('state_list', False)
        domain = []
        if keyword:
            domain.extend(['|', '|', ('objective_request_type_ids.objective_year_ids.year_objective_name', 'ilike', keyword.strip()),
                           ('objective_request_type_ids.type_id', 'ilike', keyword.strip()),
                           ('objective_request_type_ids.parent_type_id', 'ilike', keyword.strip())])
        if department_ids:
            domain.extend([('department_id', 'in', department_ids)])
        if year:
            domain.extend([('year', '=', year)])
        if state_list:
            domain.extend([('state', 'in', state_list)])
        offset = limit * (page - 1)
        objective_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for objective in objective_list:
            objective_year = []
            for line in objective.objective_request_type_ids.objective_year_ids:
                objective_year.append({
                    'id': line.id or 0,
                    'type_id': {
                        'id': line.kpi_objective_request_type_id.type_id.id or 0,
                        'code': line.kpi_objective_request_type_id.type_id.code or '',
                        'name': line.kpi_objective_request_type_id.type_id.name or '',
                    },
                    'parent_type_id': {
                        'id': line.kpi_objective_request_type_id.parent_type_id.id or 0,
                        'code': line.kpi_objective_request_type_id.parent_type_id.code or '',
                        'name': line.kpi_objective_request_type_id.parent_type_id.name or '',
                    },
                    'year_objective_code': line.year_objective_code,
                    'year_objective_name': line.year_objective_name,
                })
            objective_data = objective.get_objective_data()
            objective_data['objective_year'] = objective_year
            data.append(objective_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    def get_detail(self):
        data = self.get_objective_data()
        objective_request_type = []
        for rec in self.objective_request_type_ids:
            objective_request_type.append(rec.get_detail())
        data['objective_request_type_ids'] = objective_request_type
        return {
            'records': data,
        }

    # lấy dữ liệu mục tiêu theo chức năng nhiệm vụ
    def get_objective_year_by_request_type(self, type_id, objective_id):
        if not type_id or not objective_id:
            raise ValidationError('Thiếu dữ liệu ID chức năng nhiệm vụ hoặc mục tiêu!')
        object_request_type_id = self.env['kpi.objective.request.type'].search([('type_id', '=', type_id), ('kpi_objective_id', '=', objective_id)], limit=1)
        data = []
        if object_request_type_id:
            for rec in object_request_type_id.objective_year_ids:
                data.append({
                    "id": rec.id,
                    "year_objective_code": rec.year_objective_code or '',
                    "year_objective_name": rec.year_objective_name or '',
                    "applied_for_months": rec.applied_for_months,
                    "year": rec.year,
                })
        return {
            'records': data,
        }

    # tìm kiếm mục tiêu năm
    def get_objective_year_list(self, filter_conditions):
        domain = []
        type_id = filter_conditions.get('type_id', False)
        keyword = filter_conditions.get('keyword', False)
        objective_id = filter_conditions.get('objective_id', False)
        if type_id:
            domain.extend([('kpi_objective_request_type_id.type_id', '=', type_id)])
        if objective_id:
            domain.extend([('kpi_objective_request_type_id.kpi_objective_id', '=', objective_id)])
        if keyword:
            domain.extend(['|', ('year_objective_code', 'ilike', keyword.strip()), ('year_objective_name', 'ilike', keyword.strip())])
        records = self.env['kpi.objective.request.type.year'].search(domain)
        data = []
        for rec in records:
            data.append({
                "id": rec.id,
                "year_objective_code": rec.year_objective_code or '',
                "year_objective_name": rec.year_objective_name or '',
                "applied_for_months": rec.applied_for_months,
                "year": rec.year,
            })
        return {
            'records': data,
        }

    # danh sách mục tiêu tháng của mục tiêu năm
    def get_objective_month_by_objective_year(self, objective_year_id):
        if not objective_year_id:
            raise ValidationError('Thiếu dữ liệu ID mục tiêu năm!')
        objective_year = self.env['kpi.objective.request.type.year'].search([('id', '=', objective_year_id)])
        data = []
        if not objective_year:
            raise ValidationError('Không tồn tại mục tiêu năm với ID này!')
        else:
            for rec in objective_year.objective_month_ids:
                data.append(rec.get_detail())
        return {
            'objective_month_ids': data,
        }

    # danh sách CNNV
    def get_request_types_for_objective(self, filter_conditions, order='code asc'):
        domain = [('active', '=', True)]
        keyword = filter_conditions.get('keyword', False)
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])
        request_types = self.env['request.type'].search(domain, order=order)
        data = self.env['request.type'].build_request_type_tree_for_objective(request_types)
        return data

    def get_objective_data(self):
        return {
            'id': self.id or 0,
            'version': self.version or '',
            'old_version_id': {
                'id': self.old_version_id.id or 0,
                'version': self.old_version_id.version or '',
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

    def _generate_objective_code(self, department_id, year):
        department_code = ''
        department = self.env['hr.department'].search([('id', '=', department_id)])
        if department:
            if department.org_level == 3:
                department_code = department.code
            if department.org_level > 3:
                if department.parent_id and department.parent_id.code:
                    department_code = f"{department.code}-{department.parent_id.code}"
                else:
                    department_code = department.code
        exist_record = self.search_count([('department_id', '=', department_id), ('year', '=', year)])
        index = exist_record + 1
        return f"MT.{str(year)[-2:]}.{department_code}.{str(index).zfill(3)}"

    def create_objective(self, data):
        year = data.get('year', False)
        department_id = data.get('department_id', False)
        old_version_id = data.get('old_version_id', False)
        # Mục tiêu
        objective_vals = {
            'year': year,
            'department_id': department_id,
            'old_version_id': old_version_id,
            'version': self._generate_objective_code(department_id, year),
        }
        self._validate_objective_record(objective_vals)
        if not old_version_id:
            exist_record = self.search_count([('department_id', '=', department_id), ('year', '=', year), ('state', '=', 'active')])
            if exist_record > 0:
                raise ValidationError('Đã tồn tại mục tiêu có hiệu lực cho đơn vị!')
        # Mục tiêu theo CNNV
        objective_request_type_vals = []
        for objective_request_type in data.get('objective_request_type_ids', []):
            objective_year_vals = []
            # Mục tiêu năm theo CNNV
            for objective_year in objective_request_type.get('objective_year_ids', []):
                objective_month_vals = []
                # Mục tiêu tháng theo mục tiêu năm
                for objective_month in objective_year.get('objective_month_ids', []):
                    # Mục tiêu của mục tiêu tháng
                    detail_vals = []
                    for detail in objective_month.get('detail_ids', []):
                        detail_obj = {
                            'month_objective_code': detail.get('month_objective_code'),
                            'month_objective_name': detail.get('month_objective_name'),
                            'year': year,
                            'month': detail.get('month')
                        }
                        self._validate_objective_request_type_month_detail_record(detail_obj)
                        detail_vals.append((0, 0, detail_obj))
                    objective_month_obj = {
                        'month': objective_month.get('month', False),
                        'year': year,
                        'detail_ids': detail_vals,
                    }
                    self._validate_objective_request_type_month_record(objective_month_obj)
                    objective_month_vals.append((0, 0, objective_month_obj))
                objective_year_obj = {
                    'year_objective_code': objective_year.get('year_objective_code', False),
                    'year_objective_name': objective_year.get('year_objective_name', False),
                    'year': year,
                    'objective_month_ids': objective_month_vals,
                }
                self._validate_objective_request_type_year_record(objective_year_obj)
                objective_year_vals.append((0, 0, objective_year_obj))
            objective_request_type_obj = {
                'type_id': objective_request_type.get('type_id', False),
                'parent_type_id': objective_request_type.get('parent_type_id', False),
                'year': year,
                'objective_year_ids': objective_year_vals,
            }
            self._validate_objective_request_type_record(objective_request_type_obj)
            objective_request_type_vals.append((0, 0, objective_request_type_obj))
        objective_vals['objective_request_type_ids'] = objective_request_type_vals
        objective = self.create(objective_vals)
        return objective.id

    def apply_objective_year_for_month(self, objective_year_id, months):
        if not objective_year_id or not months:
            raise ValidationError('Dữ liệu không hợp lệ!')
        valid_months = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
        objective_year = self.env['kpi.objective.request.type.year'].search([('id', '=', objective_year_id)])
        if not objective_year:
            raise ValidationError('Không tìm thấy bản ghi mục tiêu năm!')
        if objective_year.kpi_objective_request_type_id.kpi_objective_id.state != 'draft':
            raise ValidationError('Không thể chỉnh sửa mục tiêu khác Đang soạn thảo!')
        objective_month_detail_vals = []
        for month in months:
            if month not in valid_months:
                raise ValidationError('Dữ liệu tháng không hợp lệ!')
            else:
                self._validate_record_by_time(objective_year.year, month)
                # tìm xem đã có mục tiêu tháng chưa, nếu chưa thì tạo mới
                objective_month = objective_year.objective_month_ids.filtered(lambda o: o.month == month)
                if not objective_month:
                    objective_month = self.env['kpi.objective.request.type.month'].create({
                        'kpi_objective_request_type_year_id': objective_year.id,
                        'month': month,
                    })
                current_objective_month_detail_count = len(objective_month.detail_ids)
                # tạo chi tiết cho mục tiêu tháng
                objective_month_detail_vals.append({
                    'month_objective_code': f"{objective_year.year_objective_code}.{month}.{current_objective_month_detail_count + 1}",
                    'month_objective_name': objective_year.year_objective_name,
                    'month': month,
                    'kpi_objective_request_type_month_id': objective_month.id,
                })
        if len(objective_month_detail_vals):
            self.env['kpi.objective.request.type.month.detail'].create(objective_month_detail_vals)
            objective_year.write({'applied_for_months': True})
        return {
            'record': objective_year.get_detail(),
        }

    # Tạo/ cập nhật Mục tiêu năm
    def create_update_objective_year(self, objective_year_id, data):
        if objective_year_id:
            objective_year = self.env['kpi.objective.request.type.year'].search([('id', '=', objective_year_id)])
            if not objective_year:
                raise ValidationError('Bản ghi không tồn tại!')
            if not objective_year.check_editable():
                raise ValidationError('Không thể chỉnh sửa bản ghi này!')
            data['year'] = objective_year.year
            self._validate_objective_request_type_year_record(data)
            objective_year.write(data)
        else:
            self._validate_objective_request_type_year_record(data, True)
            objective_request_type = self.env['kpi.objective.request.type'].search([('kpi_objective_id', '=', data['objective_id']), ('type_id', '=', data['type_id'])], limit=1)
            if not objective_request_type:
                objective_request_type = self.env['kpi.objective.request.type'].create({
                    'kpi_objective_id': data['objective_id'],
                    'type_id': data['type_id'],
                    'parent_type_id': data['parent_type_id'],
                })
            data.pop('type_id')
            data.pop('parent_type_id')
            data.pop('objective_id')
            data['kpi_objective_request_type_id'] = objective_request_type.id
            objective_year = self.env['kpi.objective.request.type.year'].create(data)
            objective_year.create_default_objective_month()
        return {
            'record': objective_year.get_detail(),
        }

    # Tạo/ cập nhật Mục tiêu tháng
    def create_update_objective_month_detail(self, detail_id, data):
        if detail_id:
            if not isinstance(data, dict):
                raise ValidationError('Dữ liệu ko hợp lệ!')
            objective_month_detail = self.env['kpi.objective.request.type.month.detail'].search([('id', '=', detail_id)])
            if not objective_month_detail:
                raise ValidationError('Bản ghi không tồn tại!')
            if not objective_month_detail.check_editable():
                raise ValidationError('Không thể chỉnh sửa bản ghi này!')
            self._validate_objective_request_type_month_detail_record(data)
            objective_month_detail.write(data)
            return objective_month_detail.id
        else:
            if isinstance(data, dict):
                data = [data]
            for vals in data:
                self._validate_objective_request_type_month_detail_record(vals, True)
            objective_month_detail = self.env['kpi.objective.request.type.month.detail'].create(data)
            return objective_month_detail.ids

    # Xóa Mục tiêu
    def delete_objective(self, ids, model_env):
        if model_env not in ['kpi.objective', 'kpi.objective.request.type.year', 'kpi.objective.request.type.month.detail']:
            raise ValidationError('Dữ liệu model không hợp lệ!')
        records = self.env[model_env].search([('id', 'in', ids)])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại bản ghi có id ' + str([item for item in ids if item not in records.ids]) + '!')
        for record in records:
            if not record.check_can_delete():
                raise ValidationError('Không thể xóa bản ghi!')
            else:
                record.unlink()
        return ids

    def _validate_objective_record(self, obj: dict) -> None:
        if not obj['year'] or obj['year'] < fields.Date.today().year:
            raise ValidationError('Dữ liệu năm không hợp lệ!')
        if not obj['department_id']:
            raise ValidationError('Vui lòng nhập Đơn vị!')

    def _validate_objective_request_type_record(self, obj: dict) -> None:
        if not obj['type_id']:
            raise ValidationError('Thiếu dữ liệu Chức năng nhiệm vụ!')
        if not obj['parent_type_id']:
            raise ValidationError('Thiếu dữ liệu Chức năng nhiệm vụ cha!')

    def _validate_objective_request_type_year_record(self, obj: dict, quick_create=False) -> None:
        if not obj['year_objective_code']:
            raise ValidationError('Thiếu dữ liệu mã mục tiêu năm!')
        if not obj['year_objective_name']:
            raise ValidationError('Thiếu dữ liệu tên mục tiêu năm!')
        if quick_create:
            if not obj['objective_id']:
                raise ValidationError('Thiếu dữ liệu ID mục tiêu!')
            else:
                kpi_objective_id = self.env['kpi.objective'].search([('id', '=', obj['objective_id'])])
                if not kpi_objective_id:
                    raise ValidationError('Không tìm thấy bản ghi mục tiêu!')
                else:
                    if kpi_objective_id.state != 'draft':
                        raise ValidationError('Không thể thêm mục tiêu năm cho mục tiêu khác Đang soạn thảo!')

            # thêm ID CNNV để check xem tồn tại bản ghi mục tiêu theo CNNV chưa
            if not obj['type_id']:
                raise ValidationError('Thiếu dữ liệu ID CNNV!')
            if not obj['parent_type_id']:
                raise ValidationError('Thiếu dữ liệu ID CNNV cha!')

    def _validate_objective_request_type_month_record(self, obj: dict) -> None:
        if not obj['month'] or obj['month'] not in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']:
            raise ValidationError('Dữ liệu tháng không hợp lệ!')
        if not obj['year'] or not isinstance(obj['year'], int):
            raise ValidationError('Dữ liệu năm không hợp lệ!')
        self._validate_record_by_time(obj['year'], obj['month'])

    def _validate_objective_request_type_month_detail_record(self, obj: dict, quick_create=False) -> None:
        if not obj['month'] or obj['month'] not in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']:
            raise ValidationError('Dữ liệu tháng không hợp lệ!')
        if not obj['year'] or not isinstance(obj['year'], int):
            raise ValidationError('Dữ liệu năm không hợp lệ!')
        if not obj['month_objective_code']:
            raise ValidationError('Thiếu dữ liệu mã mục tiêu tháng!')
        if not obj['month_objective_name']:
            raise ValidationError('Thiếu dữ liệu tên mục tiêu tháng!')
        if quick_create:
            if obj['kpi_objective_request_type_month_id']:
                objective_month = self.env['kpi.objective.request.type.month'].search([('id', '=', obj['kpi_objective_request_type_month_id'])])
                if not objective_month:
                    raise ValidationError('Không tìm thấy bản ghi mục tiêu tháng!')
                else:
                    if objective_month.kpi_objective_request_type_year_id.kpi_objective_request_type_id.kpi_objective_id.state != 'draft':
                        raise ValidationError('Không thể thêm mục tiêu tháng cho mục tiêu khác Đang soạn thảo!')
            else:
                raise ValidationError('Thiếu dữ liệu mục tiêu tháng!')
        self._validate_record_by_time(obj['year'], obj['month'])

    def _validate_record_by_time(self, year, month):
        current_month = fields.Date.today().month
        current_year = fields.Date.today().year
        if year < current_year or (year == current_year and int(month) < current_month):
            raise ValidationError('Không thể thao tác với dữ liệu quá khứ!')

    def check_can_delete(self):
        return self.state == 'draft'
