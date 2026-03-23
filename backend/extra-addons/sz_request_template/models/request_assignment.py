# -*- coding: utf-8 -*-

from odoo import fields, models, api, _


class RequestAssignment(models.Model):
    _inherit = 'request.assignment'

    template_id = fields.Many2one('request.template')