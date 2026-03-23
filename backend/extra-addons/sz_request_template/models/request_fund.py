# Created by trananhdung on 23/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _

class RequestFundLine(models.Model):
    _inherit = 'request.fund.line'

    template_id = fields.Many2one(comodel_name='request.template', string=_('Request'), ondelete='restrict')
