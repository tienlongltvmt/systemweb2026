# -*- coding:utf-8 -*-

from odoo import fields, models, api, _


class KPIEmployeeMonthItem(models.Model):
    _name = 'kpi.assign.employee.month.item'
    _description = 'Chi tiết Bảng phân bổ chỉ tiêu cá nhân'

    kpi_employee_id = fields.Many2one('kpi.assign.employee.month.main',
                                      'Bảng phân bổ chỉ tiêu cá nhân', index=True)
    kpi_id = fields.Many2one('kpi.masterdata.kpi', 'Danh mục KPI', index=True)
    objective_month_item_id = fields.Many2one('kpi.objective.year.month.item',
                                              'Mục tiêu cụ thể trong tháng', index=True)
    objective_year_item_id = fields.Many2one('kpi.objective.year.item',
                                             'Mục tiêu năm',
                                             related='objective_month_item_id.kpi_objective_year_item_id')
    assign_amount = fields.Float('Giá trị giao')
    employee_id = fields.Many2one('hr.employee', 'Nhân viên', index=True)
    is_kpi_assigned = fields.Boolean(string="Giao chỉ tiêu", default=False)
    is_manager_kpi = fields.Boolean(string="Chỉ tiêu quản lý", default=False)
    is_employee_kpi = fields.Boolean(string="Chỉ tiêu cá nhân", default=False)
    job_standard = fields.Float(string="Định mức công việc chuyên môn")
    kpi_assign_month_item_id = fields.Many2one('kpi.assign.month.item', string='Chi tiết Bảng giao KPI', compute='_compute_kpi_assign_month_item_id', store=True)
    period_report_ids = fields.One2many('kpi.assign.employee.month.item.period.report', 'month_item_id', string="Chi tiết kì báo cáo")
    total_assign_amount_month = fields.Float(string="Tổng giá trị giao tháng", compute='_compute_total_assign_amount_month', store=True)
    
    @api.depends('kpi_employee_id.kpi_assign_id', 'kpi_id')
    def _compute_kpi_assign_month_item_id(self):
        for r in self:
            kpi_assign_month_item = r.kpi_employee_id.kpi_assign_id.item_ids.filtered(lambda item: item.kpi_id.id == r.kpi_id.id)
            if kpi_assign_month_item:
                r.kpi_assign_month_item_id = kpi_assign_month_item[0]
            else:
                r.kpi_assign_month_item_id = False
    
    @api.depends('period_report_ids.assign_amount')
    def _compute_total_assign_amount_month(self):
        for r in self:
            r.total_assign_amount_month = sum(r.period_report_ids.mapped('assign_amount'))
    
    @api.model
    def create(self, vals):
        res = super(KPIEmployeeMonthItem, self).create(vals)
        if res.kpi_assign_month_item_id.period_report_ids and not res.period_report_ids:
            update_vals = []
            for period in res.kpi_assign_month_item_id.period_report_ids:
                assign_amount = 0
                if res.kpi_id.kpi_type == 'qualitative':
                    assign_amount = period.amount
                update_vals.append((0, 0, {
                        'month_item_id': period.month_item_id.id,
                        'report_period_id': period.report_period_id.id,
                        'assign_amount': assign_amount
                    }))
            if update_vals:
                res.write({'period_report_ids': update_vals})
        return res
