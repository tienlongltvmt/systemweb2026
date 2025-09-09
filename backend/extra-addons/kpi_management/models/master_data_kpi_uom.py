# -*- coding:utf-8 -*-

from odoo import fields, models
from odoo.exceptions import ValidationError


class MasterDataKpiUom(models.Model):
    _name = 'master.data.kpi.uom'
    _rec_name = 'name'
    _description = 'KPI Unit of Measurement'
    _inherit = ['mail.thread']

    name = fields.Char('Name', tracking=True)
    valid_from = fields.Date('Valid From', tracking=True)
    valid_to = fields.Date('Valid To', tracking=True)
    active = fields.Boolean(default=True, index=True, tracking=True)
    kpi_ids = fields.One2many('master.data.kpi', 'kpi_unit_id')

    def _get_published_model_action(self):
        published_model_action = super(MasterDataKpiUom, self)._get_published_model_action()
        published_model_action.extend([
            'get_kpi_uom_list_data',
            'create_kpi_uom',
            'update_kpi_uom',
            'delete_kpi_uom',
            'batch_inactive',
            'batch_active',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(MasterDataKpiUom, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kpi_uom_list_data': ['kpi_management.res_permissions_kpi_user',
                                      'kpi_management.res_permissions_kpi_setting'],
            'create_kpi_uom': ['kpi_management.res_permissions_kpi_setting'],
            'update_kpi_uom': ['kpi_management.res_permissions_kpi_setting'],
            'batch_inactive': ['kpi_management.res_permissions_kpi_setting'],
            'batch_active': ['kpi_management.res_permissions_kpi_setting'],
            'delete_kpi_uom': ['kpi_management.res_permissions_kpi_setting'],

        })
        return published_action_permissions

    def get_kpi_uom_list_data(self, filter_conditions, limit=20, page=1, sort='name asc'):
        keyword = filter_conditions.get('keyword', False)
        valid_from = filter_conditions.get('valid_from', False)
        valid_to = filter_conditions.get('valid_to', False)
        active = filter_conditions.get('active', None)
        if active is not None:
            domain = [('active', '=', active)]
        else:
            domain = [('active', 'in', [True, False])]
        if keyword:
            domain.extend([('name', 'ilike', keyword.strip())])
        if valid_from:
            domain.append(('valid_from', '>=', valid_from))
        if valid_to:
            domain.append(('valid_to', '<=', valid_to))
        offset = limit * (page - 1)
        uom_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for uom in uom_list:
            data.append({
                'id': uom.id,
                'name': uom.name,
                'valid_from': uom.valid_from,
                'valid_to': uom.valid_to,
                'active': uom.active,
            })
        return {
            'records': data,
            'total_record': total_record,
        }

    def _validate_record(self, obj: dict) -> None:
        if not obj['name']:
            raise ValidationError('Vui lòng nhập tên Đơn vị tính KPI!')
        if not obj['valid_from'] or not obj['valid_to']:
            raise ValidationError('Vui lòng nhập thời gian hiệu lực của Đơn vị tính KPI!')

    def create_kpi_uom(self, data):
        name = data.get('name', False)
        valid_from = data.get('valid_from', False)
        valid_to = data.get('valid_to', False)
        vals = {'name': name, 'valid_from': valid_from, 'valid_to': valid_to}
        self._validate_record(vals)
        uom = self.create(vals)
        return uom.id

    def update_kpi_uom(self, id, data):
        record = self.search([('id', '=', id), ('active', 'in', [True, False])])
        if not record:
            raise ValidationError('Không tồn tại Đơn vị tính KPI có id ' + str(id) + '!')
        name = data.get('name', record.name)
        valid_from = data.get('valid_from', record.valid_from)
        valid_to = data.get('valid_to', record.valid_to)
        active = data.get('active', record.active)
        vals = {'name': name, 'valid_from': valid_from, 'valid_to': valid_to, 'active': active}
        self._validate_record(vals)
        record.write(vals)
        return id

    def delete_kpi_uom(self, ids):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại các Đơn vị tính KPI có id ' + str([item for item in ids if item not in records.ids]) + '!')
        for record in records:
            if len(record.kpi_ids) > 0:
                raise ValidationError('Không thể xóa Đơn vị tính KPI do vẫn đang được sử dụng ở KPI!')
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
