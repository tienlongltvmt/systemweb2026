# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestRequestLog(models.Model):
    _inherit = 'request.request.log'

    template_id = fields.Many2one(comodel_name='request.template', string='Bản yêu cầu')
