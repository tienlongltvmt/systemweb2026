# -*- coding:utf-8 -*-

from odoo import fields, models, api


class KPIMasterDataAssessmentRound(models.Model):
    _name = 'kpi.masterdata.assessment.assignment'
    _description = 'Cấu hình người đánh giá'

    assessment_round_id = fields.Many2one('kpi.masterdata.assessment.round',
                                          string='Lần đánh giá')
    assignment_code_id = fields.Many2one('assignment.rule.code',
                                         string='Mã giao việc', required=True)
