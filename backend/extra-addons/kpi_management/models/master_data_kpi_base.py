# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError


class MasterDataKpiBase(models.Model):
    _name = 'master.data.kpi.base'
    _description = 'KPI Base Model'

    valid_from = fields.Date('Valid From', tracking=True)
    valid_to = fields.Date('Valid To', tracking=True)
    active = fields.Boolean(default=True, index=True, tracking=True)

    def batch_update_status(self, ids, active, valid_to):
        records = self.search([('id', 'in', ids), ('active', 'in', [True, False])])
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError('Dữ liệu danh sách ID không hợp lệ!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại bản ghi có id ' + str([item for item in ids if item not in records.ids]) + '!')

        if not valid_to:
            raise ValidationError('Vui lòng điền ngày hết hiệu lực!')

        records.write({'active': active, 'valid_to': valid_to})
        return ids
