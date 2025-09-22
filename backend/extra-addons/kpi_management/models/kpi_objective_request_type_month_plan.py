# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KpiObjectiveRequestTypeMonthPlan(models.Model):
    _name = 'kpi.objective.request.type.month.plan'
    _rec_name = 'version'
    _description = 'Kế hoạch công việc tháng'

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
                             string=_('Tháng'))
    year = fields.Integer(string='Năm')
    old_version_id = fields.Many2one('kpi.objective.request.type.month.plan',
                                     'Phiên bản cũ')
    version = fields.Char(string='Version')
    department_id = fields.Many2one('hr.department', 'Đơn vị', required=True)
    state = fields.Selection(selection=[('draft', _('Đang soạn thảo')),
                                        ('wait', _('Chờ duyệt')),
                                        ('active', _('Hiệu lực')),
                                        ('inactive', _('Hết hiệu lực'))],
                             string=_('Trạng thái'), compute='_compute_state',
                             store=True)
    request_ids = fields.One2many('request.request',
                                  'kpi_objective_month_plan_id',
                                  string="Tờ trình")
    relation_plan_task_ids = fields.One2many(
        'kpi.objective.request.type.month.plan.relation',
        'plan_id', string="Danh sách mục tiêu tháng")

    @api.depends('request_ids', 'request_ids.status')
    def _compute_state(self):
        for rec in self:
            state = 'draft'
            if rec.request_ids:
                state = 'wait'
                if rec.request_ids[0].status in ['flag_cancel', 'refuse_done',
                                                 'flag_reject']:
                    state = 'inactive'
                elif rec.request_ids[0].status in ['closed']:
                    state = 'active'
            rec.sudo().state = state
