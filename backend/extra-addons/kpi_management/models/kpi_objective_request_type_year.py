# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeYear(models.Model):
    _name = 'kpi.objective.request.type.year'
    _rec_name = 'year_objective_code'
    _description = 'Mục tiêu năm theo Chức năng nhiệm vụ'

    kpi_objective_request_type_id = fields.Many2one('kpi.objective.request.type', 'Mục tiêu theo chức năng nhiệm vụ')
    year_objective_code = fields.Char('Mã', required=True)
    year_objective_name = fields.Char('Tên', required=True)
    objective_month_ids = fields.One2many('kpi.objective.request.type.month', 'kpi_objective_request_type_year_id', string="Danh sách mục tiêu tháng")

    def get_detail(self):
        objective_months = []
        for rec in self.objective_month_ids:
            objective_months.append(rec.get_detail())
        return {
            'id': self.id or 0,
            'year_objective_code': self.year_objective_code or '',
            'year_objective_name': self.year_objective_name or '',
            'objective_month_ids': objective_months,
        }
