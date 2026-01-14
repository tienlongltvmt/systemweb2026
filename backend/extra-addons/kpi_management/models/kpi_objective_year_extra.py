# -*- coding:utf-8 -*-

from odoo import fields, models, api


class KpiObjectiveYearExtra(models.Model):
    _name = 'kpi.objective.year.extra'
    _description = 'Thông tin thêm'

    type_id = fields.Many2one(
        'request.type', 'Chức năng nhiệm vụ')
    kpi_objective_year_main_id = fields.Many2one(
        'kpi.objective.year.main', 'Mục tiêu')
    expect_result = fields.Char('Kết quả cần đạt được')
    ratio = fields.Float('Tỷ trọng')
