# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeMonthDetail(models.Model):
    _name = 'kpi.objective.request.type.month.detail'
    _rec_name = 'month_objective_code'
    _description = 'Mục tiêu của Mục tiêu tháng'

    kpi_objective_request_type_month_id = fields.Many2one(
        'kpi.objective.request.type.month', 'Mục tiêu tháng của mục tiêu năm')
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
    year = fields.Integer(string='Năm',
                          related='kpi_objective_request_type_month_id.year',
                          store=True)
    kpi_objective_id = fields.Many2one('kpi.objective', string='Mục tiêu',
                                       related='kpi_objective_request_type_month_id.kpi_objective_request_type_year_id.kpi_objective_request_type_id.kpi_objective_id',
                                       store=True)

    @api.constrains('month_objective_code')
    def _constrain_month_objective_code(self):
        for record in self:
            exist_record = self.search_count(
                [('month_objective_code', '=', record.month_objective_code),
                 ('year', '=', record.year), ('month', '=', record.month),
                 ('kpi_objective_id', '=', record.kpi_objective_id.id),
                 ('id', '!=', record.id)])
            if exist_record > 0:
                raise ValidationError('Trùng mã mục tiêu tháng!')

    def get_detail(self):
        return {
            'id': self.id or 0,
            'month_objective_code': self.month_objective_code or '',
            'month_objective_name': self.month_objective_name or '',
            'month': self.month or '',
            'year': self.year,
        }

    def _get_kpi_objective_id(self):
        return self.kpi_objective_request_type_month_id.kpi_objective_request_type_year_id.kpi_objective_request_type_id.kpi_objective_id

    # dùng để check quyền sửa xóa (điều kiện: Mục tiêu ở trạng thái nháp + ko phải ở quá khứ)
    def check_editable(self):
        editable = True
        current_month = fields.Date.today().month
        current_year = fields.Date.today().year
        kpi_objective_id = self._get_kpi_objective_id()
        if self.year < current_year or (current_year == current_year and int(
                self.month) < current_month) or kpi_objective_id.state != 'draft':
            editable = False
        return editable

    def check_can_delete(self):
        can_delete = self.check_editable()
        return can_delete
