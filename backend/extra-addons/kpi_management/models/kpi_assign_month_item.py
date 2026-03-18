# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KPIAssignMonthItem(models.Model):
    _name = 'kpi.assign.month.item'
    _description = 'Chi tiết Bảng giao KPI'

    kpi_assign_id = fields.Many2one('kpi.assign.month.main', 'Bảng giao KPI')
    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'Danh mục KPI', required=True)
    objective_month_item_id = fields.Many2one('kpi.objective.year.month.item',
                                              'Mục tiêu cụ thể trong tháng', required=True)
    objective_year_item_id = fields.Many2one('kpi.objective.year.item',
                                             'Mục tiêu năm',
                                             related='objective_month_item_id.kpi_objective_year_item_id')
    assign_ratio = fields.Float('Trọng số')
    assign_amount = fields.Float('Mục tiêu giao')
    amount = fields.Float('Giá trị')
    note = fields.Char(string="Thông tin tham chiếu/Ghi chú")
    employee_id = fields.Many2one('hr.employee', 'Nhân viên')
    department_id = fields.Many2one('hr.department', 'Phòng ban/Đơn vị')
    kpi_plan_id = fields.Many2one('kpi.plan.month.main', 'Kế hoạch tháng')
    period_report_ids = fields.One2many('kpi.assign.month.item.period.report', 'month_item_id', string="Chi tiết kì báo cáo")
    total_amount_month = fields.Float(string="Tổng giá trị tháng", compute='_compute_total_amount_month', store=True)
    
    @api.depends('period_report_ids.amount')
    def _compute_total_amount_month(self):
        for r in self:
            r.total_amount_month = sum(r.period_report_ids.mapped('amount'))
    
    @api.model
    def create(self, vals):
        res = super(KPIAssignMonthItem, self).create(vals)
        if res.kpi_assign_id and not res.period_report_ids:
            period_reports = self.env['kpi.masterdata.report.period'].search([('monthly_period_id', '=', res.kpi_assign_id.monthly_period_id.id)])
            update_vals = []
            for period in period_reports:
                update_vals.append((0, 0, {
                        'month_item_id': res.id,
                        'report_period_id': period.id
                    }))
            if update_vals:
                res.write({'period_report_ids': update_vals})
        return res

    # @api.constrains('assign_ratio')
    # def _check_assign_ratio(self):
    #     for rec in self:
    #         if rec.kpi_id and rec.kpi_id.kpi_type:
    #             if rec.kpi_id.kpi_type == 'positive':
    #                 if rec.assign_ratio < rec.kpi_id.ratio:
    #                     raise ValidationError('Trọng số không hợp lệ!')
    #             elif rec.kpi_id.kpi_type == 'negative':
    #                 if rec.assign_ratio > rec.kpi_id.ratio:
    #                     raise ValidationError('Trọng số không hợp lệ!')

    def get_detail(self):
        return {
            'id': self.id,
            'objective_month_id': {
                'id': self.objective_month_item_id.id or 0,
                'name': self.objective_month_item_id.month_objective_name or '',
                'code': self.objective_month_item_id.month_objective_code or '',
            },
            'kpi_id': {
                'id': self.kpi_id.id or 0,
                'name': self.kpi_id.kpi_name or '',
                'code': self.kpi_id.kpi_code or '',
            },
            'kpi_unit_id': {
                'id': self.kpi_id.kpi_unit_id.id or 0,
                'name': self.kpi_id.kpi_unit_id.name or '',
            },
            'employee_id': {
                'id': self.employee_id.id or 0,
                'name': self.employee_id.name or '',
                'code': self.employee_id.barcode or '',
            },
            'department_id': {
                'id': self.department_id.id or 0,
                'name': self.department_id.name or '',
                'code': self.department_id.code or '',
            },
            'assign_ratio': self.assign_ratio,
            'assign_amount': self.assign_amount or '',
            'formula': self.kpi_id.formula or '',
            'kpi_type': self.kpi_id.kpi_type or '',
            'ratio_validate': self.kpi_id.ratio,
            'note': self.note or '',
        }
