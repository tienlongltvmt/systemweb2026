# -*- coding:utf-8 -*-

from odoo import fields, models, api, _


class KPIReportKPIMonthItem(models.Model):
    _name = 'kpi.report.kpi.month.item'
    _description = 'Chi tiết chỉ tiêu của báo cáo'
    _rec_name = 'kpi_id'

    kpi_report_id = fields.Many2one('kpi.report.month.main')
    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'Danh mục KPI',
                             required=True)
    actual_amount = fields.Float('Gía trị thực hiện')
    completion_rate = fields.Float('% hoàn thành')
    assign_ratio = fields.Float('Trọng số')
    target_amount = fields.Float('Chỉ tiêu giao')
    assign_amount = fields.Float('Giá trị giao')
    is_kpi_assigned = fields.Boolean(string="Giao chỉ tiêu")
    system_amount = fields.Float('Giá trị hệ thống')
    note = fields.Char('Giải trình')
    request_progress = fields.Float(
        string="Tiến độ công việc (tại thời điểm xác nhận báo cáo)", default=0)
