# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeMonthPlanTaskKpi(models.Model):
    _name = 'kpi.objective.request.type.month.plan.task.kpi'
    _description = 'Công việc của Kế hoạch tháng và KPI'

    kpi_objective_request_type_month_plan_task_id = fields.Many2one('kpi.objective.request.type.month.plan.task',
                                                                    string="Công việc gán với Kế hoạch tháng")
    kpi_objective_id = fields.Many2one('master.data.kpi.objective', string="KPI Objective")
