# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeMonthPlanTask(models.Model):
    _name = 'kpi.objective.request.type.month.plan.task'
    _rec_name = 'plan_relation_id'
    _description = 'Công việc gán với Kế hoạch tháng'

    plan_relation_id = fields.Many2one(
        'kpi.objective.request.type.month.plan.relation')
    kpi_objective_request_type_month_detail_id = fields.Many2one(
        'kpi.objective.request.type.month.detail',
        string="Mục tiêu tháng")
    request_id = fields.Many2one('request.request', string="Công việc")
    kpi_task_ids = fields.One2many(
        'kpi.objective.request.type.month.plan.task.kpi',
        'kpi_objective_request_type_month_plan_task_id',
        string="Danh sách KPI công việc")
