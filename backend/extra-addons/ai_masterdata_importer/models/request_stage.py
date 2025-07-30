# Created by trananhdung on 05/12/2021
# -*- coding: utf-8 -*-

from odoo import models, api, _
# from odoo.addons.ai_common_api.models.base import has_authorize


class RequestStage(models.Model):
    _inherit = 'request.stage'

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestStage, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_stages': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    @api.model
    def get_list_stages(self, data=None):
        """
        Return list of available stage for request
        ex: data = {
            "request_type_id": int - nullable,
            "request_categ_id": int - nullable
        }
        """
        if not data:
            data = {}
        request_type_id = data.get('request_type_id')
        request_categ_id = data.get('request_categ_id')
        if request_type_id and request_categ_id:
            request_type = self.env['request.type'].search([('id', '=', request_type_id)])
            bas_categ_line = request_type.categ_line_ids.filtered(lambda x: request_categ_id in x.categ_ids.ids)
            if bas_categ_line:
                stages = bas_categ_line.stage_ids
            else:
                stages = self.search([('is_has_wkf', '=', True)])
        else:
            stages = self.search([('is_has_wkf', '=', True)])
        res = [{'id': s.id, 'name': s.name} for s in stages]
        return res
