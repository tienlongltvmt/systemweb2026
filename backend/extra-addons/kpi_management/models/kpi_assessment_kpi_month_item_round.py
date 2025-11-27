# -*- coding:utf-8 -*-

from odoo import fields, models, api, _


class KPIAssessmentKPIMonthItemRound(models.Model):
    _name = 'kpi.assessment.kpi.month.item.round'
    _description = 'Lần đánh giá của chỉ tiêu'

    assessment_item_id = fields.Many2one('kpi.assessment.kpi.month.item',
                                         'Chi tiết Báo cáo công việc')
    kpi_round_id = fields.Many2one('kpi.assessment.month.round',
                                   'Lần đánh giá của Báo cáo')
    assessment_value = fields.Float('Gía trị đánh giá')
    note = fields.Char('Nội dung đánh giá')
