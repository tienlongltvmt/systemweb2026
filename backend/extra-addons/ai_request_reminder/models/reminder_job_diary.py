# -*- coding: utf-8 -*-

from odoo import models, fields, _
from odoo.exceptions import ValidationError


class ReminderJobDiary(models.Model):
    _name = "reminder.job.diary"
    _description = "Reminder Job Diary"
    _order = 'datetime desc'

    name = fields.Char(string='Tên')
    datetime = fields.Datetime(string='Ngày giờ')
    error_reason = fields.Char(string='Nguyên nhân lỗi')
    user_id = fields.Many2one('res.users', default=lambda self: self.env.user, string='Người gửi')
    receiver_ids = fields.Many2many('res.users', string='Email nhận')
    state = fields.Selection([('fail', 'Fail'), ('done', 'Success')], string='Trạng thái')
    status = fields.Text()
    receivers = fields.Text()
    mail_id = fields.Many2one('mail.mail')

    def action_re_send(self):
        if not self.mail_id:
            raise ValidationError('Nhật ký này không được gán với mail nào!')

        self.mail_id.mark_outgoing()
        self.mail_id.send()
