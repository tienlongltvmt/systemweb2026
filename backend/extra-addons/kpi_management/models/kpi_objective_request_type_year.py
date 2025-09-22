# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeYear(models.Model):
    _name = 'kpi.objective.request.type.year'
    _rec_name = 'year_objective_code'
    _description = 'Mục tiêu năm theo Chức năng nhiệm vụ'

    kpi_objective_request_type_id = fields.Many2one(
        'kpi.objective.request.type', 'Mục tiêu theo chức năng nhiệm vụ')
    year_objective_code = fields.Char('Mã', required=True)
    year_objective_name = fields.Char('Tên', required=True)
    year = fields.Integer(string='Năm',
                          related='kpi_objective_request_type_id.year',
                          store=True)
    objective_month_ids = fields.One2many('kpi.objective.request.type.month',
                                          'kpi_objective_request_type_year_id',
                                          string="Danh sách mục tiêu tháng")
    applied_for_months = fields.Boolean(string='Đã áp dụng cho mục tiêu tháng',
                                        default=False)
    kpi_objective_id = fields.Many2one('kpi.objective', string='Mục tiêu',
                                       related='kpi_objective_request_type_id.kpi_objective_id',
                                       store=True)

    @api.constrains('year_objective_code')
    def _constrain_year_objective_code(self):
        for record in self:
            exist_record = self.search_count(
                [('year_objective_code', '=', record.year_objective_code),
                 ('year', '=', record.year),
                 ('kpi_objective_id', '=', record.kpi_objective_id.id),
                 ('id', '!=', record.id)])
            if exist_record > 0:
                raise ValidationError('Trùng mã mục tiêu năm!')

    def get_detail(self):
        objective_months = []
        for rec in self.objective_month_ids:
            objective_months.append(rec.get_detail())
        return {
            'id': self.id or 0,
            'year_objective_code': self.year_objective_code or '',
            'year_objective_name': self.year_objective_name or '',
            'year': self.year,
            'applied_for_months': self.applied_for_months,
            'objective_month_ids': objective_months,
        }

    # Sửa tên, mã: chỉ cho phép khi Mục tiêu ở trạng thái Đang soạn thảo
    def check_editable(self):
        return self.kpi_objective_request_type_id.kpi_objective_id.state == 'draft'

    def check_can_delete(self):
        can_delete = self.check_editable()
        if len(self.objective_month_ids.detail_ids.filtered(
                lambda d: not d.check_editable())) > 0:
            can_delete = False
        return can_delete

    # tạo sẵn 12 bản ghi mục tiêu năm tương ứng với 12 tháng
    def create_default_objective_month(self):
        months = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
        objective_month = []
        for month in months:
            objective_month.append({
                'kpi_objective_request_type_year_id': self.id,
                'month': month,
                'year': self.kpi_objective_request_type_id.kpi_objective_id.year,
            })
        self.env['kpi.objective.request.type.month'].create(objective_month)
