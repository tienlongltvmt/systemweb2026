# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeMonthDetail(models.Model):
    _name = 'kpi.objective.request.type.month.detail'
    _rec_name = 'month_objective_code'
    _description = 'Mục tiêu của Mục tiêu tháng'

    kpi_objective_request_type_month_id = fields.Many2one('kpi.objective.request.type.month', 'Mục tiêu tháng của mục tiêu năm')
    month_objective_code = fields.Char('Mã', required=True)
    month_objective_name = fields.Char('Tên', required=True)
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

    def get_detail(self):
        return {
            'id': self.id or 0,
            'month_objective_code': self.month_objective_code or '',
            'month_objective_name': self.month_objective_name or '',
            'month': self.month or '',
        }
