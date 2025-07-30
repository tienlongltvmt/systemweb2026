# Created by trananhdung on 01/12/2022
# -*- coding: utf-8 -*-

from odoo import models, api


class BaseModel(models.AbstractModel):
    _inherit = 'base'

    @api.model
    def check_access_rights(self, operation, raise_exception=True):
        """
        Remove access model permission by res.groups on ir.model.access
        @param operation:
        @param raise_exception:
        @return:
        """
        return True

    def check_access_rule(self, operation):
        """
        Remove access model records by ir.rule
        @param operation:
        @return:
        """
        return
