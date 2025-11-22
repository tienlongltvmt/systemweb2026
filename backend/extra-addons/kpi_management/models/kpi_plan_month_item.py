# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiPlanMonthItem(models.Model):
    _name = 'kpi.plan.month.item'
    _description = 'Công việc cụ thể gán với kế hoạch tháng'
    _rec_name = 'request_id'

    plan_id = fields.Many2one('kpi.plan.month.main', 'Kế hoạch tháng')
    request_id = fields.Many2one('request.request', 'Công việc', required=True)
    objective_month_item_id = fields.Many2one('kpi.objective.year.month.item',
                                              'Mục tiêu cụ thể của tháng', required=True)
    objective_year_item_id = fields.Many2one('kpi.objective.year.item',
                                              'Mục tiêu năm', related='objective_month_item_id.kpi_objective_year_item_id')
    target_kpi_ids = fields.One2many('kpi.plan.month.item.target.kpi',
                                     'plan_item_id')
    source_item_id = fields.Many2one('kpi.plan.month.item', 'Bản ghi gốc')

    @api.constrains('objective_month_item_id', 'request_id')
    def _check_duplicate_objective_request(self):
        for rec in self:
            exist_record = self.search_count([('objective_month_item_id', '=',
                                               rec.objective_month_item_id.id),
                                              ('request_id', '=',
                                               rec.request_id.id),
                                              ('id', '!=', rec.id),
                                              ('plan_id', '=', rec.plan_id.id)])
            if exist_record > 0:
                raise ValidationError('Đã gán công việc cho mục tiêu!')