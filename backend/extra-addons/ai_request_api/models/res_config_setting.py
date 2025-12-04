# -*- coding: utf-8 -*-
from odoo import models, fields, api


class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    qr_code_base_url = fields.Char(
        string='QR Code URL',
        config_parameter='ai_request_api.qr_code_base_url',
        help='URL for QR code generation'
    )

    @api.model
    def get_values(self):
        res = super(ResConfigSettings, self).get_values()
        params = self.env['ir.config_parameter'].sudo()
        res.update(
            qr_code_base_url=params.get_param('ai_request_api.qr_code_base_url', default='')
        )
        return res

    def set_values(self):
        super(ResConfigSettings, self).set_values()
        params = self.env['ir.config_parameter'].sudo()
        params.set_param('ai_request_api.qr_code_base_url', self.qr_code_base_url or '')