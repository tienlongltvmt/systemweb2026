# -*- coding:utf-8 -*-

from odoo import fields, models


class KPIMasterDataReportPeriod(models.Model):
    _name = 'kpi.masterdata.report.period'
    _description = 'Kỳ báo cáo'
    _inherit = 'kpi.masterdata.period.base'
    _rec_name = 'description'

    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch', required=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm',
                                       related="monthly_period_id.yearly_period_id")
    export_date = fields.Date('Ngày xuất báo cáo')

    def _get_published_model_action(self):
        published_model_action = super(KPIMasterDataReportPeriod,
                                       self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(KPIMasterDataReportPeriod,
                                             self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': [
                'kpi_management.res_permissions_kpi_masterdata_user',
                'kpi_management.res_permissions_kpi_masterdata_setting'],

        })
        return published_action_permissions

    def get_list(self, monthly_period_id=False, sort='sequence asc'):
        domain = []
        if monthly_period_id:
            domain = [('monthly_period_id', '=', monthly_period_id)]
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
        data['export_date'] = self.export_date or ''
        return data
