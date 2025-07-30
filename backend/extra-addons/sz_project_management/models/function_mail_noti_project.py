# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class ProjectManagementInherit(models.Model):
    _inherit = 'project.management'

    # Email
    def get_project_detail_url(self, base_url=False):
        """

        @return:
        """
        if base_url:
            return f'configmasterdata/view-project/{self.id}'
        frontend_url = self.env['ir.config_parameter'].get_param('web.base.fe_url')
        return f'{frontend_url}/configmasterdata/view-project/{self.id}'

    def get_email_from_for_notification_mail(self):
        return self.env['request.request'].get_email_from_for_notification_mail()

    def get_value_type_project(self):
        value_type = ''
        if self.type:
            value_type = dict(self._fields['type']._description_selection(self.env))[self.type]
        return value_type

    def get_person_in_charge_email_list(self):
        """ get email list of users """
        users = self.env['res.users']
        list_user = self.env['person.in.charge'].search([])
        for rec in list_user:
            users |= rec.user_id
        receiver_ids = ','.join([user.partner_id.email_formatted or '' for user in users])
        return receiver_ids

    # Noti
    def get_list_person_in_charge_for_notify_project(self):
        """

        @return:
        """
        users = self.env['res.users']
        list_user = self.env['person.in.charge'].search([])
        for rec in list_user:
            users |= rec.user_id

        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids
