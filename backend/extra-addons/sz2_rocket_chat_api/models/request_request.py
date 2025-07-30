# -*- coding: utf-8 -*-
from odoo import fields, models, api, _, tools, exceptions
import re
from datetime import datetime, timedelta, timezone, date
import logging
import base64
from rocketchat.api import RocketChatAPI
from .api import InheritRocketChatAPI
import json
import requests
import odoo
from odoo.exceptions import UserError, ValidationError

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = "request.request"

    def action_update_rocket_chat_info(self):
        for r in self:
            auth_token_url = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_auth_token_url')
            rc_url = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_domain_url')
            rc_pat = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_pat')
            rc_user_id = self.env['ir.config_parameter'].sudo().get_param('sz2_rocket_chat_api.rc_user_id')
            # post_data = {
            #     "access_token": rc_pat
            # }
            # headers = {
            #     'Content-type': 'application/json',
            # }
            try:
                # req = requests.post(auth_token_url, data=json.dumps(post_data), headers=headers)
                # result = req.raise_for_status()
                # login_data = req.json()
                channel_ids = []
                if rc_pat and rc_user_id:
                    user_id = rc_user_id
                    auth_token = rc_pat
                    rc_api = RocketChatAPI(settings={'token': auth_token, 'user_id': user_id, 'domain': rc_url})
                    inherit_rc_api = InheritRocketChatAPI(settings={'token': auth_token, 'user_id': user_id, 'domain': rc_url})
                    channel_info = rc_api.get_private_rooms()
                    topic_channel = inherit_rc_api.get_topic_channel(str(self.id))
                    list_topic = []
                    x = 0
                    for channel in topic_channel:
                        x += 1
                        rc_channel_info = rc_api.get_private_room_info(channel.get('id'))
                        channel_info_detail = rc_channel_info.get('group')
                        topic = rc_channel_info.get('group').get('topic')
                        if topic:
                            list_topic.append(topic)
                            topic_list = topic.split('_')
                            request_id = topic_list[1]
                            if request_id and int(request_id) == self.id and x <= 5:
                                channel_exist = self.env['mail.channel'].search([('rc_channel_id', '=', channel.get('id'))], limit=1)
                                channel_members = inherit_rc_api.get_channel_member(channel.get('id'))
                                user_objs = []
                                if channel_members:
                                    list_members = channel_members.get('members')
                                    for user in list_members:
                                        user_email = user.get('emails')
                                        if user_email:
                                            email_address = user_email[0].get('address')
                                            odoo_user = self.env['res.users'].search([('login', '=', email_address)], limit=1)
                                            if odoo_user:
                                                user_objs.append(odoo_user.partner_id.id)
                                if channel_exist:
                                    channel_exist.name = channel.get('name')
                                    channel_exist.description = channel_info_detail.get('description')
                                    channel_exist.channel_type = "channel"
                                    channel_exist.rc_channel_id = channel.get('id')
                                    channel_exist.channel_partner_ids = [(6, 0, user_objs)]
                                    request_mail_chanel = self.env['request.mail.channel'].sudo().create(
                                        {'request_id': request_id, 'channel_id': channel_exist.id})
                                    channel_ids.append(request_mail_chanel.id)
                                else:
                                    list_user = [(6, 0, user_objs)]
                                    vals = {
                                        'name': channel_info_detail.get('name') or '',
                                        'description': channel_info_detail.get('description') or '',
                                        'channel_type': 'channel',
                                        'email_send': False,
                                        'public': "private",
                                        'active': True,
                                        'channel_partner_ids': list_user,
                                        'rc_channel_id': channel.get('id')
                                    }
                                    channel = self.env['mail.channel'].sudo().create(vals)
                                    request_mail_chanel = self.env['request.mail.channel'].sudo().create(
                                        {'request_id': request_id, 'channel_id': channel.id})
                                    channel_ids.append(request_mail_chanel.id)
                    self.sudo().channel_ids = [(6, 0, channel_ids)]
            except ValueError as e:
                _logger.info('Cannot get data RC. Error: %s' % e)
                _logger.exception(odoo.tools.exception_to_unicode(e))
