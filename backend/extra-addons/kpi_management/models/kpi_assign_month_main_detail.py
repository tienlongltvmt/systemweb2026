# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KPIAssignMonthMainDetail(models.Model):
    _name = 'kpi.assign.month.main.detail'
    _description = 'Chi tiết Bảng giao KPI'

    kpi_assign_id = fields.Many2one(
        'kpi.assign.month.main', 'Bảng giao KPI')
    target_kpi_id = fields.Many2one('kpi.plan.month.item.target.kpi',
                                    string='Chi tiết KPI của công việc')
    ratio = fields.Char('Trọng số')
    target_amount = fields.Char('Chỉ tiêu giao')
    measurement = fields.Char(string="Cách đo lường")
    note = fields.Char(string="Thông tin tham chiếu/Ghi chú")

    def get_detail(self):
        return {
            'id': self.id,
            'objective_month_id': {
                'id': self.target_kpi_id.plan_item_id.objective_month_item_id.id or 0,
                'name': self.target_kpi_id.plan_item_id.objective_month_item_id.month_objective_name or '',
                'code': self.target_kpi_id.plan_item_id.objective_month_item_id.month_objective_code or '',
            },
            'kpi_id': {
                'id': self.target_kpi_id.kpi_id.id or 0,
                'name': self.target_kpi_id.kpi_id.kpi_name or '',
                'code': self.target_kpi_id.kpi_id.kpi_code or '',
            },
            'kpi_unit_id': {
                'id': self.target_kpi_id.kpi_id.kpi_unit_id.id or 0,
                'name': self.target_kpi_id.kpi_id.kpi_unit_id.name or '',
            },
            'ratio': self.ratio or '',
            'target_amount': self.target_amount or '',
            'measurement': self.measurement or '',
            'note': self.note or '',
        }
