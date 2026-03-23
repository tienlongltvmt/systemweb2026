# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestBudget(models.Model):
    _inherit = 'request.budget'

    template_id = fields.Many2one('request.template', string='Template')
