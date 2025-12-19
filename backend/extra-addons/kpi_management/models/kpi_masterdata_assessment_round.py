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
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch', index=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm', index=True)
    start_date = fields.Date('Từ ngày', related='monthly_period_id.start_date',
                             store=True)
    to_date = fields.Date('Đến ngày', related='monthly_period_id.to_date',
                          store=True)
