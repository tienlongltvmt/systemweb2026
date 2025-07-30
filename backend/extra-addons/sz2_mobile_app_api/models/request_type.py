# Created by trananhdung on 14/02/2022
# -*- coding: utf-8 -*-

from odoo import models, fields


class RequestType(models.Model):
    _inherit = 'request.type'

    def _get_details(self):
        """

        @return:
        """
        return {'id': self.id, 'name': self.name or '', 'code': self.code or ''}
