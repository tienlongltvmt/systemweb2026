# -*- coding:utf-8 -*-

from odoo import fields, models
from odoo.exceptions import ValidationError


class MasterDataKpiUom(models.Model):
    _name = 'master.data.kpi.uom'
    _rec_name = 'name'
    _description = 'KPI Unit of Measurement'
    _inherit = ['mail.thread']

    name = fields.Char('Name', tracking=True)
    kpi_ids = fields.One2many('master.data.kpi', 'kpi_unit_id')

    def _get_published_model_action(self):
        published_model_action = super(MasterDataKpiUom, self)._get_published_model_action()
        published_model_action.extend([
            'get_kpi_uom_list_data',
            'create_kpi_uom',
            'update_kpi_uom',
            'delete_kpi_uom',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(MasterDataKpiUom, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kpi_uom_list_data': ['kpi_management.res_permissions_kpi_user',
                                      'kpi_management.res_permissions_kpi_setting'],
            'create_kpi_uom': ['kpi_management.res_permissions_kpi_setting'],
            'update_kpi_uom': ['kpi_management.res_permissions_kpi_setting'],
            'delete_kpi_uom': ['kpi_management.res_permissions_kpi_setting'],

        })
        return published_action_permissions

    def get_kpi_uom_list_data(self, keyword=None, limit=20, page=1, sort='name asc'):
        domain = []
        if keyword is not None:
            domain.extend([('name', 'ilike', keyword.strip())])
        offset = limit * (page - 1)
        uom_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for uom in uom_list:
            data.append({
                'id': uom.id,
                'name': uom.name
            })
        return {
            'records': data,
            'total_record': total_record,
        }

    def create_kpi_uom(self, data):
        name = data.get('name', False)
        vals = {'name': name}
        if not name:
            raise ValidationError('Vui lòng nhập tên Đơn vị tính KPI!')
        uom = self.create(vals)
        return uom.id

    def update_kpi_uom(self, id, data):
        record = self.search([('id', '=', id)])
        if not record:
            raise ValidationError('Không tồn tại Đơn vị tính KPI có id ' + str(id) + '!')
        name = data.get('name', record.name)
        if not name:
            raise ValidationError('Vui lòng nhập tên Đơn vị tính KPI!')
        vals = {'name': name}
        record.write(vals)
        return id

    def delete_kpi_uom(self, ids):
        records = self.search([('id', 'in', ids)])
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
