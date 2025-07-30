# -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import UserError, AccessError, ValidationError, Warning
import collections
import pytz
import calendar


class WizardUpdateDeadline(models.TransientModel):
    _name = 'wizard.update.deadline'
    _description = 'Wizard Update Deadline'

    request_id = fields.Many2one('request.request', required=True)
    deadline_date = fields.Datetime(string='Deadline', required=True)
    warn_date = fields.Datetime(string='Warn Date')
    name = fields.Text(string='Reason for change', required=True)

    def action_offer(self):
        deadline_log_obj = self.env['deadline.log']
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        for r in self:
            if r.deadline_date and r.warn_date:
                if r.warn_date > r.deadline_date:
                    raise ValidationError(_('Ngày cảnh báo không được phép lớn hơn ngày deadline!'))
            vals = {
                'request_id': r.request_id.id,
                'old_deadline_date': r.request_id.deadline_date,
                'deadline_date': r.deadline_date,
                'user_id': self.env.user.id,
                'warn_date': r.warn_date,
                'name': r.name,
            }
            deadline_log_obj.create(vals)
            # tao thong bao khi tạo request cho người thực hiện và người chủ trì cv
            # neus ng dung nhan thong bao = email thi tao them thong bao = noti
            partner_ids = []
            if r.request_id.sudo().s_user_id and r.request_id.sudo().s_user_id.notification_type == 'email':
                partner_ids.append(r.request_id.sudo().s_user_id.mapped('partner_id'))
            if r.request_id.sudo().user_id and r.request_id.sudo().user_id.notification_type == 'email':
                partner_ids.append(r.request_id.sudo().user_id.mapped('partner_id'))
            for partner in partner_ids:
                deadline_date = r.request_id.deadline_date
                if deadline_date:
                    deadline_date += timedelta(hours=diff_hour)
                else:
                    deadline_date = ''
                deadline_date1 = r.deadline_date
                if deadline_date1:
                    deadline_date1 += timedelta(hours=diff_hour)
                else:
                    deadline_date1 = ''
                # msg_id = r.request_id.message_post(
                #     body=('Kính gửi anh chị, <br/>'
                #           'Yêu cầu: <a href=%s>%s</a> đề xuất thay đổi từ deadline cũ: %s sang deadline mới: %s.') % (r.request_id.get_mail_url(), r.request_id.name, deadline_date, deadline_date1),
                #     message_type='notification'
                # )
                # notif_create_values = [{
                #     'mail_message_id': msg_id.id,
                #     'res_partner_id': partner.id,
                #     'notification_type': 'inbox',
                #     'notification_status': 'sent',
                # }]
                # self.env['mail.notification'].sudo().create(notif_create_values)

    # def action_confirm(self):
    #     self.ensure_one()
    #     tz = self._context.get('tz') or 'UTC'
    #     local_time = pytz.timezone(tz)
    #     diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
    #
    #     def get_hour_minute(time):
    #         "convert float thanh gio va phut"
    #         res = list()
    #         for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
    #             res.append(int(i))
    #         return res
    #
    #     request_id = self.request_id
    #     if not request_id.child_ids:
    #         request_id.deadline_date = self.deadline_date
    #         request_id.bas_sla_warn_date = self.warn_date
    #         real_deadline_date = self.deadline_date + timedelta(hours=diff_hour)
    #         real_warn_date = self.warn_date + timedelta(hours=diff_hour)
    #         if request_id.parent_id:
    #             def compare(x, y):
    #                 return collections.Counter(x) == collections.Counter(y)
    #             list_tag_line_id = list()
    #             list_step = list()
    #             data = dict()
    #             list_task = list()
    #             for task in request_id.parent_id.child_ids.sorted(lambda t: int(t.tag_id.step)):
    #                 tag_line_ids = task.type_id.sla_rule_ids.mapped('line_ids').filtered(lambda l: l.department_id == task.assign_department)
    #                 if tag_line_ids:
    #                     if task.attribute_value_ids:
    #                         tag_line_ids = tag_line_ids.filtered(lambda l: compare(l.attr_value_ids.ids, task.attribute_value_ids.ids))
    #                     else:
    #                         tag_line_ids = tag_line_ids.filtered(lambda l: not l.attr_value_ids)
    #                     if tag_line_ids:
    #                         tag_line_ids = tag_line_ids[0].tag_line_ids.filtered(lambda l: l.default_urgency == task.default_urgency or l.default_urgency == '0')
    #                         if tag_line_ids:
    #                             data[tag_line_ids[0]] = task
    #                             if not list_step:
    #                                 list_tag_line_id.append([tag_line_ids[0]])
    #                                 list_step.append(task.tag_id.step)
    #                                 list_task.append([task])
    #                             else:
    #                                 if task.tag_id.step == list_step[-1]:
    #                                     list_tag_line_id[-1].append(tag_line_ids[0])
    #                                     list_task[-1].append(task)
    #                                 else:
    #                                     list_tag_line_id.append([tag_line_ids[0]])
    #                                     list_step.append(task.tag_id.step)
    #                                     list_task.append([task])
    #
    #             n = 0
    #             list_deadline = list()
    #             list_warn_date = list()
    #             new_dateline_date = new_warn_date = False
    #             k = 0
    #             for list_line in list_tag_line_id:
    #                 for i in list_line:
    #                     if data[i] == request_id:
    #                         # check xem ngay truyen vao co nho hon ngay lon nhat cua task trc do k
    #                         if n > 1:
    #                             k = n
    #                             list_dateline_date_before = list()
    #                             list_warn_date_before = list()
    #                             for j in list_tag_line_id[n-1]:
    #                                 if data[j].deadline_date:
    #                                     list_dateline_date_before.append(data[j].deadline_date)
    #                                 if data[j].bas_sla_warn_date:
    #                                     list_warn_date_before.append(data[j].bas_sla_warn_date)
    #                             if list_dateline_date_before:
    #                                 if self.deadline_date < max(list_dateline_date_before):
    #                                     raise ValidationError(_('The new deadline cannot be less than the maximum deadline of the previous task'))
    #                             if list_warn_date_before:
    #                                 if self.warn_date < max(list_warn_date_before):
    #                                     raise ValidationError(_('The new warn date cannot be less than the maximum warn date of the previous task'))
    #                         if data[i].deadline_date:
    #                             list_deadline.append(data[i].deadline_date)
    #                         if data[i].bas_sla_warn_date:
    #                             list_warn_date.append(data[i].bas_sla_warn_date)
    #
    #                 n += 1
    #             if list_deadline:
    #                 if max(list_deadline) <= self.deadline_date:
    #                     new_dateline_date = self.deadline_date
    #                 # else:
    #                 #     new_dateline_date = max(list_deadline)
    #
    #             if list_warn_date:
    #                 if max(list_warn_date) <= self.warn_date:
    #                     new_warn_date = self.warn_date
    #                 # else:
    #                 #     new_warn_date = max(list_warn_date)
    #
    #             if not k:
    #                 if new_dateline_date:
    #                     request_id.parent_id.deadline_date = new_dateline_date
    #                 if new_warn_date:
    #                     request_id.parent_id.bas_sla_warn_date = new_warn_date
    #
    #             else:
    #                 if new_dateline_date or new_warn_date:
    #                     deadline_date1 = warn_date1 = False
    #                     for list_line in list_tag_line_id[k:]:
    #                         list_deadline = [real_deadline_date]
    #                         list_warn_date = [real_warn_date]
    #                         for i in list_line:
    #                             if data[i] != request_id:
    #                                 deadline_date = i._get_deadline_date(new_dateline_date)
    #                                 warn_date = i._get_deadline_date(new_warn_date, type='warn')
    #                                 if deadline_date:
    #                                     # data[i].deadline_date = deadline_date - timedelta(hours=7)
    #                                     data[i].deadline_date = (deadline_date.replace(tzinfo=local_time)).astimezone(pytz.utc).replace(tzinfo=None)
    #                                     list_deadline.append(deadline_date)
    #                                 if warn_date:
    #                                     # data[i].bas_sla_warn_date = warn_date - timedelta(hours=7)
    #                                     data[i].bas_sla_warn_date = (warn_date.replace(tzinfo=local_time)).astimezone(pytz.utc).replace(tzinfo=None)
    #                                     list_warn_date.append(warn_date)
    #                         if list_deadline:
    #                             new_dateline_date = max(list_deadline)
    #                             deadline_date1 = new_dateline_date
    #                             # 18h
    #                             a = new_dateline_date.replace(hour=18, minute=0, second=0, microsecond=0)
    #                             # 8h sang ngay hom sau
    #                             b = (new_dateline_date + timedelta(days=1)).replace(hour=8, minute=0, second=0, microsecond=0)
    #                             if a < new_dateline_date < b:
    #                                 new_dateline_date = b
    #                         if list_warn_date:
    #                             new_warn_date = max(list_warn_date)
    #                             warn_date1 = new_warn_date
    #                             # 18h
    #                             a = new_warn_date.replace(hour=18, minute=0, second=0, microsecond=0)
    #                             # 8h sang ngay hom sau
    #                             b = (new_warn_date + timedelta(days=1)).replace(hour=8, minute=0, second=0, microsecond=0)
    #                             if a < new_warn_date < b:
    #                                 new_warn_date = b
    #                     # request_id.parent_id.deadline_date = deadline_date1 - timedelta(hours=7)
    #                     # request_id.parent_id.bas_sla_warn_date = warn_date1 - timedelta(hours=7)
    #                     if deadline_date1:
    #                         request_id.parent_id.deadline_date = deadline_date1 - timedelta(hours=diff_hour)
    #                     if warn_date1:
    #                         request_id.parent_id.bas_sla_warn_date = warn_date1 - timedelta(hours=diff_hour)
