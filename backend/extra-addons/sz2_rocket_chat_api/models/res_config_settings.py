# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

from ast import literal_eval

from odoo import api, fields, models
from .constant import Constant


class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    rc_auth_token_url = fields.Char(string='RC Auth Token URL', config_parameter='sz2_rocket_chat_api.rc_auth_token_url', default=Constant.RC_AUTH_TOKEN_URL)
    rc_domain_url = fields.Char(string='RC Auth Token URL', config_parameter='sz2_rocket_chat_api.rc_domain_url', default=Constant.RC_DOMAIN_URL)
    rc_pat = fields.Char(string='RC Personal Access Token', config_parameter='sz2_rocket_chat_api.rc_pat', default=Constant.RC_PAT)
    rc_user_id = fields.Char(string='RC User ID', config_parameter='sz2_rocket_chat_api.rc_user_id', default=Constant.RC_USER_ID)

    @api.model
    def get_values(self):
        res = super(ResConfigSettings, self).get_values()
        ICPSudo = self.env['ir.config_parameter'].sudo()
        res.update(
            rc_auth_token_url=ICPSudo.get_param('sz2_rocket_chat_api.rc_auth_token_url', default=Constant.RC_AUTH_TOKEN_URL),
            rc_domain_url=ICPSudo.get_param('sz2_rocket_chat_api.rc_domain_url', default=Constant.RC_DOMAIN_URL),
            rc_pat=ICPSudo.get_param('sz2_rocket_chat_api.rc_pat', default=Constant.RC_PAT),
            rc_user_id=ICPSudo.get_param('sz2_rocket_chat_api.rc_user_id', default=Constant.RC_USER_ID),
        )
        return res

    def set_values(self):
        super(ResConfigSettings, self).set_values()
        self.env['ir.config_parameter'].sudo().set_param('sz2_rocket_chat_api.rc_auth_token_url', self.rc_auth_token_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_rocket_chat_api.rc_domain_url', self.rc_domain_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_rocket_chat_api.rc_pat', self.rc_pat)
        self.env['ir.config_parameter'].sudo().set_param('sz2_rocket_chat_api.rc_user_id', self.rc_user_id)
