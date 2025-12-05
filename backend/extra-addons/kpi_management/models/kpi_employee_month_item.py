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
