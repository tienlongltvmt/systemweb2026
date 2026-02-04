# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError


class KPIMasterDataKpi(models.Model):
    _name = 'kpi.masterdata.kpi'
    _rec_name = 'kpi_name'
    _description = 'KPI'
    _inherit = ['mail.thread', 'kpi.masterdata.base']

    kpi_category_id = fields.Many2one('kpi.masterdata.category',
                                      'KPI Category', tracking=True)
    kpi_code = fields.Char('KPI Code', tracking=True, required=True)
    kpi_name = fields.Char('KPI Name', tracking=True, required=True)
    kpi_unit_id = fields.Many2one('kpi.masterdata.uom', 'KPI Unit',
                                  tracking=True)
    kpi_criteria_ids = fields.One2many('kpi.masterdata.kpi.criteria', 'kpi_id')
    formula = fields.Char('Cách đo lường')
    frequency = fields.Char('Tần suất')
    ratio = fields.Float('Trọng số mẫu')
    kpi_type = fields.Selection(
        selection=[('positive', 'Thuận'), ('negative', 'Nghịch'), ('qualitative', 'Định tính')],
        string='Loại KPI', )

    @api.constrains('kpi_code')
    def _check_unique_kpi_code(self):
        for rec in self:
            exist_records_count = self.search_count(
                [('kpi_code', '=', rec.kpi_code), ('id', '!=', rec.id),
                 ('active', 'in', [True, False])])
            if exist_records_count > 0:
                raise ValidationError('Mã KPI đã tồn tại')

    def _get_published_model_action(self):
        published_model_action = super(KPIMasterDataKpi,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_kpi_list_data',
            'create_kpi',
            'update_kpi',
            'delete_kpi',
            'batch_update_status',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIMasterDataKpi,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kpi_list_data': [
                'kpi_management.res_permissions_kpi_masterdata_user',
                'kpi_management.res_permissions_kpi_masterdata_setting'],
            'create_kpi': [
                'kpi_management.res_permissions_kpi_masterdata_setting'],
            'update_kpi': [
                'kpi_management.res_permissions_kpi_masterdata_setting'],
            'batch_update_status': [
                'kpi_management.res_permissions_kpi_masterdata_setting'],
            'delete_kpi': [
                'kpi_management.res_permissions_kpi_masterdata_setting'],

        })
        return published_action_permissions

    def get_kpi_list_data(self, filter_conditions, limit=20, page=1,
                          sort='kpi_name asc'):
        keyword = filter_conditions.get('keyword', False)
        kpi_category_id = filter_conditions.get('kpi_category_id', False)
        kpi_unit_id = filter_conditions.get('kpi_unit_id', False)
        kpi_type = filter_conditions.get('kpi_type', False)
        domain = self._prepare_base_domain(filter_conditions)
        if keyword:
            domain.extend(['|', ('kpi_code', 'ilike', keyword.strip()),
                           ('kpi_name', 'ilike', keyword.strip())])
        if kpi_category_id:
            domain.extend([('kpi_category_id', '=', kpi_category_id)])
        if kpi_unit_id:
            domain.extend([('kpi_unit_id', '=', kpi_unit_id)])
        if kpi_type:
            domain.extend([('kpi_type', '=', kpi_type)])
        for item in domain[:]:
            if isinstance(item, tuple) and item[0] in ('valid_from', 'valid_to'):
                domain.remove(item)
        d_start = filter_conditions.get('valid_from')
        d_end = filter_conditions.get('valid_to')

        if 'valid_from' in filter_conditions and 'valid_to' not in filter_conditions:
            domain.extend([
                '&',
                '|', ('valid_from', '<=', d_start), ('valid_from', '=', False),
                '|', ('valid_to', '>=', d_start), ('valid_to', '=', False),
            ])
        elif 'valid_from' in filter_conditions and 'valid_to' in filter_conditions:
            domain.extend([
                '&',
                '|', ('valid_from', '<=', d_end), ('valid_from', '=', False),
                '|', ('valid_to', '>=', d_start), ('valid_to', '=', False),
            ])

        offset = limit * (page - 1)
        kpi_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for kpi in kpi_list:
            data.append(kpi.get_detail())
        return {
            'records': data,
            'total_record': total_record,
        }

    def get_field_range_domain(self, field_name, start, end):
        sub_domain = []
        if start and end:
            sub_domain = ['&', (field_name, '>=', start), (field_name, '<=', end)]
        elif start:
            sub_domain = [(field_name, '>=', start)]
        elif end:
            sub_domain = [(field_name, '<=', end)]
        return sub_domain

    def get_detail(self):
        create_uid_uid = self.create_uid
        return {
            'id': self.id or 0,
            'kpi_code': self.kpi_code or '',
            'kpi_name': self.kpi_name or '',
            'formula': self.formula or '',
            'frequency': self.frequency or '',
            'ratio': self.ratio,
            'kpi_type': self.kpi_type or '',
            'kpi_category': {
                'id': self.kpi_category_id.id or 0,
                'name': self.kpi_category_id.name or '',
                'code': self.kpi_category_id.code or '',
                'valid_from': self.kpi_category_id.valid_from or '',
                'valid_to': self.kpi_category_id.valid_to or '',
                'active': self.kpi_category_id.active,
                'type': self.kpi_category_id.category_type or '',
            },
            'kpi_unit': {
                'id': self.kpi_unit_id.id or 0,
                'name': self.kpi_unit_id.name or '',
                'valid_from': self.kpi_unit_id.valid_from or '',
                'valid_to': self.kpi_unit_id.valid_to or '',
                'active': self.kpi_unit_id.active,
            },
            'valid_from': self.valid_from or '',
            'valid_to': self.valid_to or '',
            'create_date': self.create_date,
            'create_uid': {
                'avatar': create_uid_uid.get_avatar_url() or '',
                'email': create_uid_uid.login or '',
                'id': create_uid_uid.id,
                'name': create_uid_uid.name or '',
            },
            'active': self.active,
        }


    def create_kpi(self, data):
        kpi_name = data.get('kpi_name', False)
        kpi_code = data.get('kpi_code', False)
        kpi_category_id = data.get('kpi_category_id', False)
        kpi_unit_id = data.get('kpi_unit_id', False)
        valid_from = data.get('valid_from', False)
        valid_to = data.get('valid_to', False)
        formula = data.get('formula', False)
        frequency = data.get('frequency', False)
        ratio = data.get('ratio', 0)
        kpi_type = data.get('kpi_type', False)
        vals = {
            'kpi_name': kpi_name,
            'kpi_code': kpi_code,
            'kpi_category_id': kpi_category_id,
            'kpi_unit_id': kpi_unit_id,
            'valid_from': valid_from,
            'valid_to': valid_to,
            'formula': formula,
            'frequency': frequency,
            'ratio': ratio,
            'kpi_type': kpi_type,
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
        if not obj['valid_from'] or not obj['valid_to']:
            raise ValidationError('Vui lòng nhập thời gian hiệu lực KPI!')

    def update_kpi(self, id, data):
        record = self.search([('id', '=', id), ('active', 'in', [True, False])])
        if not record:
            raise ValidationError('Không tồn tại KPI có id ' + str(id) + '!')
        kpi_name = data.get('kpi_name', record.kpi_name)
        kpi_code = data.get('kpi_code', record.kpi_code)
        kpi_category_id = data.get('kpi_category_id', record.kpi_category_id.id)
        kpi_unit_id = data.get('kpi_unit_id', record.kpi_unit_id.id)
        valid_from = data.get('valid_from', record.valid_from)
        valid_to = data.get('valid_to', record.valid_to)
        active = data.get('active', record.active)
        formula = data.get('formula', False)
        frequency = data.get('frequency', False)
        ratio = data.get('ratio', 0)
        kpi_type = data.get('kpi_type', False)
        vals = {
            'kpi_name': kpi_name,
            'kpi_code': kpi_code,
            'kpi_category_id': kpi_category_id,
            'kpi_unit_id': kpi_unit_id,
            'valid_from': valid_from,
            'valid_to': valid_to,
            'active': active,
            'formula': formula,
            'frequency': frequency,
            'ratio': ratio,
            'kpi_type': kpi_type,
        }
        self._validate_kpi_record(vals)
        if record.active and not active and len(record.kpi_criteria_ids) > 0:
            raise ValidationError(
                'Không thể inactive KPI do vẫn đang được sử dụng ở mục tiêu KPI!')
        record.write(vals)
        return id

    def _validate_inactive_records(self):
        for record in self:
            if len(record.kpi_criteria_ids) > 0:
                raise ValidationError(
                    f'Không thể inactive KPI {record.kpi_code} do vẫn đang được sử dụng ở mục tiêu KPI!')

    def delete_kpi(self, ids):
        records = self.search(
            [('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại KPI có id ' + str(
                    [item for item in ids if item not in records.ids]) + '!')
        for record in records:
            if len(record.kpi_criteria_ids) > 0:
                raise ValidationError(
                    'Không thể xóa KPI do vẫn đang được sử dụng ở mục tiêu KPI!')
            else:
                record.unlink()
        return ids

    @api.model
    def _scheduler_inactive_by_to_active(self):
        # inactive Inactive KPI, KPI Criteria, KPI Uom, KPI Category khi hết hiệu lực
        domain = [
            ('active', '=', True),
            ('valid_to', '<', fields.Date.today()),
        ]
        kpi_ids = self.env['kpi.masterdata.kpi'].search(domain)
        kpi_category_ids = self.env['kpi.masterdata.category'].search(domain)
        kpi_uom_ids = self.env['kpi.masterdata.uom'].search(domain)
        kpi_criteria_ids = self.env['kpi.masterdata.kpi.criteria'].search(
            domain)
        kpi_ids.write({'active': False})
        kpi_category_ids.write({'active': False})
        kpi_uom_ids.write({'active': False})
        kpi_criteria_ids.write({'active': False})
