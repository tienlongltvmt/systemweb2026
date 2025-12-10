# -*- coding:utf-8 -*-

from odoo import fields, models, api, _


class KPIAssessmentKPIMonthItem(models.Model):
    _name = 'kpi.assessment.kpi.month.item'
    _description = 'Chi tiết Báo cáo công việc'

    kpi_assessment_id = fields.Many2one('kpi.assessment.month.main',
                                        'Báo cáo công việc')
    kpi_report_item_id = fields.Many2one('kpi.report.kpi.month.item',
                                         'Dòng báo cáo')
    department_id = fields.Many2one('hr.department', 'Đơn vị', index=True)
    employee_id = fields.Many2one('hr.employee', 'Nhân viên', index=True)
    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'Danh mục KPI',
                             required=True)
    assessment_round_ids = fields.One2many(
        'kpi.assessment.kpi.month.item.round', 'assessment_item_id',
        string="Các lần đánh giá")
    actual_amount = fields.Float('Gía trị thực hiện',
                                 related="kpi_report_item_id.actual_amount")
    completion_rate = fields.Float('% hoàn thành',
                                   related="kpi_report_item_id.completion_rate")
    assign_ratio = fields.Float('Trọng số',
                                related="kpi_report_item_id.assign_ratio")
    target_amount = fields.Float('Chỉ tiêu giao',
                                 related="kpi_report_item_id.target_amount")
    assign_amount = fields.Float('Giá trị giao',
                                 related="kpi_report_item_id.assign_amount")
    system_amount = fields.Float('Giá trị hệ thống',
                                 related="kpi_report_item_id.system_amount")
    request_progress = fields.Float(
        string="Tiến độ công việc (tại thời điểm xác nhận báo cáo)",
        related="kpi_report_item_id.request_progress")
