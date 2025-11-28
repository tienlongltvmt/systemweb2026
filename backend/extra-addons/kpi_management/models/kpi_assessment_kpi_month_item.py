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
