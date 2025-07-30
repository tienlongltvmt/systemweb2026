# -*- coding: utf-8 -*-

from odoo import fields, models, api, _


class RequestMailChannel(models.Model):
    _name = 'request.mail.channel'
    _description = 'Group chat of request'

    request_id = fields.Many2one('request.request', string="Request", ondelete='cascade', required=True)
    channel_id = fields.Many2one('mail.channel', string='Group chat', required=True)

    def join_chat(self):
        action_id = self.env.ref('mail.action_discuss')
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        return {
            'type': 'ir.actions.act_url',
            'url': base_url + '/web#action=%s&active_id=mail.channel_%s' % (action_id.id, self.channel_id.id),
            'target': 'new',
        }

    @api.model
    def create(self, vals):
        # phu confirm k xoa nhom chat, chi gan them vao request
        if vals.get('request_id', False) and vals.get('channel_id', False):
            channel_id = self.env['mail.channel'].browse(vals.get('channel_id', False))
            channel_id.request_id = vals.get('request_id', False)
        return super(RequestMailChannel, self).create(vals)
