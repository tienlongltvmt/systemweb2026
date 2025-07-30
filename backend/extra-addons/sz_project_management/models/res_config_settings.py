# -*- coding: utf-8 -*-
from odoo import api, fields, models

INVESTOR_SAP_URL = 'http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/common/companycode-getlist'
PROJECT_SAP_URL = 'http://d-poapp.SystemZ.com.vn:50100/RESTAdapter/common/profitcenter-create'
USER_NAME = 'duypt02'
PASSWORD = ''

class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    investor_sap_url = fields.Char(string='Investor SAP URL', config_parameter='sz_project_management.investor_sap_url', default=INVESTOR_SAP_URL)
    project_sap_url = fields.Char(string='Project SAP URL', config_parameter='sz_project_management.project_sap_url', default=PROJECT_SAP_URL)
    user_name = fields.Char(string='Authorization', config_parameter='sz_project_management.user_name', default=USER_NAME)
    password = fields.Char(string='Cookie', config_parameter='sz_project_management.password', default=PASSWORD)

    @api.model
    def get_values(self):
        res = super(ResConfigSettings, self).get_values()
        ICPSudo = self.env['ir.config_parameter'].sudo()
        res.update(
            investor_sap_url=ICPSudo.get_param('sz_project_management.investor_sap_url', default=INVESTOR_SAP_URL),
            project_sap_url=ICPSudo.get_param('sz_project_management.project_sap_url', default=PROJECT_SAP_URL),
            user_name=ICPSudo.get_param('sz_project_management.user_name',
                                                     default=USER_NAME),
            password=ICPSudo.get_param('sz_project_management.password',
                                                 default=PASSWORD)
        )
        return res

    def set_values(self):
        super(ResConfigSettings, self).set_values()
        self.env['ir.config_parameter'].sudo().set_param('sz_project_management.investor_sap_url', self.investor_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz_project_management.project_sap_url', self.project_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz_project_management.user_name', self.user_name)
        self.env['ir.config_parameter'].sudo().set_param('sz_project_management.password', self.password)
