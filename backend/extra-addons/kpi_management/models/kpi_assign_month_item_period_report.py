# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KPIAssignMonthItemPeriodReport(models.Model):
    _name = 'kpi.assign.month.item.period.report'
    _description = 'Chi tiết giá trị theo kì báo cáo'

    month_item_id = fields.Many2one('kpi.assign.month.item', string='Chi tiết bảng giao KPI', ondelete='cascade')
    report_period_id = fields.Many2one('kpi.masterdata.report.period',
                                        string='Kỳ báo cáo', index=True)
    amount = fields.Float('Giá trị')
    description = fields.Char(related='report_period_id.description', store=True)
