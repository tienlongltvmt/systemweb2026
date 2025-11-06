# -*- coding:utf-8 -*-

from odoo import fields, models


class KPIMasterDataPeriodBase(models.Model):
    _name = 'kpi.masterdata.period.base'
    _description = 'Period Base Model'

    start_date = fields.Date('Từ ngày', required=True)
    to_date = fields.Date('Đến ngày', required=True)
    description = fields.Char('Diễn giải')
    code = fields.Char('ID')
    sequence = fields.Integer(string='Sequence')

    def get_base_data(self):
        return {
            'id': self.id or 0,
            'sequence': self.sequence or 0,
            'code': self.code or '',
            'start_date': self.start_date or '',
            'to_date': self.to_date or '',
            'description': self.description or '',
        }
