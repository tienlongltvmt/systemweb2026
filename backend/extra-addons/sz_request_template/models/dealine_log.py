# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class DeadlineLog(models.Model):
    _inherit = 'deadline.log'

    template_id = fields.Many2one('request.template')
