# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError


class KPIMasterDataKpiCriteria(models.Model):
    _name = 'kpi.masterdata.kpi.criteria'
    _rec_name = 'kpi_criteria_name'
    _description = 'KPI Criteria'
    _inherit = ['mail.thread', 'kpi.masterdata.base']

    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'KPI', tracking=True)
    kpi_category_id = fields.Many2one('kpi.masterdata.category', 'KPI Category', related='kpi_id.kpi_category_id')
    kpi_criteria_code = fields.Char('KPI Code', tracking=True, required=True)
    kpi_criteria_name = fields.Char('KPI Name', tracking=True, required=True)
    kpi_unit_id = fields.Many2one('kpi.masterdata.uom', 'KPI Unit', related='kpi_id.kpi_unit_id')

    @api.constrains('kpi_criteria_code')
    def _check_unique_kpi_criteria_code(self):
        for rec in self:
            exist_records_count = self.search_count([('kpi_criteria_code', '=', rec.kpi_criteria_code), ('id', '!=', rec.id), ('active', 'in', [True, False])])
            if exist_records_count > 0:
                raise ValidationError('Mã mục tiêu KPI đã tồn tại')

    def _get_published_model_action(self):
        published_model_action = super(KPIMasterDataKpiCriteria, self)._get_published_model_action()
        published_model_action.extend([
            'get_kpi_criteria_list_data',
            'create_kpi_criteria',
            'update_kpi_criteria',
            'delete_kpi_criteria',
            'batch_update_status',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIMasterDataKpiCriteria, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kpi_criteria_list_data': ['kpi_management.res_permissions_kpi_masterdata_user',
                                            'kpi_management.res_permissions_kpi_masterdata_setting'],
            'create_kpi_criteria': ['kpi_management.res_permissions_kpi_masterdata_setting'],
            'update_kpi_criteria': ['kpi_management.res_permissions_kpi_masterdata_setting'],
            'batch_update_status': ['kpi_management.res_permissions_kpi_masterdata_setting'],
            'delete_kpi_criteria': ['kpi_management.res_permissions_kpi_masterdata_setting'],

        })
        return published_action_permissions

    def get_kpi_criteria_list_data(self, filter_conditions, limit=20, page=1, sort='kpi_criteria_name asc'):
        domain = self._prepare_base_domain(filter_conditions)
        keyword = filter_conditions.get('keyword', False)
        kpi_category_id = filter_conditions.get('kpi_category_id', False)
        kpi_unit_id = filter_conditions.get('kpi_unit_id', False)
        kpi_id = filter_conditions.get('kpi_id', False)
        if keyword:
            domain.extend(['|', ('kpi_criteria_code', 'ilike', keyword.strip()), ('kpi_criteria_name', 'ilike', keyword.strip())])
        if kpi_category_id:
            domain.extend([('kpi_category_id', '=', kpi_category_id)])
        if kpi_unit_id:
            domain.extend([('kpi_unit_id', '=', kpi_unit_id)])
        if kpi_id:
            domain.extend([('kpi_id', '=', kpi_id)])
        offset = limit * (page - 1)
        kpi_criteria_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for kpi_criteria in kpi_criteria_list:
            data.append({
                'id': kpi_criteria.id or 0,
                'kpi': {
                    'id': kpi_criteria.kpi_id.id or 0,
                    'kpi_name': kpi_criteria.kpi_id.kpi_name or '',
                    'kpi_code': kpi_criteria.kpi_id.kpi_code or '',
                    'valid_from': kpi_criteria.kpi_id.valid_from or '',
                    'valid_to': kpi_criteria.kpi_id.valid_to or '',
                    'active': kpi_criteria.kpi_id.active,
                },
                'kpi_category': {
                    'id': kpi_criteria.kpi_category_id.id or 0,
                    'name': kpi_criteria.kpi_category_id.name or '',
                    'code': kpi_criteria.kpi_category_id.code or '',
                    'valid_from': kpi_criteria.kpi_category_id.valid_from or '',
                    'valid_to': kpi_criteria.kpi_category_id.valid_to or '',
                    'active': kpi_criteria.kpi_category_id.active,
                },
                'kpi_unit': {
                    'id': kpi_criteria.kpi_unit_id.id or 0,
                    'name': kpi_criteria.kpi_unit_id.name or '',
                    'valid_from': kpi_criteria.kpi_unit_id.valid_from or '',
                    'valid_to': kpi_criteria.kpi_unit_id.valid_to or '',
                    'active': kpi_criteria.kpi_unit_id.active,
                },
                'kpi_criteria_code': kpi_criteria.kpi_criteria_code or '',
                'kpi_criteria_name': kpi_criteria.kpi_criteria_name or '',
                'valid_from': kpi_criteria.valid_from,
                'valid_to': kpi_criteria.valid_to,
                'active': kpi_criteria.active,
            })
        return {
            'records': data,
            'total_record': total_record,
        }

    def create_kpi_criteria(self, data):
        kpi_criteria_code = data.get('kpi_criteria_code', False)
        kpi_criteria_name = data.get('kpi_criteria_name', False)
        kpi_id = data.get('kpi_id', False)
        valid_from = data.get('valid_from', False)
        valid_to = data.get('valid_to', False)
        vals = {
            'kpi_id': kpi_id,
            'kpi_criteria_code': kpi_criteria_code,
            'kpi_criteria_name': kpi_criteria_name,
            'valid_from': valid_from,
            'valid_to': valid_to,
        }
        self._validate_kpi_record(vals)
        kpi = self.create(vals)
        return kpi.id

    def _validate_kpi_record(self, obj: dict) -> None:
        if not obj['kpi_criteria_name']:
            raise ValidationError('Vui lòng nhập tên mục tiêu KPI!')
        if not obj['kpi_id']:
            raise ValidationError('Vui lòng chọn KPI!')
        if not obj['kpi_criteria_code']:
            raise ValidationError('Vui lòng nhập mã mục tiêu KPI!')
        if not obj['valid_from'] or not obj['valid_to']:
            raise ValidationError('Vui lòng nhập thời gian hiệu lực của mục tiêu KPI!')

    def update_kpi_criteria(self, id, data):
        record = self.search([('id', '=', id), ('active', 'in', [True, False])])
        if not record:
            raise ValidationError('Không tồn tại mục tiêu KPI có id ' + str(id) + '!')
        kpi_criteria_code = data.get('kpi_criteria_code', record.kpi_criteria_code)
        kpi_criteria_name = data.get('kpi_criteria_name', record.kpi_criteria_name)
        active = data.get('active', record.active)
        kpi_id = data.get('kpi_id', record.kpi_id.id)
        valid_from = data.get('valid_from', record.valid_from)
        valid_to = data.get('valid_to', record.valid_to)
        vals = {
            'kpi_id': kpi_id,
            'kpi_criteria_code': kpi_criteria_code,
            'kpi_criteria_name': kpi_criteria_name,
            'active': active,
            'valid_from': valid_from,
            'valid_to': valid_to,
        }
        self._validate_kpi_record(vals)
        record.write(vals)
        return id

    def delete_kpi_criteria(self, ids):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')
        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại mục tiêu KPI có id ' + str([item for item in ids if item not in records.ids]) + '!')
        for record in records:
            record.unlink()
        return ids
