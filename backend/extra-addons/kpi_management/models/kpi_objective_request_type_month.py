# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeMonth(models.Model):
    _name = 'kpi.objective.request.type.month'
    _rec_name = 'month'
    _description = 'Mục tiêu tháng của mục tiêu năm'

    kpi_objective_request_type_year_id = fields.Many2one('kpi.objective.request.type.year',
                                                         'Mục tiêu năm theo Chức năng nhiệm vụ')
    month = fields.Selection(selection=[('1', _('Tháng 1')),
                                        ('2', _('Tháng 2')),
                                        ('3', _('Tháng 3')),
                                        ('4', _('Tháng 4')),
                                        ('5', _('Tháng 5')),
                                        ('6', _('Tháng 6')),
                                        ('7', _('Tháng 7')),
                                        ('8', _('Tháng 8')),
                                        ('9', _('Tháng 9')),
                                        ('10', _('Tháng 10')),
                                        ('11', _('Tháng 11')),
                                        ('12', _('Tháng 12')), ], string=_('Tháng'), required=True)
    year = fields.Integer(string='Năm', related='kpi_objective_request_type_year_id.year', store=True)
    detail_ids = fields.One2many('kpi.objective.request.type.month.detail', 'kpi_objective_request_type_month_id',
                                 string="Danh sách chi tiết mục tiêu tháng")

    def get_detail(self):
        details = []
        for rec in self.detail_ids:
            details.append(rec.get_detail())
        return {
            'id': self.id or 0,
            'month': self.month or '',
            'year': self.year,
            'detail_ids': details,
        }
