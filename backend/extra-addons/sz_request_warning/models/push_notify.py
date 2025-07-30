# Created by trananhdung on 16/12/2022
# -*- coding: utf-8 -*-

from odoo import models


class PushNotification(models.Model):
    _inherit = 'bas.push.noti'

    def _get_app_codes_by_type(self):
        """

        @return:
        """
        res = super()._get_app_codes_by_type()
        res['request'].extend(['warning_request_before_deadline', 'warning_request_over_deadline'])
        return res
