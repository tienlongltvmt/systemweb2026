# -*- coding:utf-8 -*-
from datetime import date

from odoo import fields, models


class KPIMasterDataYearlyPeriod(models.Model):
    _name = 'kpi.masterdata.yearly.period'
    _description = 'Kỳ năm'
    _inherit = 'kpi.masterdata.period.base'
    _rec_name = 'year'

    year = fields.Integer(string='Năm', required=True)
    monthly_period_ids = fields.One2many('kpi.masterdata.monthly.period',
                                         'yearly_period_id')
    modify_deadline = fields.Date('Hạn chỉnh sửa')

    def _get_published_model_action(self):
        published_model_action = super(KPIMasterDataYearlyPeriod,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIMasterDataYearlyPeriod,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': [
                'kpi_management.res_permissions_kpi_masterdata_user',
                'kpi_management.res_permissions_kpi_masterdata_setting'],

        })
        return published_action_permissions

    def get_list(self, filter_conditions, limit=20, page=1,
                 sort='year asc, sequence asc'):
        keyword = filter_conditions.get('keyword', False)
        domain = []
        get_past = filter_conditions.get('get_past', True)
        if not get_past:
            current_year = date.today().year
            domain = [('year', '>=', current_year)]
        if keyword:
            domain.extend(['|', ('year', 'ilike', keyword.strip()),
                           ('description', 'ilike', keyword.strip())])
        offset = limit * (page - 1)
        periods = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for period in periods:
            period_data = period.get_detail()
            data.append(period_data)
        return {
            'records': data,
            'total_record': total_record,
        }

    def get_detail(self):
        data = self.get_base_data()
        data['year'] = self.year
        data['modify_deadline'] = self.modify_deadline or ''
        return data
