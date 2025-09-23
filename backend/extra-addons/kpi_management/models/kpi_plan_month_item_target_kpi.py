# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiPlanMonthItemTargetKPI(models.Model):
    _name = 'kpi.plan.month.item.target.kpi'
    _description = 'KPI gán với Công việc cụ thể của kế hoạch tháng'

    plan_item_id = fields.Many2one('kpi.plan.month.item',
                                   'Chi tiết công việc của Kế hoạch tháng')
    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'KPI', related='kpi_criteria_id.kpi_id')
    kpi_criteria_id = fields.Many2one('kpi.masterdata.kpi.criteria',
                                      'Tiêu chí KPI')
