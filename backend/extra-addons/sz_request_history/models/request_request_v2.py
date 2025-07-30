# Created by trananhdung on 07/11/2023
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.tools.misc import get_lang
from odoo.exceptions import ValidationError


class RequestRequestV2(models.Model):
    _inherit = 'request.request'

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequestV2, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_request_history': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    def get_request_detail_data_v2(self, get_children=False, limit_recs=False):
        """
        Adding history data to request's detail
        @param get_children:
        @param limit_recs:
        @return:
        """
        # TODO: Remove this function since we already have an api for get request's histories. See line 16 of this file
        data = super(RequestRequestV2, self).get_request_detail_data_v2(get_children, limit_recs)
        return data
