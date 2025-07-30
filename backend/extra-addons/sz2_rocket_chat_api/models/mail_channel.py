# -*- coding: utf-8 -*-
from odoo import fields, models, api, _, tools
from datetime import datetime
from rocketchat.api import RocketChatAPI
import logging
import odoo
from odoo.exceptions import UserError, ValidationError
from .api import InheritRocketChatAPI

_logger = logging.getLogger(__name__)


class RCMailChannel(models.Model):
    _inherit = "mail.channel"

    rc_channel_id = fields.Char(string='RC channel id')

    def unlink(self):
        for r in self:
            rc_url = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_domain_url')
            rc_pat = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_pat')
            rc_user_id = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_user_id')
            if r.rc_channel_id:
                if rc_pat and rc_user_id:
                    user_id = rc_user_id
                    auth_token = rc_pat
                    try:
                        rc_api = RocketChatAPI(settings={'token': auth_token, 'user_id': user_id, 'domain': rc_url})
                        rc_api.delete_public_room(r.rc_channel_id)
                    except ValueError as e:
                        _logger.info('Cannot get data RC. Error: %s' % e)
                        _logger.exception(odoo.tools.exception_to_unicode(e))
                        raise ValidationError("Có lỗi xảy ra khi xóa dữ liệu kênh chat này trên RC! Error: %s" % e)
        return super(RCMailChannel, self).unlink()

    # đồng bộ RC khi add user vào nhóm chat ở BE
    # @api.model
    # def create(self, vals):
    #     # phu confirm k xoa nhom chat, chi gan them vao request
    #     if vals.get('request_id', False) and vals.get('channel_id', False):
    #         channel_id = self.env['mail.channel'].browse(vals.get('channel_id', False))
    #         channel_id.request_id = vals.get('request_id', False)
    #     return super(RCMailChannel, self).create(vals)

    def write(self, vals):
        res = super(RCMailChannel, self).write(vals)
        if 'channel_last_seen_partner_ids' in vals and vals['channel_last_seen_partner_ids']:
            add_news = filter(lambda x: x[0] == 0, vals['channel_last_seen_partner_ids'])
            list_email = []
            for add_new in list(add_news):
                if add_new and add_new[2]:
                    partner_id = add_new[2].get('partner_id')
                    res_user = self.env['res.users'].search([('partner_id', '=', partner_id)], limit=1)
                    if res_user:
                        list_email.append(res_user.login)
            rc_url = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_domain_url')
            rc_pat = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_pat')
            rc_user_id = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_user_id')
            list_user = []
            if self.rc_channel_id:
                if rc_pat and rc_user_id:
                    user_id = rc_user_id
                    auth_token = rc_pat
                    try:
                        rc_api = RocketChatAPI(settings={'token': auth_token, 'user_id': user_id, 'domain': rc_url})
                        inherit_rc_api = InheritRocketChatAPI(settings={'token': auth_token, 'user_id': user_id, 'domain': rc_url})
                        users_info_with_mail = inherit_rc_api.get_users_info_with_mail(list_email)
                        if users_info_with_mail and users_info_with_mail.get('users'):
                            for user in users_info_with_mail.get('users'):
                                list_user.append(user.get('_id'))
                        channel_invite = inherit_rc_api.invite_to_channel(room_id=self.rc_channel_id, user_ids=list_user)
                    except ValueError as e:
                        _logger.info('Cannot get data RC. Error: %s' % e)
                        _logger.exception(odoo.tools.exception_to_unicode(e))
                        raise ValidationError("Có lỗi xảy ra khi xóa dữ liệu kênh chat này trên RC! Error: %s" % e)
        return res
