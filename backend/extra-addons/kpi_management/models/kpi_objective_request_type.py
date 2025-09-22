# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestType(models.Model):
    _name = 'kpi.objective.request.type'
    _rec_name = 'kpi_objective_id'
    _description = 'Mục tiêu theo chức năng nhiệm vụ'

    kpi_objective_id = fields.Many2one('kpi.objective', 'Mục tiêu')
    type_id = fields.Many2one('request.type', 'Chức năng nhiệm vụ', required=True)
    parent_type_id = fields.Many2one('request.type', 'Chức năng nhiệm vụ cha', required=True)
    year = fields.Integer(string='Năm', related='kpi_objective_id.year', store=True)
    objective_year_ids = fields.One2many('kpi.objective.request.type.year', 'kpi_objective_request_type_id',
                                         string="Danh sách mục tiêu năm")

    def get_detail(self):
        objective_year = []
        for rec in self.objective_year_ids:
            objective_year.append(rec.get_detail())
        return {
            'id': self.id or 0,
            'year': self.year,
            'type_id': {
                'id': self.type_id.id or 0,
                'code': self.type_id.code or '',
                'name': self.type_id.name or '',
            },
            'parent_type_id': {
                'id': self.parent_type_id.id or 0,
                'code': self.parent_type_id.code or '',
                'name': self.parent_type_id.name or '',
            },
            'objective_year_ids': objective_year
        }
