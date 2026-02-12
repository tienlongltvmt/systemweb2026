# -*- coding:utf-8 -*-

from odoo import fields, models, api, _


class KPIAssessmentMonthRound(models.Model):
    _name = 'kpi.assessment.month.round'
    _rec_name = 'assessment_round_id'
    _description = 'Lần đánh giá của báo cáo'

    kpi_assessment_id = fields.Many2one('kpi.assessment.month.main',
                                        'Báo cáo công việc')
    assessment_round_id = fields.Many2one('kpi.masterdata.assessment.round',
                                          'Cấu hình đánh giá', required=True)
    sequence = fields.Integer(string='Sequence',
                              related='assessment_round_id.sequence',
                              store=True)
    status = fields.Selection(selection=[('to_assessment', _('Chờ đánh giá')),
                                         ('pending',
                                          _('Chờ lần trước đánh giá')),
                                         ('assessed', _('Đã đánh giá')), 
                                         ('wait_manager_assessment', _('Chờ đánh giá của quản lý'))],
                              default='pending',
                              string=_('Trạng thái'))
    kpi_assessment_round_ids = fields.One2many(
        'kpi.assessment.kpi.month.item.round',
        'kpi_round_id',
        string="Chi tiết đánh giá chỉ tiêu")
    user_id = fields.Many2one('res.users', 'Người đánh giá')
    assessment_datetime = fields.Datetime('Ngày đánh giá')
    is_manager_assessment_round = fields.Boolean('Lần đánh giá của quản lý')
    parent_round_id = fields.Many2one('kpi.assessment.month.round', 'Lần đánh giá cha')
    manager_assessment_reason = fields.Text('Lý do đánh giá của quản lý')
