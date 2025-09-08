# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError


class MasterDataKpi(models.Model):
    _name = 'master.data.kpi'
    _rec_name = 'kpi_name'
    _description = 'KPI'
    _inherit = ['mail.thread']

    kpi_category_id = fields.Many2one('master.data.kpi.category', 'KPI Category', tracking=True)
    kpi_code = fields.Char('KPI Code', tracking=True)
    kpi_name = fields.Char('KPI Name', tracking=True)
    kpi_unit_id = fields.Many2one('master.data.kpi.uom', 'KPI Unit', tracking=True)
    kpi_valid_from = fields.Date('KPI Valid From', tracking=True)
    kpi_valid_to = fields.Date('KPI Valid To', tracking=True)
    active = fields.Boolean(default=True, index=True, tracking=True)
    kpi_objective_ids = fields.One2many('master.data.kpi.objective', 'kpi_id')

    @api.constrains('kpi_code')
    def _check_unique_kpi_code(self):
        for rec in self:
            exist_records_count = self.env['master.data.kpi'].search_count([('kpi_code', '=', rec.kpi_code), ('id', '!=', rec.id), ('active', 'in', [True, False])])
            if exist_records_count > 0:
                raise ValidationError('Mã KPI đã tồn tại')

    def _get_published_model_action(self):
        published_model_action = super(MasterDataKpi, self)._get_published_model_action()
        published_model_action.extend([
            'get_kpi_list_data',
            'create_kpi',
            'update_kpi',
            'delete_kpi',
            'batch_inactive',
            'batch_active',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(MasterDataKpi, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kpi_list_data': ['kpi_management.res_permissions_kpi_user',
                                  'kpi_management.res_permissions_kpi_setting'],
            'create_kpi': ['kpi_management.res_permissions_kpi_setting'],
            'update_kpi': ['kpi_management.res_permissions_kpi_setting'],
            'batch_inactive': ['kpi_management.res_permissions_kpi_setting'],
            'batch_active': ['kpi_management.res_permissions_kpi_setting'],
            'delete_kpi': ['kpi_management.res_permissions_kpi_setting'],

        })
        return published_action_permissions

    def get_kpi_list_data(self, filter_conditions, limit=20, page=1, sort='kpi_name asc'):
        keyword = filter_conditions.get('keyword', False)
        kpi_category_id = filter_conditions.get('kpi_category_id', False)
        kpi_unit_id = filter_conditions.get('kpi_unit_id', False)
        kpi_valid_from = filter_conditions.get('kpi_valid_from', False)
        kpi_valid_to = filter_conditions.get('kpi_valid_to', False)
        active = filter_conditions.get('active', None)
        if active is not None:
            domain = [('active', '=', active)]
        else:
            domain = [('active', 'in', [True, False])]
        if keyword:
            domain.extend(['|', ('kpi_code', 'ilike', keyword.strip()), ('kpi_name', 'ilike', keyword.strip())])
        if kpi_category_id:
            domain.extend([('kpi_category_id', '=', kpi_category_id)])
        if kpi_unit_id:
            domain.extend([('kpi_unit_id', '=', kpi_unit_id)])
        if kpi_valid_from:
            domain.extend([('kpi_valid_from', '>=', kpi_valid_from)])
        if kpi_valid_to:
            domain.extend([('kpi_valid_to', '<=', kpi_valid_to)])
        offset = limit * (page - 1)
        kpi_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for kpi in kpi_list:
            data.append({
                'id': kpi.id,
                'kpi_code': kpi.kpi_code,
                'kpi_name': kpi.kpi_name,
                'kpi_category_id': kpi.kpi_category_id.id or 0,
                'kpi_category_name': kpi.kpi_category_id.name or '',
                'kpi_unit_id': kpi.kpi_unit_id.id or 0,
                'kpi_unit_name': kpi.kpi_unit_id.name or '',
                'kpi_valid_from': kpi.kpi_valid_from,
                'kpi_valid_to': kpi.kpi_valid_to,
                'active': kpi.active,
            })
        return {
            'records': data,
            'total_record': total_record,
        }

    def create_kpi(self, data):
        kpi_name = data.get('kpi_name', False)
        kpi_code = data.get('kpi_code', False)
        kpi_category_id = data.get('kpi_category_id', False)
        kpi_unit_id = data.get('kpi_unit_id', False)
        kpi_valid_from = data.get('kpi_valid_from', False)
        kpi_valid_to = data.get('kpi_valid_to', False)
        vals = {
            'kpi_name': kpi_name,
            'kpi_code': kpi_code,
            'kpi_category_id': kpi_category_id,
            'kpi_unit_id': kpi_unit_id,
            'kpi_valid_from': kpi_valid_from,
            'kpi_valid_to': kpi_valid_to,
        }
        self._validate_kpi_record(vals)
        kpi = self.create(vals)
        return kpi.id

    def _validate_kpi_record(self, obj: dict) -> None:
        if not obj['kpi_name']:
            raise ValidationError('Vui lòng nhập tên KPI!')
        if not obj['kpi_category_id']:
            raise ValidationError('Vui lòng chọn nhóm KPI!')
        if not obj['kpi_unit_id']:
            raise ValidationError('Vui lòng chọn đơn vị tính KPI!')
        if not obj['kpi_code']:
            raise ValidationError('Vui lòng nhập mã KPI!')

    def update_kpi(self, id, data):
        record = self.search([('id', '=', id), ('active', 'in', [True, False])])
        if not record:
            raise ValidationError('Không tồn tại KPI có id ' + str(id) + '!')
        kpi_name = data.get('kpi_name', record.kpi_name)
        kpi_code = data.get('kpi_code', record.kpi_code)
        kpi_category_id = data.get('kpi_category_id', record.kpi_category_id.id)
        kpi_unit_id = data.get('kpi_unit_id', record.kpi_unit_id.id)
        kpi_valid_from = data.get('kpi_valid_from', record.kpi_valid_from)
        kpi_valid_to = data.get('kpi_valid_to', record.kpi_valid_to)
        active = data.get('active', record.active)
        vals = {
            'kpi_name': kpi_name,
            'kpi_code': kpi_code,
            'kpi_category_id': kpi_category_id,
            'kpi_unit_id': kpi_unit_id,
            'kpi_valid_from': kpi_valid_from,
            'kpi_valid_to': kpi_valid_to,
            'active': active,
        }
        self._validate_kpi_record(vals)
        if record.active and not active and len(record.kpi_objective_ids) > 0:
            raise ValidationError('Không thể inactive KPI do vẫn đang được sử dụng ở mục tiêu KPI!')
        record.write(vals)
        return id

    def delete_kpi(self, ids):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại KPI có id ' + str([item for item in ids if item not in records.ids]) + '!')
        for record in records:
            if len(record.kpi_objective_ids) > 0:
                raise ValidationError('Không thể xóa KPI do vẫn đang được sử dụng ở mục tiêu KPI!')
            else:
                record.unlink()
        return ids

    def batch_inactive(self, ids, valid_to):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại KPI có id ' + str([item for item in ids if item not in records.ids]) + '!')

        if not valid_to:
            raise ValidationError('Vui lòng điền ngày hết hiệu lực!')

        records.write({'active': False, 'kpi_valid_to': valid_to})
        return ids

    def batch_active(self, ids, valid_to):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại KPI có id ' + str([item for item in ids if item not in records.ids]) + '!')

        if not valid_to:
            raise ValidationError('Vui lòng điền ngày hết hiệu lực!')

        records.write({'active': True, 'kpi_valid_to': valid_to})
        return ids

    @api.model
    def _scheduler_inactive_by_to_active(self):
        # inactive Inactive KPI, KPI Objective, KPI Uom, KPI Category khi hết hiệu lực
        kpi_ids = self.env['master.data.kpi'].search([
            ('active', '=', True),
            ('kpi_valid_to', '<', fields.Date.today()),
        ])
        kpi_category_ids = self.env['master.data.kpi.category'].search([
            ('active', '=', True),
            ('valid_to', '<', fields.Date.today()),
        ])
        kpi_uom_ids = self.env['master.data.kpi.uom'].search([
            ('active', '=', True),
            ('valid_to', '<', fields.Date.today()),
        ])
        kpi_objective_ids = self.env['master.data.kpi.objective'].search([
            ('active', '=', True),
            ('valid_to', '<', fields.Date.today()),
        ])
        kpi_ids.write({'active': False})
        kpi_category_ids.write({'active': False})
        kpi_uom_ids.write({'active': False})
        kpi_objective_ids.write({'active': False})
