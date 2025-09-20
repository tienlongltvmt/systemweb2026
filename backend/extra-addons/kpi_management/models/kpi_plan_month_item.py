# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiPlanMonthItem(models.Model):
    _name = 'kpi.plan.month.item'
    _description = 'Công việc cụ thể gán với kế hoạch tháng'

    plan_id = fields.Many2one('kpi.plan.month.main', 'Kế hoạch tháng')
    request_id = fields.Many2one('request.request', 'Công việc')
    objective_month_item_id = fields.Many2one('kpi.objective.year.month.item',
                                              'Mục tiêu cụ thể của tháng')
    target_kpi_ids = fields.One2many('kpi.plan.month.item.target.kpi',
                                     'plan_item_id')
