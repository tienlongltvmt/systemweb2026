# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

from ast import literal_eval

from odoo import api, fields, models
from .constant import FirebaseConstant


class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    firebase_server_key = fields.Char(string='Firebase Server Key', config_parameter='sz2_synchronize_sap.budget_sap_url', default=FirebaseConstant.FIREBASE_SERVER_KEY)
    email_from_for_notification = fields.Char(string='Email from for SystemZ notification mail',
                                              config_parameter='systemz_mail.email_from_for_notification',
                                              default='"MyEWG" <noreply@myewg-api.eurowindow-holding.com>')
    scf_po_code = fields.Char("Mã chủ đề")

    @api.model
    def get_values(self):
        res = super(ResConfigSettings, self).get_values()
        ICPSudo = self.env['ir.config_parameter'].sudo()
        res.update(
            firebase_server_key=ICPSudo.get_param('sz2_mobile_app_api.firebase_server_key', default=FirebaseConstant.FIREBASE_SERVER_KEY),
            scf_po_code=ICPSudo.get_param('sz2_mobile_app_api.scf_po_code', default=FirebaseConstant.FIREBASE_SERVER_KEY),
        )
        return res

    def set_values(self):
        super(ResConfigSettings, self).set_values()
        self.env['ir.config_parameter'].sudo().set_param('sz2_mobile_app_api.firebase_server_key', self.firebase_server_key)
        self.env['ir.config_parameter'].sudo().set_param('sz2_mobile_app_api.scf_po_code',self.scf_po_code)