# Created by trananhdung on 07/01/2022
# -*- coding: utf-8 -*-

from odoo import models, fields


class RequestCategory(models.Model):
    _inherit = 'request.category'

    fund_approval = fields.Boolean(default=False)
    fund_advance_approval = fields.Boolean(default=False)
