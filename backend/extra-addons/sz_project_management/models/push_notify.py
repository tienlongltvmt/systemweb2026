# -*- coding: utf-8 -*-

from odoo import models


class PushNotificationInherit(models.Model):
    _inherit = 'bas.push.noti'

    def _get_app_codes_by_type(self):
        """

        @return:
        """
        res = super()._get_app_codes_by_type()
        res['configmasterdata'].extend(['create_project_management', 'update_project_management',
                                        'active_project_management', 'inactive_project_management'])
        return res
