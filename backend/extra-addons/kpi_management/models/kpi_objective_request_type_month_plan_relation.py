# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeMonthPlanRelation(models.Model):
    _name = 'kpi.objective.request.type.month.plan.relation'
    _rec_name = 'plan_id'
    _description = 'Bảng liên kết giữa kế hoạch tháng và Mục tiêu tháng'

    plan_id = fields.Many2one('kpi.objective.request.type.month.plan', string="Kế hoạch")
    kpi_objective_request_type_month_id = fields.Many2one('kpi.objective.request.type.month',
                                                          string="Mục tiêu tháng")
    plan_task_ids = fields.One2many('kpi.objective.request.type.month.plan.task',
                                             'plan_relation_id', string="Danh sách công việc gán với mục tiêu tháng")
