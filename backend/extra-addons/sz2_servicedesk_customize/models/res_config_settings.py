# Created by trananhdung on 14/02/2022
# -*- coding: utf-8 -*-

from odoo import models, api, fields, _


class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    request_category_for_type_undefined_id = fields.Many2one(
        'request.category',
        config_parameter='sz2_servicedesk_customize.request_category_for_type_undefined_id')
