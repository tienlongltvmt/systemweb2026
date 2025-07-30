# -*- coding: utf-8 -*-

from odoo import api, models


class IrConfigParameter(models.Model):
    _inherit = 'ir.config_parameter'

    def check_limit_records_response(self, limit_number):
        """

        :param limit_number:
        :return: True if limit_number <= limit_config
        """
        limit_config = self.sudo().get_param('limit_number_records_response_by_request')
        if not limit_config:
            return True
        return bool(limit_number <= int(limit_config))
