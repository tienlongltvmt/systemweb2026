# -*- coding:utf-8 -*-

from odoo import fields, models


class KPIMasterDataMonthlyPeriod(models.Model):
    _name = 'kpi.masterdata.monthly.period'
    _description = 'Kỳ kế hoạch'
    _inherit = 'kpi.masterdata.period.base'
    _rec_name = 'description'

    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm', required=True)
    modify_deadline = fields.Date('Hạn chỉnh sửa')
    report_period_ids = fields.One2many('kpi.masterdata.report.period',
                                        'monthly_period_id')

    def _get_published_model_action(self):
        published_model_action = super(KPIMasterDataMonthlyPeriod,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIMasterDataMonthlyPeriod,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': [
                'kpi_management.res_permissions_kpi_masterdata_user',
                'kpi_management.res_permissions_kpi_masterdata_setting'],

        })
        return published_action_permissions

    def get_list(self, yearly_period_id=False, sort='sequence asc'):
        domain = []
        if yearly_period_id:
            domain = [('yearly_period_id', '=', yearly_period_id)]
        periods = self.search(domain, order=sort)
        data = []
        for period in periods:
            period_data = period.get_detail()
            data.append(period_data)
        return {
            'records': data
        }

    def get_detail(self):
        data = self.get_base_data()
        data['modify_deadline'] = self.modify_deadline or ''
        return data
