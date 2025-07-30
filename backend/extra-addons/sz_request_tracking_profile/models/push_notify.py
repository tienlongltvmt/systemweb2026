# -*- coding: utf-8 -*-

from odoo import models


class PushNotificationInherit(models.Model):
    _inherit = 'bas.push.noti'

    def _get_app_codes_by_type(self):
        """

        @return:
        """
        res = super()._get_app_codes_by_type()
        res['request'].extend(
            ['send_tracking_request_group', 'approved_one_step_tracking_request', 'approved_all_step_tracking_request',
             'refuse_tracking_request_group', 'send_check_request_cms', ])
        return res
