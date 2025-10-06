# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveYearMonthItem(models.Model):
    _name = 'kpi.objective.year.month.item'
    _rec_name = 'month_objective_code'
    _description = 'Mục tiêu cụ thể trong tháng'

    kpi_objective_year_month_main_id = fields.Many2one(
        'kpi.objective.year.month.main', 'Mục tiêu tháng')
    kpi_objective_year_item_id = fields.Many2one(
        'kpi.objective.year.item', 'Mục tiêu năm')
    month_objective_code = fields.Char('Mã', required=True)
    month_objective_name = fields.Char('Tên', required=True)
    month = fields.Selection(selection=[('1', _('Tháng 1')),
                                        ('2', _('Tháng 2')),
                                        ('3', _('Tháng 3')),
                                        ('4', _('Tháng 4')),
                                        ('5', _('Tháng 5')),
                                        ('6', _('Tháng 6')),
                                        ('7', _('Tháng 7')),
                                        ('8', _('Tháng 8')),
                                        ('9', _('Tháng 9')),
                                        ('10', _('Tháng 10')),
                                        ('11', _('Tháng 11')),
                                        ('12', _('Tháng 12')), ],
                             string=_('Tháng'), required=True)
    plan_item_ids = fields.One2many('kpi.plan.month.item', 'objective_month_item_id')

    # điều kiện sửa/xóa: Mục tiêu ở trạng thái nháp + ko phải ở quá khứ
    def check_editable(self):
        editable = True
        current_month = fields.Date.today().month
        current_year = fields.Date.today().year
        objective_year_main = self.kpi_objective_year_item_id.kpi_objective_year_main_id
        if objective_year_main.year < current_year or (
                objective_year_main.year == current_year and int(
                self.month) < current_month) or objective_year_main.state != 'draft':
            editable = False
        return editable

    def check_can_delete(self):
        can_delete = self.check_editable()
        return can_delete
