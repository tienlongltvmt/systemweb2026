# -*- coding: utf-8 -*-

from odoo import fields, models, api, _


class RequestMailChannel(models.Model):
    _inherit = 'request.mail.channel'

    # @api.model
    # def create(self, vals):
    #     # phu confirm k xoa nhom chat, chi gan them vao request
    #     if vals.get('request_id', False) and vals.get('channel_id', False):
    #         channel_id = self.env['mail.channel'].browse(vals.get('channel_id', False))
    #         channel_id.request_id = vals.get('request_id', False)
    #     return super(RequestMailChannel, self).create(vals)
