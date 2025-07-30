# -*- coding: utf-8 -*-

from odoo import models


class PushNotificationInherit(models.Model):
    _inherit = 'bas.push.noti'

    def _get_app_codes_by_type(self):
        """

        @return:
        """
        res = super()._get_app_codes_by_type()
        res['request'].extend(['add_action_reason'])
        return res
