# -*- coding:utf-8 -*-

from odoo import fields, models, api
from odoo.exceptions import ValidationError
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta


class KPIMasterDataBase(models.Model):
    _name = 'kpi.masterdata.base'
    _description = 'KPI Base Model'

    valid_from = fields.Date('Valid From', tracking=True)
    valid_to = fields.Date('Valid To', tracking=True)
    active = fields.Boolean(default=True, index=True, tracking=True)

    def _prepare_base_domain(self, filter_conditions):
        d_start = filter_conditions.get('valid_from', False)
        d_end = filter_conditions.get('valid_to', False)
        from_date_str = filter_conditions.get('from_date', False)
        to_date_str = filter_conditions.get('to_date', False)
        create_uid = filter_conditions.get('create_uid', [])
        active = filter_conditions.get('active', None)
        if active is not None:
            domain = [('active', '=', active)]
        else:
            domain = [('active', 'in', [True, False])]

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

        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        if from_date_str:
            from_date = datetime.strptime(from_date_str, '%Y-%m-%d') - diff_tz
            domain.extend([('create_date', '>=', from_date)])
        if to_date_str:
            to_date = datetime.strptime(to_date_str,
                                        '%Y-%m-%d') + relativedelta(
                days=1) - diff_tz
            domain.extend([('create_date', '<', to_date)])
        if create_uid:
            domain.extend([('create_uid', 'in', create_uid)])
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
