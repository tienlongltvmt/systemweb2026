# -*- coding:utf-8 -*-

from odoo import fields, models, api, _


class KPIReportRequestMonthItem(models.Model):
    _name = 'kpi.report.request.month.item'
    _description = 'Chi tiết công việc của báo cáo'
    _rec_name = 'request_id'

    kpi_report_id = fields.Many2one('kpi.report.month.main')
    request_id = fields.Many2one('request.request', 'Công việc', required=True)
    objective_month_item_id = fields.Many2one('kpi.objective.year.month.item',
                                              'Mục tiêu cụ thể của tháng',
                                              required=True)
    report_period_id = fields.Many2one('kpi.masterdata.report.period',
                                       string='Kỳ báo cáo',
                                       index=True)
    report_period_type = fields.Selection(
        [('pre', 'Kỳ trước'), ('current', 'Kỳ hiện tại'), ('next', 'Kỳ sau')],
        string='Loại kỳ báo cáo', deafult='current')
    note = fields.Char('Note')
    request_progress = fields.Float(
        string="Tiến độ công việc (tại thời điểm xác nhận báo cáo)", default=0)
    unplanned = fields.Boolean('Công việc ngoài kế hoạch', default=False)
