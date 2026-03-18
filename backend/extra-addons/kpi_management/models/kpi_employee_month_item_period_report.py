# -*- coding:utf-8 -*-
from odoo import fields, models, api, _

class KPIAssignEmployeeMonthItemPeriodReport(models.Model):
    _name = 'kpi.assign.employee.month.item.period.report'
    _description = 'Chi tiết giá trị phân bổ theo kì báo cáo'

    month_item_id = fields.Many2one('kpi.assign.employee.month.item', string='Chi tiết Bảng phân bổ chỉ tiêu cá nhân', ondelete='cascade')
    report_period_id = fields.Many2one('kpi.masterdata.report.period',
                                        string='Kỳ báo cáo', index=True)
    assign_amount = fields.Float('Giá trị giao')
    description = fields.Char(related='report_period_id.description', store=True)
    is_kpi_assigned = fields.Boolean(string="Giao chỉ tiêu", default=False)
