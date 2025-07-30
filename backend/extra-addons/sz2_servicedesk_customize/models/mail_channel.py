# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class MailChannel(models.Model):
    _inherit = 'mail.channel'

    request_mail_channel_ids = fields.One2many('request.mail.channel', 'channel_id')
    request_id = fields.Many2one('request.request', string="Request")
    public = fields.Selection([
        ('public', 'Everyone'),
        ('private', 'Invited people only'),
        ],
        'Privacy', required=True, default='private',
        help='This group is visible by non members. Invisible groups can add members through the invite button.')
    bas_public = fields.Selection([
        ('public', 'Everyone'),
        ('private', 'Invited people only'),
    ],
        'Privacy', required=True, default='private',
        help='This group is visible by non members. Invisible groups can add members through the invite button.')

    @api.onchange('bas_public')
    def bas_public_change(self):
        for r in self:
            r.public = r.bas_public

    @api.returns('mail.message', lambda value: value.id)
    def message_post(self, *, message_type='notification', **kwargs):
        for channel in self:
            # request_channel_ids = self.env['request.mail.channel'].search([('channel_id', '=', channel.id)])
            request_channel_ids = self.request_mail_channel_ids
            if request_channel_ids and request_channel_ids[0].request_id.stage_id.closed and message_type == 'comment':
                raise ValidationError(_('The chat feature is not available when the job is closed!'))
        return super(MailChannel, self).message_post(message_type=message_type, **kwargs)


# locct stolen from stack over flow to fix base error
class Followers(models.Model):
    _inherit = 'mail.followers'

    @api.model
    def create(self, vals):
        if 'res_model' in vals and 'res_id' in vals and 'partner_id' in vals:
            dups = self.env['mail.followers'].search([('res_model', '=',vals.get('res_model')),
                                           ('res_id', '=', vals.get('res_id')),
                                           ('partner_id', '=', vals.get('partner_id'))])
            if len(dups):
                for p in dups:
                    p.unlink()
        res = super(Followers, self).create(vals)
        return res
