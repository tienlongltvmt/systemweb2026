# Created by trananhdung on 05/01/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, tools, _
from odoo.exceptions import ValidationError
import datetime
from requests.auth import HTTPBasicAuth
import json
import requests
import logging

_logger = logging.getLogger(__name__)


class RequestWizardRateTask(models.TransientModel):
    _inherit = 'request.wizard.rate.task'

    def action_sync_fund_to_sap(self):
        """
        Check and sync fund to SAP
        @return:
        """
        root_request = self.request_id.get_root()
        if any([s == 'wait' for s in root_request.fund_line_ids.mapped('state')]):

            self.env['request.fund'].action_sync_sap(self.request_id)
                # fund_type='advance' if self.request_id.category_id.fund_advance_approval else 'fund')
            root_request = self.request_id.get_root()

            if root_request.state == 'Lãnh đạo duyệt tạm ứng':
                root_request.state = 'Lãnh đạo duyệt ngân sách lần 2'

            if not root_request.state or root_request.state == 'Đã duyệt':
                root_request.state = 'Đã duyệt ngân sách'
            if not root_request.state or root_request.state == 'Đã duyệt':
                root_request.state = 'Lãnh đạo duyệt tạm ứng'
