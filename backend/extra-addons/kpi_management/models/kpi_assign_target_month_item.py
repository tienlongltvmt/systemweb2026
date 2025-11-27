# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KPIAssignTargetMonthItem(models.Model):
    _name = 'kpi.assign.target.month.item'
    _description = 'Chi tiết giao chỉ tiêu cho công việc'
    _rec_name = 'request_id'

    kpi_assign_target_id = fields.Many2one('kpi.assign.target.month.main',
                                           'Bảng giao việc chi tiết')
    request_id = fields.Many2one('request.request', 'Công việc', required=True)
    objective_month_item_id = fields.Many2one('kpi.objective.year.month.item',
                                              'Mục tiêu cụ thể của tháng',
                                              required=True)
    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'Danh mục KPI', index=True,
                             required=True)
    report_period_id = fields.Many2one('kpi.masterdata.report.period',
                                       string='Kỳ báo cáo',
                                       index=True)

    @api.constrains('objective_month_item_id', 'request_id')
    def _check_duplicate_objective_request(self):
        for rec in self:
            exist_record = self.search_count([('objective_month_item_id', '=',
                                               rec.objective_month_item_id.id),
                                              ('request_id', '=',
                                               rec.request_id.id),
                                              ('kpi_id', '=',
                                               rec.kpi_id.id),
                                              ('id', '!=', rec.id),
                                              ('kpi_assign_target_id', '=',
                                               rec.kpi_assign_target_id.id)])
            if exist_record > 0:
                raise ValidationError('Chi tiết giao việc bị duplicate!')
