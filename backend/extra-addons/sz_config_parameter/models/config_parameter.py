# Created by trananhdung on 08/12/2022
# -*- coding: utf-8 -*-

from odoo import models, api, fields, _
from odoo.tools import ormcache
import os


class IrConfigParameter(models.Model):
    _inherit = 'ir.config_parameter'

    environment_variable = fields.Boolean(string=_('Environment Variable'), default=False)

    @api.model
    @ormcache('self.env.uid', 'self.env.su', 'key')
    def _get_param(self, key):
        """
        Checking for param using system env variable
        @param key:
        @return:
        """
        params = self.search([('key', '=', key)], limit=1)
        if params.ids:
            value = params.value
            if params.environment_variable and not self.env.context.get('module', False):
                value = os.environ.get(value, None)
        else:
            value = None
        return value
