# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError


class MasterDataKpiCategory(models.Model):
    _name = 'master.data.kpi.category'
    _rec_name = 'name'
    _description = 'KPI Category'
    _inherit = ['mail.thread']

    code = fields.Char('Code', tracking=True)
    name = fields.Char('Name', tracking=True)
    active = fields.Boolean(default=True, index=True, tracking=True)
    kpi_ids = fields.One2many('master.data.kpi', 'kpi_category_id')

    @api.constrains('code')
    def _check_unique_code(self):
        for rec in self:
            exist_records_count = self.env['master.data.kpi.category'].search_count([('code', '=', rec.code), ('id', '!=', rec.id)])
            if exist_records_count > 0:
                raise ValidationError('Mã nhóm KPI đã tồn tại')

    def _get_published_model_action(self):
        published_model_action = super(MasterDataKpiCategory, self)._get_published_model_action()
        published_model_action.extend([
            'get_kpi_category_list_data',
            'create_kpi_category',
            'update_kpi_category',
            'delete_kpi_category',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(MasterDataKpiCategory, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kpi_category_list_data': ['kpi_management.res_permissions_kpi_user',
                                           'kpi_management.res_permissions_kpi_setting'],
            'create_kpi_category': ['kpi_management.res_permissions_kpi_setting'],
            'update_kpi_category': ['kpi_management.res_permissions_kpi_setting'],
            'delete_kpi_category': ['kpi_management.res_permissions_kpi_setting'],

        })
        return published_action_permissions

    def get_kpi_category_list_data(self, keyword=None, limit=20, page=1, sort='name asc'):
        domain = []
        if keyword is not None:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('code', 'ilike', keyword.strip())])
        offset = limit * (page - 1)
        category_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for category in category_list:
            data.append({
                'id': category.id,
                'name': category.name,
                'code': category.code,
                'active': category.active,
            })
        return {
            'records': data,
            'total_record': total_record,
        }

    def create_kpi_category(self, data):
        name = data.get('name', False)
        code = data.get('code', False)
        vals = {'name': name, 'code': code}
        if not name:
            raise ValidationError('Vui lòng nhập tên nhóm KPI!')
        if not code:
            raise ValidationError('Vui lòng nhập mã nhóm KPI!')
        category = self.create(vals)
        return category.id

    def update_kpi_category(self, id, data):
        record = self.search([('id', '=', id), ('active', 'in', [True, False])])
        if not record:
            raise ValidationError('Không tồn tại nhóm KPI có id ' + str(id) + '!')
        name = data.get('name', record.name)
        code = data.get('code', record.code)
        active = data.get('active', record.active)
        if not name:
            raise ValidationError('Vui lòng nhập tên nhóm KPI!')
        if not code:
            raise ValidationError('Vui lòng nhập mã nhóm KPI!')
        vals = {'name': name, 'code': code, 'active': active}
        if record.active and not active and len(record.kpi_ids) > 0:
            raise ValidationError('Không thể inactive nhóm KPI do vẫn đang được sử dụng ở KPI!')
        record.write(vals)
        return id

    def delete_kpi_category(self, ids):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại các nhóm KPI có id ' + str([item for item in ids if item not in records.ids]) + '!')
        for record in records:
            if len(record.kpi_ids) > 0:
                raise ValidationError('Không thể xóa nhóm KPI do vẫn đang được sử dụng ở KPI!')
            else:
                record.unlink()
        return ids
