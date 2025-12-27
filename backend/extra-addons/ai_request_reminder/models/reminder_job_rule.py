# -*- coding: utf-8 -*-

from odoo import models, api, fields, _
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
from odoo.exceptions import ValidationError


class ReminderJobRule(models.Model):
    _name = "reminder.job.rule"
    _description = "Reminder Job Rule"

    name = fields.Char('Tên')
    code = fields.Char('Mã')
    work_type = fields.Many2many('request.category', string='Lọai công việc')
    active = fields.Boolean('Hiệu lực', default=True)
    reminder_criteria = fields.Selection([('time', 'Thời gian'), ('time_percent', '% Thời gian quá hạn')], 'Tiêu chí nhắc hạn')
    reminder_time = fields.Selection([('before_deadline', 'Trước khi đến hạn'), ('after_deadline', 'Sau khi đến hạn')], 'Thời gian nhắc hạn')
    unit = fields.Selection([('hours', 'Giờ'), ('days', 'Ngày'), ('weeks', 'Tuần'), ('months', 'Tháng')], 'Đơn vị')
    from_date = fields.Char('Từ')
    to_date = fields.Char('Đến')
    notification_form = fields.Selection([('email', 'Email'), ('notification', 'Notification'), ('both', 'Email & Notification')], 'Hình thức thông báo', default='both')
    email_sent = fields.Char('Email gửi')
    objects_text = fields.Char(compute='_compute_objects_name', store=True)
    receiver_obj_ids = fields.Many2many('reminder.job.object', 'reminder_job_rule_reminder_job_object_rel', string='Đối tượng nhận')
    receiver_ids = fields.Many2many('res.users', string='Người nhận')
    department_ids = fields.Many2many('hr.department', string='Phòng ban')
    group_ids = fields.Many2many('res.groups', string='Nhóm quyền', domain="[('is_systemz', '=', True)]")
    notification_content = fields.Char('Nội dung Notifications')
    notification_body_html = fields.Text('Body HTML')
    is_others = fields.Boolean()
    is_departments = fields.Boolean()
    is_groups = fields.Boolean()

    @api.depends('receiver_obj_ids')
    def _compute_objects_name(self):
        for rec in self:
            rec.objects_text = False
            list_object = []
            for obj in rec.receiver_obj_ids:
                list_object.append(obj.name)
            rec.objects_text = list_object

    @api.onchange('objects_text')
    def _compute_receivers(self):
        if 'other_ids' in self.objects_text:
            self.is_others = True
        else:
            self.is_others = False

        if 'group_ids' in self.objects_text:
            self.is_groups = True
        else:
            self.is_groups = False

        if 'department_ids' in self.objects_text:
            self.is_departments = True
        else:
            self.is_departments = False

    def change_receiver_obj(self):
        if 'personal' in self.receiver_obj_ids.mapped('name'):
            domain = [('model', '=', 'request.request')]
            bas_type = 'reminder_person'
        else:
            domain = [('model', '=', 'res.users')]
            bas_type = 'reminder_group'

        model = self.env['ir.model'].search(domain)
        model_id = model.id

        return model_id, bas_type

    def compute_email_to(self):
        list_receiver_ids = []
        if self.department_ids:
            mail_receivers = self.env['hr.employee'].search([('department_id', 'in', self.department_ids.ids)]).mapped(
                'work_email')
            for rec in mail_receivers:
                list_receiver_ids.append(rec)

        if self.group_ids:
            mail_receivers = self.group_ids.users.mapped('email')
            for rec in mail_receivers:
                list_receiver_ids.append(rec)

        if self.receiver_ids:
            mail_receivers = self.receiver_ids.mapped('email_formatted')
            for rec in mail_receivers:
                list_receiver_ids.append(rec)

        mail_receivers = ', '.join(set(list_receiver_ids))

        return mail_receivers

    @api.model
    def create(self, vals):
        res = super(ReminderJobRule, self).create(vals)

        mail_template = self.env['mail.template']

        model_id, bas_type = res.change_receiver_obj()
        mail_receivers = self.compute_email_to()

        for rec in range(0, 2):
            vals = {
                'name': res.name,
                'model_id': model_id,
                'is_noti': rec,
                'rule_id': res.id,
                'lang': '${object.partner_id.lang}',
                'bas_type': bas_type,
                'email_from': res.email_sent,
                'email_to': mail_receivers,
                'subject': res.notification_content,
                'body_html': res.notification_body_html
            }

            mail_template.create(vals)

        if res.notification_form == 'notification':
            domain = [('is_noti', '=', False), ('rule_id', '=', res.id)]
            templates = mail_template.search(domain)
            templates.write({'is_unactive': True})
        elif res.notification_form == 'email':
            domain = [('is_noti', '=', True), ('rule_id', '=', res.id)]
            templates = mail_template.search(domain)
            templates.write({'is_unactive': True})
        else:
            domain = [('rule_id', '=', res.id)]
            templates = mail_template.search(domain)
            templates.write({'is_unactive': False})

        return res

    def write(self, vals):
        res = super(ReminderJobRule, self).write(vals)
        templates = self.env['mail.template'].search([('rule_id', '=', self.id)])

        if 'name' in vals:
            templates.write({'name': self.name})

        if 'email_sent' in vals:
            templates.write({'email_from': self.email_sent})

        if 'receiver_obj_ids' in vals:
            model_id, bas_type = self.change_receiver_obj()
            mail_receivers = self.compute_email_to()

            templates.write({'model_id': model_id})
            templates.write({'email_to': mail_receivers})
            templates.write({'bas_type': bas_type})

        if 'notification_content' in vals:
            templates.write({'subject': self.notification_content})

        if 'notification_body_html' in vals:
            templates.write({'body_html': self.notification_body_html})

        if 'department_ids' or 'group_ids' or 'other_ids' in vals:
            mail_receivers = self.compute_email_to()
            templates.write({'email_to': mail_receivers})

        if 'notification_form' in vals:
            domain = [('rule_id', '=', self.id)]
            templates = self.env['mail.template'].search(domain)
            templates.write({'is_unactive': False})

            if self.notification_form == 'notification':
                domain = [('is_noti', '=', False), ('rule_id', '=', self.id)]
                templates = self.env['mail.template'].search(domain)
                templates.write({'is_unactive': True})
            elif self.notification_form == 'email':
                domain = [('is_noti', '=', True), ('rule_id', '=', self.id)]
                templates = self.env['mail.template'].search(domain)
                templates.write({'is_unactive': True})

        return res

    def get_all_overdue_task(self):
        today = datetime.now()
        domain = [
            ('parent_id', '!=', False), ('deadline_date', '<', today),
            ('stage_id.code', 'in', ['BD', 'TT'])
        ]
        tasks = self.env['request.request'].search(domain)
        return tasks

    def get_all_neardue_task(self):
        today = datetime.now()
        domain = [
            ('parent_id', '!=', False), ('stage_id.code', '=', 'TT'),
            ('deadline_date', '>', today)
        ]
        tasks = self.env['request.request'].search(domain)
        return tasks

    def cron_check_reminder_job(self):
        overdue_tasks = self.get_all_overdue_task()
        neardue_tasks = self.get_all_neardue_task()

        try:
            if neardue_tasks:
                self.check_overdue_tasks_reminder_rules(neardue_tasks, type='before_dl')

            if overdue_tasks:
                self.check_overdue_tasks_reminder_rules(overdue_tasks, type='after_dl')
        except Exception as e:
            raise ValidationError(e)

    def check_valid_record(self, rule, task):
        today = datetime.now()
        deadline_task = task.deadline_date

        if not deadline_task:
            return False

        rdelta = relativedelta(today, deadline_task)
        no_of_hours = rdelta.hours if rdelta.hours else 0
        no_of_days = rdelta.days if rdelta.days else 0
        no_of_weeks = no_of_days // 7
        no_of_months = rdelta.months if rdelta.months else 0

        if rule.unit == 'hours':
            time = no_of_hours
        elif rule.unit == 'days':
            time = no_of_days
        elif rule.unit == 'weeks':
            time = no_of_weeks
        else:
            time = no_of_months

        if int(rule.from_date) < abs(time) < int(rule.to_date):
            if rule.work_type:
                rule_work_type = rule.work_type.ids
                task_work_type = task.category_id.id
                if task_work_type in rule_work_type:
                    return True
                return False

            return True
        return False

    def check_send_type(self, rules):
        res = {'person': [], 'groups': []}
        for rec in rules:
            if 'personal' in rec.receiver_obj_ids.mapped('name'):
                res['person'].append(rec)
            elif 'superior_management' or 'department_ids' or 'group_ids' or 'other_ids' in rec.receiver_obj_ids.mapped('name'):
                res['groups'].append(rec)

        return res

    def filter_tasks_by_rule(self, tasks, rules):
        res = {}
        for rule in rules:
            for task in tasks:
                valid = self.check_valid_record(rule, task)
                if not valid:
                    continue

                if rule not in res.keys():
                    res[rule] = []
                res[rule].append(task)

        return res

    def get_dl_rule(self, type):
        if type == 'after_dl':
            domain = [
                ('active', '=', True), ('reminder_time', '=', 'after_deadline')
            ]
        else:
            domain = [
                ('active', '=', True), ('reminder_time', '=', 'before_deadline')
            ]
        rules = self.env['reminder.job.rule'].search(domain)
        return rules

    def check_overdue_tasks_reminder_rules(self, tasks, type):
        self.env.context['z_send'] = True

        if type == 'before_dl':
            rules = self.get_dl_rule(type='before_dl')
        else:
            rules = self.get_dl_rule(type='after_dl')

        rule_type = self.check_send_type(rules)

        if rule_type['person']:
            for rule in rule_type['person']:
                result = self.filter_tasks_by_rule(tasks, rule)
                for key in result.keys():
                    records = result[key]
                    for rec in records:
                        self.env['bas.push.noti'].action_push_noti('reminder_person', rec.id, False, key.id)

        if rule_type['groups']:
            user_task_dict = {}
            for rec in tasks:
                user_id = rec.user_id
                if user_id not in user_task_dict.keys():
                    user_task_dict[user_id] = []
                user_task_dict[user_id].append(rec)

            for rule in rule_type['groups']:
                for key in user_task_dict.keys():
                    result = self.filter_tasks_by_rule(user_task_dict[key], rule)
                    if not result:
                        continue
                    task_ids = []
                    tasks = result[rule]
                    for task in tasks:
                        task_ids.append(task.id)

                    user = self.env['res.users'].browse(key.id)
                    user.task_ids = [(6, False, task_ids)]

                    self.env['bas.push.noti'].action_push_noti('reminder_group', key.id, False, rule.id)
                    user.task_ids = False


class ReminderJobObject(models.Model):
    _name = "reminder.job.object"
    _description = "Reminder Job Object"
    _rec_name = 'original_name'

    original_name = fields.Char()
    name = fields.Char()
