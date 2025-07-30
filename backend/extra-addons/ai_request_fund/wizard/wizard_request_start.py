# Created by trananhdung on 09/01/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, tools, exceptions, _


class RequestWizardStart(models.TransientModel):
    _inherit = 'request.wizard.start'

    def action_start_request(self):
        """

        @return:
        """
        super(RequestWizardStart, self).action_start_request()
        self.request_id._create_fund_advance_request()

        self.request_id.fund_line_ids.filtered(lambda x: x.type == 'fund' and not x.excluded).action_confirm()
        self.request_id.fund_line_ids.filtered(lambda x: x.type == 'advance' and not x.excluded).action_confirm()

    def action_api_start_request(self):
        """
        
        @return:
        """
        super(RequestWizardStart, self).action_api_start_request()
        self.request_id._create_fund_advance_request()

        self.request_id.fund_line_ids.filtered(lambda x: x.type == 'fund' and not x.excluded).action_confirm()
        self.request_id.fund_line_ids.filtered(lambda x: x.type == 'advance' and not x.excluded).action_confirm()
