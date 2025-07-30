# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
import datetime
# TODO: Deprecated - Need to remove -OK

# Đã cmt init
class BasTimeRemind(models.Model):
    _name = 'bas.time.remind'
    _description = 'Cấu hình mốc thời gian nhắc nhở'

    request_id = fields.Many2one('request.request', string="Request", ondelete="cascade")
    number = fields.Integer(string="Number (%)")
    send_mail_manager = fields.Boolean(string="Send mail manager", default=False)
    condition = fields.Selection([
        ('not_start', 'Not start'),
        ('deadline_exceed', 'Deadline exceed'),
    ], string="Condition", default='not_start')
    time = fields.Datetime(string="Time")
    state = fields.Selection([
        ('waiting_send', 'Waiting send'),
        ('send', 'Send'),
        ('fail', 'Fail'),
        ('not_send', 'Not send'),
    ], string="State", default='waiting_send')

    # @api.model
    # def _send_mail_remind(self):
    #     # send notification
    #     remind_ids = self.search([('state', '=', 'waiting_send'), ('time', '<', datetime.datetime.now())])
    #     for remind in remind_ids:
    #         odoobot = self.env.ref('base.partner_root')
    #         if remind.send_mail_manager:
    #             email_to = (remind.request_id.created_by_id.employee_id.work_email or '') + ',' + (remind.request_id.user_id.work_email or '') + ',' \
    #                        + (remind.request_id.assign_department.manager_id.work_email or '')
    #             partner_ids = self.env['res.partner'].search(
    #                 [('id', 'in', (remind.request_id.created_by_id.partner_id.id, remind.request_id.user_id.partner_id.id,
    #                                remind.request_id.assign_department.manager_id.user_id.partner_id.id))]).ids
    #         else:
    #             email_to = (remind.request_id.created_by_id.employee_id.work_email or '') + ',' + (remind.request_id.user_id.work_email or '')
    #             partner_ids = self.env['res.partner'].search(
    #                 [('id', 'in', (remind.request_id.created_by_id.partner_id.id, remind.request_id.user_id.partner_id.id))]).ids
    #         remind.request_id.message_post(body=('Công việc số %s đã vượt quá %s hạn hoàn thành. Hạn hoàn thành của công việc là %s') % (
    #         remind.request_id.name, remind.number, remind.request_id.deadline_date),
    #                                      message_type='notification',
    #                                      # subtype_xmlid='mail.mt_note',
    #                                      author_id=odoobot.id,
    #                                      partner_ids=partner_ids)
    #         # send mail
    #         if remind.condition == 'not_start':
    #             if remind.request_id.type == 'cms':
    #                 menu_id = self.env.ref('generic_request.menu_request_type_view').id
    #             elif remind.request_id.type == 'service_desk':
    #                 menu_id = self.env.ref('generic_request.menu_request_type_service_desk_view').id
    #             else:
    #                 menu_id = self.env.ref('generic_request.menu_request_type_task_view').id
    #             url = self.env['ir.config_parameter'].sudo().get_param('web.base.url') + '/web#id=%s&model=request.request&menu_id=%s' % (remind.request_id.id, menu_id)
    #             mail_values = {
    #                 'email_to': email_to,
    #                 'subject': 'Mail nhắc nhở chưa bắt đầu công việc số: %s' % remind.request_id.name,
    #                 'body_html': ('Kính gửi anh chị, <br/>'
    #                               'Hệ thống thông báo công việc số: %s đã vượt quá: %s hạn hoàn thành. '
    #                               'Hạn hoàn thành của công việc là %s. <br/>'
    #                               'Thông tin chi tiết TẠI ĐÂY <a href=%s>đây</a>') %
    #                              (remind.request_id.name, remind.number, remind.request_id.deadline_date, url),
    #                 'notification': True,
    #                 'auto_delete': False,
    #             }
    #         else:
    #             mail_values = {
    #                 'email_to': email_to,
    #                 'subject': 'Mail nhắc nhở quá hạn hoàn thành công việc số: %s' % remind.request_id.name,
    #                 'body_html': ('Kính gửi anh chị, <br/>'
    #                               'Hệ thống thông báo công việc số: %s đã vượt quá: %s hạn hoàn thành. '
    #                               'Hạn hoàn thành của công việc là %s. <br/>'
    #                               'Thông tin chi tiết TẠI ĐÂY <a href=%s>đây</a>') %
    #                              (remind.request_id.name, remind.number, remind.request_id.deadline_date, url),
    #                 'notification': True,
    #                 'auto_delete': False,
    #             }
    #         mail = self.env['mail.mail'].sudo().create(mail_values)
    #         mail.send()
    #         if mail.state == 'sent':
    #             remind.state = 'send'
    #         elif mail.state == 'exception':
    #             remind.state = 'fail'
    #     return True
