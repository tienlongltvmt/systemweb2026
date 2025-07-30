# Created by trananhdung on 17/01/2023
# -*- coding: utf-8 -*-

from odoo import models


class BasPushNoti(models.Model):
    _inherit = 'bas.push.noti'

    def _get_allowed_users_for_notification(self, user_ids, app_code=None, action_type=None):
        """
        
        @param user_ids: 
        @param app_code: 
        @param action_type: 
        @return: 
        """
        user_ids = super()._get_allowed_users_for_notification(user_ids, app_code, action_type)
        config_model = self.env['systemz.user.settings']
        setting = self.env['systemz.settings'].search([('type', '=', 'notification'),
                                                     ('application_id.code', '=', app_code)],
                                                    limit=1)
        allowed_users = []
        for user_id in user_ids:
            user_setting = config_model.search([('user_id', '=', user_id),
                                                ('setting_id', '=', setting.id)], limit=1)
            if user_setting.id:
                if user_setting.value == 'True':
                    allowed_users.append(user_id)
            elif setting.default_value == 'True':
                allowed_users.append(user_id)

        return allowed_users
