# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError


class MasterDataKpiBase(models.Model):
    _name = 'master.data.kpi.base'
    _description = 'KPI Base Model'

    valid_from = fields.Date('Valid From', tracking=True)
    valid_to = fields.Date('Valid To', tracking=True)
    active = fields.Boolean(default=True, index=True, tracking=True)

    def _prepare_base_domain(self, filter_conditions):
        valid_from = filter_conditions.get('valid_from', False)
        valid_to = filter_conditions.get('valid_to', False)
        active = filter_conditions.get('active', None)
        if active is not None:
            domain = [('active', '=', active)]
        else:
            domain = [('active', 'in', [True, False])]
        if valid_from:
            domain.extend([('valid_from', '>=', valid_from)])
        if valid_to:
            domain.extend([('valid_to', '<=', valid_to)])
        return domain

    def _validate_inactive_records(self):
        return True

    def batch_update_status(self, ids, active, valid_to):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại bản ghi có id ' + str([item for item in ids if item not in records.ids]) + '!')

        if not valid_to:
            raise ValidationError('Vui lòng điền ngày hết hiệu lực!')

        if not active:
            records._validate_inactive_records()

        records.write({'active': active, 'valid_to': valid_to})
        return ids
