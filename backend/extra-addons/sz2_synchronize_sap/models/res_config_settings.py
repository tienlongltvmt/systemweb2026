# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

from ast import literal_eval

from odoo import api, fields, models
from .constant import Constant


class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    def _get_default_head_of_unit_role(self):
        return self.env.ref('sz_user_roles.res_roles_general_leader').code

    budget_sap_url = fields.Char(string='Budget SAP URL', config_parameter='sz2_synchronize_sap.budget_sap_url', default=Constant.BUDGET_SAP_URL)
    funded_program_sap_url = fields.Char(string='Funded Program SAP URL', config_parameter='sz2_synchronize_sap.funded_program_sap_url', default=Constant.FUNDED_PROGRAM_SAP_URL)
    commitment_sap_url = fields.Char(string='Commitment SAP URL', config_parameter='sz2_synchronize_sap.commitment_sap_url', default=Constant.COMMITMENT_SAP_URL)
    fundcenter_sap_url = fields.Char(string='Fundcenter SAP URL', config_parameter='sz2_synchronize_sap.fundcenter_sap_url', default=Constant.FUNDCENTER_SAP_URL)
    create_funded_sap_url = fields.Char(string='Create Funded Program SAP URL', config_parameter='sz2_synchronize_sap.create_funded_sap_url', default=Constant.CREATE_FUNDED_SAP_URL)
    http_proxy = fields.Char(string='HTTP PROXY', config_parameter='sz2_synchronize_sap.http_proxy', default=Constant.HTTP_PROXY)
    https_proxy = fields.Char(string='HTTPS PROXY', config_parameter='sz2_synchronize_sap.https_proxy', default=Constant.HTTPS_PROXY)
    proxy_user = fields.Char(string='PROXY USER', config_parameter='sz2_synchronize_sap.proxy_user', default=Constant.PROXY_USER)
    proxy_pass = fields.Char(string='PROXY PASS', config_parameter='sz2_synchronize_sap.proxy_pass', default=Constant.PROXY_PASS)
    sap_hcm_http_proxy = fields.Char(string='SAP HCM HTTP PROXY', config_parameter='sz2_synchronize_sap.sap_hcm_http_proxy', default=Constant.SAP_HCM_HTTP_PROXY)
    sap_hcm_https_proxy = fields.Char(string='SAP HCM HTTPS PROXY', config_parameter='sz2_synchronize_sap.sap_hcm_https_proxy', default=Constant.SAP_HCM_HTTPS_PROXY)
    employee_sap_url = fields.Char(string='Url đồng bộ nhân viên', config_parameter='sz2_synchronize_sap.employee_sap_url', default=Constant.EMPLOYEE_SAP_URL)
    department_sap_url = fields.Char(string='Url đồng bộ Phòng ban', config_parameter='sz2_synchronize_sap.department_sap_url', default=Constant.DEPARTMENT_SAP_URL)
    position_sap_url = fields.Char(string='Url đồng bộ Vị trí', config_parameter='sz2_synchronize_sap.position_sap_url', default=Constant.POSITION_SAP_URL)
    job_sap_url = fields.Char(string='Url đồng bộ Chức danh', config_parameter='sz2_synchronize_sap.job_sap_url', default=Constant.JOB_SAP_URL)

    head_of_unit_role = fields.Char(string='Lãnh đạo đơn vị',
                                    config_parameter='sz2_synchronize_sap.head_of_unit_role',
                                    default=_get_default_head_of_unit_role)

    @api.model
    def get_values(self):
        res = super(ResConfigSettings, self).get_values()
        ICPSudo = self.env['ir.config_parameter'].sudo()
        res.update(
            budget_sap_url=ICPSudo.get_param('sz2_synchronize_sap.budget_sap_url', default=Constant.BUDGET_SAP_URL),
            funded_program_sap_url=ICPSudo.get_param('sz2_synchronize_sap.funded_program_sap_url', default=Constant.FUNDED_PROGRAM_SAP_URL),
            commitment_sap_url=ICPSudo.get_param('sz2_synchronize_sap.commitment_sap_url', default=Constant.COMMITMENT_SAP_URL),
            fundcenter_sap_url=ICPSudo.get_param('sz2_synchronize_sap.fundcenter_sap_url', default=Constant.FUNDCENTER_SAP_URL),
            create_funded_sap_url=ICPSudo.get_param('sz2_synchronize_sap.create_funded_sap_url', default=Constant.CREATE_FUNDED_SAP_URL),
            http_proxy=ICPSudo.get_param('sz2_synchronize_sap.http_proxy', default=Constant.HTTP_PROXY),
            https_proxy=ICPSudo.get_param('sz2_synchronize_sap.https_proxy', default=Constant.HTTPS_PROXY),
            sap_hcm_http_proxy=ICPSudo.get_param('sz2_synchronize_sap.sap_hcm_http_proxy', default=Constant.SAP_HCM_HTTP_PROXY),
            sap_hcm_https_proxy=ICPSudo.get_param('sz2_synchronize_sap.sap_hcm_https_proxy', default=Constant.SAP_HCM_HTTPS_PROXY),
            employee_sap_url=ICPSudo.get_param('sz2_synchronize_sap.employee_sap_url', default=Constant.EMPLOYEE_SAP_URL),
            department_sap_url=ICPSudo.get_param('sz2_synchronize_sap.department_sap_url', default=Constant.DEPARTMENT_SAP_URL),
            position_sap_url=ICPSudo.get_param('sz2_synchronize_sap.position_sap_url', default=Constant.POSITION_SAP_URL),
            job_sap_url=ICPSudo.get_param('sz2_synchronize_sap.job_sap_url', default=Constant.JOB_SAP_URL),
        )
        res['head_of_unit_role'] = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.head_of_unit_role',
                                                                                    default=self._get_default_head_of_unit_role())
        return res

    def set_values(self):
        super(ResConfigSettings, self).set_values()
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.budget_sap_url', self.budget_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.funded_program_sap_url', self.funded_program_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.commitment_sap_url', self.commitment_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.fundcenter_sap_url', self.fundcenter_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.create_funded_sap_url', self.create_funded_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.http_proxy', self.http_proxy)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.https_proxy', self.https_proxy)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.sap_hcm_http_proxy', self.sap_hcm_http_proxy)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.sap_hcm_https_proxy', self.sap_hcm_https_proxy)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.employee_sap_url', self.employee_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.department_sap_url', self.department_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.position_sap_url', self.position_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.job_sap_url', self.job_sap_url)
        self.env['ir.config_parameter'].sudo().set_param('sz2_synchronize_sap.head_of_unit_role', self.head_of_unit_role)
