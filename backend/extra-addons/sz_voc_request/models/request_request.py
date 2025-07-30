# Created by trananhdung on 24/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestRequest(models.Model):
    _inherit = 'request.request'

    def _get_formatted_data(self, noti_mongo) -> dict:
        """

        @param noti_mongo:
        @return:
        """
        res = super(RequestRequest, self)._get_formatted_data(noti_mongo)
        res_id = noti_mongo.get('res_id') or -1
        model = noti_mongo.get('model') or ''
        if model == 'voc.assessment':
            res.update(link=self.env[model].browse(res_id).get_assessment_path())

        return res
