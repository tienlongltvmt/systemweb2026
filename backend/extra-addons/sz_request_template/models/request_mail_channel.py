# -*- coding: utf-8 -*-

from odoo import fields, models, api, _


class RequestMailChannel(models.Model):
    _inherit = 'request.mail.channel'

    template_id = fields.Many2one('request.template', string="Request", ondelete='cascade')

