# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestRequestInherit(models.Model):
    _inherit = 'request.request'

    def _prepare_vals_for_update(self, data):
        res = super(RequestRequestInherit, self)._prepare_vals_for_update(data)
        project_id = data.get('project_id', None)
        if project_id is not None:
            res.update(project_id=project_id)

        return res
