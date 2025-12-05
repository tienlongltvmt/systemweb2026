# -*- coding:utf-8 -*-

from odoo import fields, models, api


class KPIMasterDataWorkingHoursStandard(models.Model):
    _name = 'kpi.masterdata.working.hours.standard'
    _rec_name = 'report_period_id'
    _description = 'Cấu hình thời gian làm việc tiêu chuẩn'

    report_period_id = fields.Many2one('kpi.masterdata.report.period',
                                       string='Kỳ báo cáo', required=True,
                                       index=True)
    monthly_period_id = fields.Many2one('kpi.masterdata.monthly.period',
                                        string='Kỳ kế hoạch', required=True,
                                        index=True)
    yearly_period_id = fields.Many2one('kpi.masterdata.yearly.period',
                                       string='Kỳ năm', required=True,
                                       index=True)
    start_date = fields.Date('Từ ngày', related='report_period_id.start_date')
    to_date = fields.Date('Đến ngày', related='report_period_id.to_date')
    working_hours_type = fields.Selection(
        selection=[('ew', 'EW'), ('ewh', 'EWH')],
        string='Loại thời gian làm việc', required=True)
    working_hours = fields.Float(string="Giờ làm việc", required=True)
    working_day = fields.Float(string="Số ngày làm việc", required=True)
    working_standard = fields.Float(string="Định mức chuẩn theo kỳ báo cáo",
                                    compute='_compute_working_standard',
                                    store=True)

    @api.depends('working_hours', 'working_day')
    def _compute_working_standard(self):
        for rec in self:
            working_standard = 0
            if rec.working_hours and rec.working_day:
                working_standard = rec.working_day * rec.working_hours * 60
            rec.working_standard = working_standard
