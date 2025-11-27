# -*- coding:utf-8 -*-

from odoo import fields, models, api


class KPIMasterDataAssessmentRound(models.Model):
    _name = 'kpi.masterdata.assessment.round'
    _rec_name = 'department_id'
    _description = 'Cấu hình lần đánh giá'

    department_id = fields.Many2one('hr.department', string='Đơn vị',
                                    required=True)
    name = fields.Char(string="Tên")
    description = fields.Char(string="Mô tả")
    sequence = fields.Integer(string='Sequence')
    assignment_ids = fields.One2many('kpi.masterdata.assessment.assignment',
                                     'assessment_round_id')
