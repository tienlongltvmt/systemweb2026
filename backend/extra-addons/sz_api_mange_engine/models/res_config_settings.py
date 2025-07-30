# -*- coding: utf-8 -*-

from odoo import api, fields, models, _


class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    url_server = fields.Char("Url server config", default='https://sz-dev.systemzlabs.tech')
    #   config thông tin connect api sdp
    sdp_url = fields.Char("Url")
    sdp_client_id = fields.Char("Client ID")
    sdp_client_secret = fields.Char("Client Secret")
    sdp_generate_code = fields.Char("Generate Code")
    sdp_token = fields.Char("Token")
    sdp_refresh_token = fields.Char("Refresh Token")
    sdp_api_endpoint = fields.Char("Api endpoint")
    sdp_assign_department = fields.Char("Đơn vị thực hiện")
    sdp_date_valid_token = fields.Datetime("Thời hạn sử dụng token", default=fields.Datetime.now)

    @api.model
    def get_values(self):
        res = super(ResConfigSettings, self).get_values()
        res['url_server'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.url_server', default=self.sdp_url)
        res['sdp_url'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_url', default=self.sdp_url)
        res['sdp_client_id'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_client_id', default=self.sdp_client_id)
        res['sdp_client_secret'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_client_secret', default=self.sdp_client_secret)
        res['sdp_generate_code'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_generate_code', default=self.sdp_generate_code)
        res['sdp_token'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_token', default=self.sdp_token)
        res['sdp_refresh_token'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_refresh_token', default=self.sdp_refresh_token)
        res['sdp_api_endpoint'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_api_endpoint', default=self.sdp_api_endpoint)
        res['sdp_assign_department'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_assign_department', default=self.sdp_assign_department)
        res['sdp_date_valid_token'] = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_date_valid_token', default=self.sdp_date_valid_token)
        return res

    def set_values(self):
        super(ResConfigSettings, self).set_values()
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.url_server', self.url_server)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_url', self.sdp_url)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_client_id', self.sdp_client_id)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_client_secret', self.sdp_client_secret)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_generate_code', self.sdp_generate_code)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_token', self.sdp_token)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_refresh_token', self.sdp_refresh_token)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_api_endpoint', self.sdp_api_endpoint)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_assign_department', self.sdp_assign_department)
        self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_date_valid_token', self.sdp_date_valid_token)

