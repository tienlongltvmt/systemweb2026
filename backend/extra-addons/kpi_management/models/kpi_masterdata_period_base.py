# -*- coding:utf-8 -*-

from odoo import fields, models


class KPIMasterDataPeriodBase(models.Model):
    _name = 'kpi.masterdata.period.base'
    _description = 'Period Base Model'

    start_date = fields.Date('Từ ngày', required=True)
    to_date = fields.Date('Đến ngày', required=True)
    description = fields.Char('Diễn giải')
    sequence = fields.Integer(string='Sequence')

    def get_base_data(self):
        return {
            'sequence': self.sequence or 0,
            'start_date': self.start_date or '',
            'to_date': self.to_date or '',
            'description': self.description or '',
        }
