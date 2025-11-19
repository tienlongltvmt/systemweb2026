# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveYearMonthMain(models.Model):
    _name = 'kpi.objective.year.month.main'
    _rec_name = 'monthly_period_id'
    _description = 'Mục tiêu tháng'

    kpi_objective_year_main_id = fields.Many2one(
        'kpi.objective.year.main', 'Mục tiêu')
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
                                        ('12', _('Tháng 12')), ],
                             string=_('Tháng'))
    item_ids = fields.One2many('kpi.objective.year.month.item',
                               'kpi_objective_year_month_main_id',
                               string="Mục tiêu cụ thể trong tháng")
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                       string='Kỳ kế hoạch', required=True)
