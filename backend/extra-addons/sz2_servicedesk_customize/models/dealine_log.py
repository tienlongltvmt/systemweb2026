# -*- coding: utf-8 -*-

from datetime import timedelta
from odoo import models, fields, api, _


class DeadlineLog(models.Model):
    _name = 'deadline.log'
    _description = 'Deadline Log'

    name = fields.Text(string='Reason for change')
    request_id = fields.Many2one('request.request')
    warn_date = fields.Datetime(string='Warn Date')
    deadline_date = fields.Datetime(string='New Deadline', required=True)
    old_deadline_date = fields.Datetime(string='Old Deadline', required=False)
    user_id = fields.Many2one('res.users', string='Proponent', required=True)
    app_user_id = fields.Many2one('res.users', string='Approver')
    state = fields.Selection([
        ('offer', 'Chờ phê duyệt'),
        ('app', 'Đã phê duyệt'),
        ('refuse', 'Từ chối'),
        ('cancel', 'Hủy')
    ], string='Status', default='offer')
    reason_reject = fields.Char(string="Lý do từ chối")
    request_sla = fields.Float(string="SLA Yêu cầu", compute='_compute_sla')
    recommend_sla = fields.Float(string="SLA Điều chỉnh", compute='_compute_sla')
    recommend_date = fields.Datetime(string='Ngày đề xuất')

    @api.depends('request_id.bas_from_date', 'deadline_date', 'old_deadline_date')
    def _compute_sla(self):
        for rec in self:
            if not rec.request_id or not rec.request_id.bas_from_date:
                rec.request_sla = False
                rec.recommend_sla = False
                continue

            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
            resource_calendar = self.env['kind.line.tag.line'].search([], limit=1).sla_calendar_id

            rec.request_sla = resource_calendar.compute_working_time(
                rec.request_id.bas_from_date + timedelta(hours=diff_hour),
                rec.old_deadline_date + timedelta(hours=diff_hour)) if rec.old_deadline_date else 0
            rec.recommend_sla = resource_calendar.compute_working_time(
                rec.request_id.bas_from_date + timedelta(hours=diff_hour),
                rec.deadline_date + timedelta(hours=diff_hour))

    def action_approve(self):
        """

        @return:
        """
        self.ensure_one()
        self.write({
            'state': 'app',
            'app_user_id': self.env.user.id
        })

        update_request_vals = {
            'deadline_date': self.deadline_date
        }
        if self.warn_date:
            update_request_vals.update(bas_sla_warn_date=self.warn_date)

        request = self.request_id
        request.write(update_request_vals)

        # Adjust sla for affected requests
        if request.parent_id.id:
            request._correct_sla_for_affected_request()

    def action_refuse(self, reason_reject):
        """

        @param reason_reject:
        @return:
        """
        for r in self:
            r.write({
                'state': 'refuse',
                'reason_reject': reason_reject,
                'app_user_id': self.env.user.id
            })
            r.request_id.reason_reject_sla = reason_reject

    def action_cancel(self):
        for rec in self:
            rec.write({
                'state': 'cancel',
            })
