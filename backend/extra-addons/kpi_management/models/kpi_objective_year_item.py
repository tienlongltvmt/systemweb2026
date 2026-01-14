# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveYearItem(models.Model):
    _name = 'kpi.objective.year.item'
    _rec_name = 'year_objective_code'
    _description = 'Mục tiêu năm'

    kpi_objective_year_main_id = fields.Many2one(
        'kpi.objective.year.main', 'Mục tiêu')
    service_id = fields.Many2one('generic.service', string='Nhóm chức năng')
    type_id = fields.Many2one(
        'request.type', 'Chức năng nhiệm vụ')
    year_objective_code = fields.Char('Mã', required=True)
    year_objective_name = fields.Char('Tên', required=True)
    expect_result = fields.Char('Kết quả cần đạt được')
    ratio = fields.Float('Tỷ trọng')
    applied_for_months = fields.Boolean(string='Đã áp dụng cho mục tiêu tháng',
                                        default=False)
    objective_month_item_ids = fields.One2many('kpi.objective.year.month.item',
                                               'kpi_objective_year_item_id',
                                               string="Mục tiêu cụ thể của tháng")

    @api.constrains('year_objective_code')
    def _constrain_year_objective_code(self):
        for record in self:
            exist_record = self.search_count(
                [('year_objective_code', '=', record.year_objective_code),
                 ('kpi_objective_year_main_id', '=',
                  record.kpi_objective_year_main_id.id),
                 ('id', '!=', record.id)])
            if exist_record > 0:
                raise ValidationError('Trùng mã mục tiêu năm!')

    def check_editable(self):
        return self.kpi_objective_year_main_id.state == 'draft'

    def check_can_delete(self):
        can_delete = self.check_editable()
        if len(self.objective_month_item_ids.filtered(
                lambda d: not d.check_editable())) > 0:
            can_delete = False
        return can_delete
