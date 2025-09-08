# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError


class MasterDataKpiObjective(models.Model):
    _name = 'master.data.kpi.objective'
    _rec_name = 'kpi_objective_name'
    _description = 'KPI Objective'
    _inherit = ['mail.thread']

    kpi_id = fields.Many2one('master.data.kpi', 'KPI', tracking=True)
    kpi_category_id = fields.Many2one('master.data.kpi.category', 'KPI Category', related='kpi_id.kpi_category_id')
    kpi_objective_code = fields.Char('KPI Code', tracking=True)
    kpi_objective_name = fields.Char('KPI Name', tracking=True)
    kpi_unit_id = fields.Many2one('master.data.kpi.uom', 'KPI Unit', related='kpi_id.kpi_unit_id')
    active = fields.Boolean(default=True, index=True, tracking=True)
    valid_from = fields.Date('Valid From', tracking=True)
    valid_to = fields.Date('Valid To', tracking=True)

    @api.constrains('kpi_objective_code')
    def _check_unique_kpi_objective_code(self):
        for rec in self:
            exist_records_count = self.env['master.data.kpi.objective'].search_count([('kpi_objective_code', '=', rec.kpi_objective_code), ('id', '!=', rec.id), ('active', 'in', [True, False])])
            if exist_records_count > 0:
                raise ValidationError('Mã mục tiêu KPI đã tồn tại')

    def _get_published_model_action(self):
        published_model_action = super(MasterDataKpiObjective, self)._get_published_model_action()
        published_model_action.extend([
            'get_kpi_objective_list_data',
            'create_kpi_objective',
            'update_kpi_objective',
            'delete_kpi_objective',
            'batch_inactive',
            'batch_active',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(MasterDataKpiObjective, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kpi_objective_list_data': ['kpi_management.res_permissions_kpi_user',
                                            'kpi_management.res_permissions_kpi_setting'],
            'create_kpi_objective': ['kpi_management.res_permissions_kpi_setting'],
            'update_kpi_objective': ['kpi_management.res_permissions_kpi_setting'],
            'batch_inactive': ['kpi_management.res_permissions_kpi_setting'],
            'batch_active': ['kpi_management.res_permissions_kpi_setting'],
            'delete_kpi_objective': ['kpi_management.res_permissions_kpi_setting'],

        })
        return published_action_permissions

    def get_kpi_objective_list_data(self, filter_conditions, limit=20, page=1, sort='kpi_objective_name asc'):
        active = filter_conditions.get('active', None)
        if active is not None:
            domain = [('active', '=', active)]
        else:
            domain = [('active', 'in', [True, False])]
        valid_from = filter_conditions.get('valid_from', False)
        valid_to = filter_conditions.get('valid_to', False)
        keyword = filter_conditions.get('keyword', False)
        kpi_category_id = filter_conditions.get('kpi_category_id', False)
        kpi_unit_id = filter_conditions.get('kpi_unit_id', False)
        kpi_id = filter_conditions.get('kpi_id', False)
        if keyword:
            domain.extend(['|', ('kpi_objective_code', 'ilike', keyword.strip()), ('kpi_objective_name', 'ilike', keyword.strip())])
        if kpi_category_id:
            domain.extend([('kpi_category_id', '=', kpi_category_id)])
        if kpi_unit_id:
            domain.extend([('kpi_unit_id', '=', kpi_unit_id)])
        if kpi_id:
            domain.extend([('kpi_id', '=', kpi_id)])
        if valid_from:
            domain.append(('valid_from', '>=', valid_from))
        if valid_to:
            domain.append(('valid_to', '<=', valid_to))
        offset = limit * (page - 1)
        kpi_objective_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for kpi_objective in kpi_objective_list:
            data.append({
                'id': kpi_objective.id,
                'kpi_id': kpi_objective.kpi_id.id or 0,
                'kpi_code': kpi_objective.kpi_id.kpi_code or '',
                'kpi_name': kpi_objective.kpi_id.kpi_name or '',
                'kpi_category_id': kpi_objective.kpi_category_id.id or 0,
                'kpi_category_name': kpi_objective.kpi_category_id.name or '',
                'kpi_unit_id': kpi_objective.kpi_unit_id.id or 0,
                'kpi_unit_name': kpi_objective.kpi_unit_id.name or '',
                'kpi_objective_code': kpi_objective.kpi_objective_code or '',
                'kpi_objective_name': kpi_objective.kpi_objective_name or '',
                'valid_from': kpi_objective.valid_from,
                'valid_to': kpi_objective.valid_to,
                'active': kpi_objective.active,
            })
        return {
            'records': data,
            'total_record': total_record,
        }

    def create_kpi_objective(self, data):
        kpi_objective_code = data.get('kpi_objective_code', False)
        kpi_objective_name = data.get('kpi_objective_name', False)
        kpi_id = data.get('kpi_id', False)
        valid_from = data.get('valid_from', False)
        valid_to = data.get('valid_to', False)
        vals = {
            'kpi_id': kpi_id,
            'kpi_objective_code': kpi_objective_code,
            'kpi_objective_name': kpi_objective_name,
            'valid_from': valid_from,
            'valid_to': valid_to,
        }
        self._validate_kpi_record(vals)
        kpi = self.create(vals)
        return kpi.id

    def _validate_kpi_record(self, obj: dict) -> None:
        if not obj['kpi_objective_name']:
            raise ValidationError('Vui lòng nhập tên mục tiêu KPI!')
        if not obj['kpi_id']:
            raise ValidationError('Vui lòng chọn KPI!')
        if not obj['kpi_objective_code']:
            raise ValidationError('Vui lòng nhập mã mục tiêu KPI!')
        if not obj['valid_from'] or not obj['valid_to']:
            raise ValidationError('Vui lòng nhập thời gian hiệu lực của mục tiêu KPI!')

    def update_kpi_objective(self, id, data):
        record = self.search([('id', '=', id), ('active', 'in', [True, False])])
        if not record:
            raise ValidationError('Không tồn tại mục tiêu KPI có id ' + str(id) + '!')
        kpi_objective_code = data.get('kpi_objective_code', record.kpi_objective_code)
        kpi_objective_name = data.get('kpi_objective_name', record.kpi_objective_name)
        active = data.get('active', record.active)
        kpi_id = data.get('kpi_id', record.kpi_id.id)
        valid_from = data.get('valid_from', record.valid_from)
        valid_to = data.get('valid_to', record.valid_to)
        vals = {
            'kpi_id': kpi_id,
            'kpi_objective_code': kpi_objective_code,
            'kpi_objective_name': kpi_objective_name,
            'active': active,
            'valid_from': valid_from,
            'valid_to': valid_to,
        }
        self._validate_kpi_record(vals)
        record.write(vals)
        return id

    def delete_kpi_objective(self, ids):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')
        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại mục tiêu KPI có id ' + str([item for item in ids if item not in records.ids]) + '!')
        for record in records:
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

        records.write({'active': False, 'valid_to': valid_to})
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

        records.write({'active': True, 'valid_to': valid_to})
        return ids
