# -*- coding: utf-8 -*-
import uuid
from odoo import fields, models, api, _, tools
import re
from datetime import datetime
import re
from odoo.osv import expression


class MailChannel(models.Model):
    _inherit = "mail.channel"

    def _get_model_action_permissions(self):
        published_action_permissions = super(MailChannel, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_message_fetch': ['sz_user_roles.res_permissions_general_general'],  # TODO: Deprecated - Need to remove
            'invite_user': ['sz_user_roles.res_permissions_general_general']  # TODO: Deprecated - Need to remove
        })
        return published_action_permissions

    # Lấy thông tin nhóm chat
    def get_list_chat(self, user, limit, page):
        list_channel = []
        channel = []
        partner = user.partner_id
        all_channel = self.search([('channel_type', '=', 'channel')], order='id desc')
        for a in all_channel:
            if partner in a.channel_partner_ids:
                channel.append(a)
        request_mail_channel = self.env['request.mail.channel']
        partner_in_channel = []
        list_channel_order = []
        number_page = int(len(list_channel) / limit)
        if len(channel) % limit != 0:
            number_page += 1
        if page == 1 and len(channel) == 1:
            for chan in channel[:1]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', chan.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'mail.channel')],
                    limit=1)
                avatar_url = attachment.datas
                mail_message = self.env['mail.message']
                messages = False
                is_read = True
                if chan.ids:
                    moderated_messages_dom = [
                        ('model', '=', 'mail.channel'),
                        ('res_id', 'in', chan.ids)
                    ]
                    messages = mail_message.search(moderated_messages_dom, limit=1, order='id desc')
                last_messages = messages.message_format()
                notif_domain = [
                    ('res_partner_id', '=', partner.id),
                    ('is_read', '=', False)]
                if last_messages:
                    notif_domain = expression.AND(
                        [notif_domain, [('mail_message_id', '=', last_messages[0].get('id', 0))]])

                    notifications = self.env['mail.notification'].sudo().search(notif_domain)

                    if notifications:
                        is_read = False

                body = tools.html2plaintext(last_messages[0].get('body')) if last_messages else ''
                author_partner_user_id = last_messages[0].get('author_id')[0] if last_messages and last_messages[0].get(
                    'author_id') else ''
                last_user_id = ''
                if author_partner_user_id:
                    last_user = self.env['res.users'].sudo().search([('partner_id', '=', int(author_partner_user_id))])
                    if last_user:
                        last_user_id = last_user.id
                last_user_name = last_messages[0].get('author_id')[1] if last_messages and last_messages[0].get(
                    'author_id') else ''
                partner_in_channel.append(partner.id)
                request_mail_channel_obj = request_mail_channel.search([('channel_id', '=', chan.id)], limit=1)
                request = request_mail_channel_obj.request_id if request_mail_channel_obj else False
                val = {
                    'id': chan.id,
                    'name': chan.name or '',
                    'name_request': request.name_request if request else '',
                    'write_date': chan.write_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'last_message': body,
                    'last_user_id': last_user_id,
                    'last_user_name': last_user_name,
                    'avatar_url': avatar_url,
                    'is_read': is_read,
                    'last_mess_write_date': messages[0].write_date.strftime('%Y-%m-%d %H:%M:%S') if messages else ''
                    # 'active': chan.active,
                    # 'public': chan.public,
                    # 'description': chan.description or ''
                }
                list_channel_order.append(val)
        if page == 1 and len(channel) >= limit and len(channel) != 1:
            for chan in channel[:limit]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', chan.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'mail.channel')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                avatar_url = attachment.datas
                mail_message = self.env['mail.message']
                messages = False
                is_read = True
                if chan.ids:
                    moderated_messages_dom = [
                        ('model', '=', 'mail.channel'),
                        ('res_id', 'in', chan.ids)
                    ]
                    messages = mail_message.search(moderated_messages_dom, limit=1, order='id desc')
                last_messages = messages.message_format()
                notif_domain = [
                    ('res_partner_id', '=', partner.id),
                    ('is_read', '=', False)]
                if last_messages:
                    notif_domain = expression.AND(
                        [notif_domain, [('mail_message_id', '=', last_messages[0].get('id', 0))]])

                    notifications = self.env['mail.notification'].sudo().search(notif_domain)

                    if notifications:
                        is_read = False

                body = tools.html2plaintext(last_messages[0].get('body')) if last_messages else ''
                author_partner_user_id = last_messages[0].get('author_id')[0] if last_messages and last_messages[
                    0].get(
                    'author_id') else ''
                last_user_id = ''
                if author_partner_user_id:
                    last_user = self.env['res.users'].sudo().search(
                        [('partner_id', '=', int(author_partner_user_id))])
                    if last_user:
                        last_user_id = last_user.id
                last_user_name = last_messages[0].get('author_id')[1] if last_messages and last_messages[0].get(
                    'author_id') else ''
                partner_in_channel.append(partner.id)
                request_mail_channel_obj = request_mail_channel.search([('channel_id', '=', chan.id)], limit=1)
                request = request_mail_channel_obj.request_id if request_mail_channel_obj else False
                val = {
                    'id': chan.id,
                    'name': chan.name or '',
                    'name_request': request.name_request if request else '',
                    'write_date': chan.write_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'last_message': body,
                    'last_user_id': last_user_id,
                    'last_user_name': last_user_name,
                    'avatar_url': avatar_url,
                    'is_read': is_read,
                    'last_mess_write_date': messages[0].write_date.strftime('%Y-%m-%d %H:%M:%S') if messages else ''
                    # 'active': chan.active,
                    # 'public': chan.public,
                    # 'description': chan.description or ''
                }
                list_channel_order.append(val)
        if page == 1 and len(channel) < limit and len(channel) != 1:
            for chan in channel:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', chan.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'mail.channel')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                avatar_url = attachment.datas
                mail_message = self.env['mail.message']
                messages = False
                is_read = True
                if chan.ids:
                    moderated_messages_dom = [
                        ('model', '=', 'mail.channel'),
                        ('res_id', 'in', chan.ids)
                    ]
                    messages = mail_message.search(moderated_messages_dom, limit=1, order='id desc')
                last_messages = messages.message_format()
                notif_domain = [
                    ('res_partner_id', '=', partner.id),
                    ('is_read', '=', False)]
                if last_messages:
                    notif_domain = expression.AND(
                        [notif_domain, [('mail_message_id', '=', last_messages[0].get('id', 0))]])

                    notifications = self.env['mail.notification'].sudo().search(notif_domain)

                    if notifications:
                        is_read = False

                body = tools.html2plaintext(last_messages[0].get('body')) if last_messages else ''
                author_partner_user_id = last_messages[0].get('author_id')[0] if last_messages and last_messages[
                    0].get(
                    'author_id') else ''
                last_user_id = ''
                if author_partner_user_id:
                    last_user = self.env['res.users'].sudo().search(
                        [('partner_id', '=', int(author_partner_user_id))])
                    if last_user:
                        last_user_id = last_user.id
                last_user_name = last_messages[0].get('author_id')[1] if last_messages and last_messages[0].get(
                    'author_id') else ''
                partner_in_channel.append(partner.id)
                request_mail_channel_obj = request_mail_channel.search([('channel_id', '=', chan.id)], limit=1)
                request = request_mail_channel_obj.request_id if request_mail_channel_obj else False
                val = {
                    'id': chan.id,
                    'name': chan.name or '',
                    'name_request': request.name_request if request else '',
                    'write_date': chan.write_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'last_message': body,
                    'last_user_id': last_user_id,
                    'last_user_name': last_user_name,
                    'avatar_url': avatar_url,
                    'is_read': is_read,
                    'last_mess_write_date': messages[0].write_date.strftime('%Y-%m-%d %H:%M:%S') if messages else ''
                    # 'active': chan.active,
                    # 'public': chan.public,
                    # 'description': chan.description or ''
                }
                list_channel_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(channel) and len(channel) != 1:
            for chan in channel[(page - 1) * limit: page * limit]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', chan.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'mail.channel')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                avatar_url = attachment.datas
                mail_message = self.env['mail.message']
                messages = False
                is_read = True
                if chan.ids:
                    moderated_messages_dom = [
                        ('model', '=', 'mail.channel'),
                        ('res_id', 'in', chan.ids)
                    ]
                    messages = mail_message.search(moderated_messages_dom, limit=1, order='id desc')
                last_messages = messages.message_format()
                notif_domain = [
                    ('res_partner_id', '=', partner.id),
                    ('is_read', '=', False)]
                if last_messages:
                    notif_domain = expression.AND(
                        [notif_domain, [('mail_message_id', '=', last_messages[0].get('id', 0))]])

                    notifications = self.env['mail.notification'].sudo().search(notif_domain)

                    if notifications:
                        is_read = False

                body = tools.html2plaintext(last_messages[0].get('body')) if last_messages else ''
                author_partner_user_id = last_messages[0].get('author_id')[0] if last_messages and last_messages[
                    0].get(
                    'author_id') else ''
                last_user_id = ''
                if author_partner_user_id:
                    last_user = self.env['res.users'].sudo().search(
                        [('partner_id', '=', int(author_partner_user_id))])
                    if last_user:
                        last_user_id = last_user.id
                last_user_name = last_messages[0].get('author_id')[1] if last_messages and last_messages[0].get(
                    'author_id') else ''
                partner_in_channel.append(partner.id)
                request_mail_channel_obj = request_mail_channel.search([('channel_id', '=', chan.id)], limit=1)
                request = request_mail_channel_obj.request_id if request_mail_channel_obj else False
                val = {
                    'id': chan.id,
                    'name': chan.name or '',
                    'name_request': request.name_request if request else '',
                    'write_date': chan.write_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'last_message': body,
                    'last_user_id': last_user_id,
                    'last_user_name': last_user_name,
                    'avatar_url': avatar_url,
                    'is_read': is_read,
                    'last_mess_write_date': messages[0].write_date.strftime('%Y-%m-%d %H:%M:%S') if messages else ''
                    # 'active': chan.active,
                    # 'public': chan.public,
                    # 'description': chan.description or ''
                }
                list_channel_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(channel) and len(channel) != 1:
            for chan in channel[(page - 1) * limit:]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', chan.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'mail.channel')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                avatar_url = attachment.datas
                mail_message = self.env['mail.message']
                messages = False
                is_read = True
                if chan.ids:
                    moderated_messages_dom = [
                        ('model', '=', 'mail.channel'),
                        ('res_id', 'in', chan.ids)
                    ]
                    messages = mail_message.search(moderated_messages_dom, limit=1, order='id desc')
                last_messages = messages.message_format()
                notif_domain = [
                    ('res_partner_id', '=', partner.id),
                    ('is_read', '=', False)]
                if last_messages:
                    notif_domain = expression.AND(
                        [notif_domain, [('mail_message_id', '=', last_messages[0].get('id', 0))]])

                    notifications = self.env['mail.notification'].sudo().search(notif_domain)

                    if notifications:
                        is_read = False

                body = tools.html2plaintext(last_messages[0].get('body')) if last_messages else ''
                author_partner_user_id = last_messages[0].get('author_id')[0] if last_messages and last_messages[
                    0].get(
                    'author_id') else ''
                last_user_id = ''
                if author_partner_user_id:
                    last_user = self.env['res.users'].sudo().search(
                        [('partner_id', '=', int(author_partner_user_id))])
                    if last_user:
                        last_user_id = last_user.id
                last_user_name = last_messages[0].get('author_id')[1] if last_messages and last_messages[0].get(
                    'author_id') else ''
                partner_in_channel.append(partner.id)
                request_mail_channel_obj = request_mail_channel.search([('channel_id', '=', chan.id)], limit=1)
                request = request_mail_channel_obj.request_id if request_mail_channel_obj else False
                val = {
                    'id': chan.id,
                    'name': chan.name or '',
                    'name_request': request.name_request if request else '',
                    'write_date': chan.write_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'last_message': body,
                    'last_user_id': last_user_id,
                    'last_user_name': last_user_name,
                    'avatar_url': avatar_url,
                    'is_read': is_read,
                    'last_mess_write_date': messages[0].write_date.strftime('%Y-%m-%d %H:%M:%S') if messages else ''
                    # 'active': chan.active,
                    # 'public': chan.public,
                    # 'description': chan.description or ''
                }
                list_channel_order.append(val)
        list_channel_order = sorted(list_channel_order, key=lambda x: x.get('last_mess_write_date') if x.get('last_mess_write_date') else x.get('write_date'), reverse=True)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get list chat channel successfully'),
            'list_channel': list_channel_order,
            'total_record': len(channel)
        }
        if not list_channel_order:
            return_data['last_page'] = True
        if list_channel_order and channel:
            if list_channel_order[-1]['id'] == channel[-1].id:
                return_data['last_page'] = True
        return return_data

    # Lấy thông tin thành viên nhóm chat
    def get_list_chat_member(self, channel_id, limit, page, user):
        list_member_channel = []
        channel_ids = self.browse(channel_id).channel_partner_ids.sorted('id')
        # request_mail_channel = self.env['request.mail.channel'].search([('channel_id', '=', channel_id)])
        # request_obj = request_mail_channel.request_id
        list_member_channel_order = []
        if user.partner_id in channel_ids:
            number_page = int(len(channel_ids) / limit)
            if len(channel_ids) % limit != 0:
                number_page += 1
            if page == 1 and len(channel_ids) == 1:
                for partner in channel_ids[:1]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', partner.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                        limit=1)
                    # ir_att_url = attachment.local_url
                    # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                    avatar_url = attachment.datas
                    channel_user = self.env['res.users'].sudo().search([('partner_id', '=', partner.id)])
                    val = {
                        'user_id': channel_user.id,
                        'user_name': partner.name or '',
                        'department_name': channel_user.department_id.name or '',
                        'avatar_url': avatar_url,
                        'id': partner.id
                    }
                    list_member_channel_order.append(val)
            if page == 1 and len(channel_ids) >= limit and len(channel_ids) != 1:
                for partner in channel_ids[:limit]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', partner.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                        limit=1)
                    # ir_att_url = attachment.local_url
                    # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                    avatar_url = attachment.datas
                    channel_user = self.env['res.users'].sudo().search([('partner_id', '=', partner.id)])
                    val = {
                        'user_id': channel_user.id,
                        'user_name': partner.name or '',
                        'department_name': channel_user.department_id.name or '',
                        'avatar_url': avatar_url,
                        'id': partner.id
                    }
                    list_member_channel_order.append(val)
            if page == 1 and len(channel_ids) < limit and len(channel_ids) != 1:
                for partner in channel_ids:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', partner.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                        limit=1)
                    # ir_att_url = attachment.local_url
                    # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                    avatar_url = attachment.datas
                    channel_user = self.env['res.users'].sudo().search([('partner_id', '=', partner.id)])
                    val = {
                        'user_id': channel_user.id,
                        'user_name': partner.name or '',
                        'department_name': channel_user.department_id.name or '',
                        'avatar_url': avatar_url,
                        'id': partner.id
                    }
                    list_member_channel_order.append(val)
            if page > 1 and page <= number_page and page * limit < len(channel_ids) and len(
                    channel_ids) != 1:
                for partner in channel_ids[(page - 1) * limit: page * limit]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', partner.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                        limit=1)
                    # ir_att_url = attachment.local_url
                    # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                    avatar_url = attachment.datas
                    channel_user = self.env['res.users'].sudo().search([('partner_id', '=', partner.id)])
                    val = {
                        'user_id': channel_user.id,
                        'user_name': partner.name or '',
                        'department_name': channel_user.department_id.name or '',
                        'avatar_url': avatar_url,
                        'id': partner.id
                    }
                    list_member_channel_order.append(val)
            if page > 1 and page <= number_page and page * limit >= len(channel_ids) and len(
                    channel_ids) != 1:
                for partner in channel_ids[(page - 1) * limit:]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', partner.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                        limit=1)
                    # ir_att_url = attachment.local_url
                    # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                    avatar_url = attachment.datas
                    channel_user = self.env['res.users'].sudo().search([('partner_id', '=', partner.id)])
                    val = {
                        'user_id': channel_user.id,
                        'user_name': partner.name or '',
                        'department_name': channel_user.department_id.name or '',
                        'avatar_url': avatar_url,
                        'id': partner.id
                    }
                    list_member_channel_order.append(val)
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Lấy danh sách thành viên thất bại!'),
            }
            return return_data
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get list chat member successfully'),
            'list_member_channel': list_member_channel_order,
            'total_record': len(channel_ids)
        }
        if not list_member_channel_order:
            return_data['last_page'] = True
        if list_member_channel_order and channel_ids:
            if list_member_channel_order[-1]['id'] == channel_ids[-1].id:
                return_data['last_page'] = True
        return return_data

    # tạo nhóm trao đổi
    def create_chat_channel(self, values, user):
        partner = user.partner_id
        list_user = [(0, 0, {
            'partner_id': partner.id,
            'partner_email': user.login or ''
        })]
        add_user_list = []
        vals = {
            'name': values.get('name'),
            'description': values.get('description'),
            'channel_type': values.get('channel_type'),
            'email_send': values.get('email_send'),
            'public': values.get('public'),
            'active': values.get('active'),
            'channel_last_seen_partner_ids': list_user,
        }
        channel = self.create(vals)
        for add_user in values.get('list_user'):
            user = self.env['res.users'].search([('id', '=', add_user)])
            add_user_list.append((4, user.partner_id.id))
        if add_user_list:
            channel.write({'channel_partner_ids': add_user_list})
        if values.get('request_id'):
            request_mail_chanel = self.env['request.mail.channel'].create(
                {'request_id': values.get('request_id'), 'channel_id': channel.id})
        if channel:
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Tạo nhóm trao đổi thành công!'),
                'channel_name': channel.name or '',
                'channel_id': channel.id
            }
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không thể tạo nhóm trao đổi!'),
            }
        return return_data

    # lấy thông tin chat
    def get_message_fetch(self, domain, limit, moderated_channel_ids, page, user, from_date, to_date):
        partner_id = user.partner_id.id
        a = self.search([('id', '=', moderated_channel_ids)], limit=1)
        mail_message = self.env['mail.message']
        list_message = []
        messages = False
        if user.partner_id not in a.channel_partner_ids:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có thông tin kênh chat!',
            }
        if moderated_channel_ids:
            # Split load moderated and regular messages, as the ORed domain can
            # cause performance issues on large databases.
            if from_date and to_date:
                from_date_dt = datetime.strptime(from_date, '%Y-%m-%d %H:%M:%S')
                to_date_dt = datetime.strptime(to_date, '%Y-%m-%d %H:%M:%S')
                moderated_messages_dom = [
                    ('model', '=', 'mail.channel'),
                    ('res_id', 'in', moderated_channel_ids),
                    ('date', '<=', from_date_dt),
                    ('date', '>=', to_date_dt)
                ]
            else:
                moderated_messages_dom = [
                    ('model', '=', 'mail.channel'),
                    ('res_id', 'in', moderated_channel_ids)
                ]
            messages = mail_message.sudo().search(moderated_messages_dom)
            # Truncate the results to `limit`
            messages = messages.sorted(key='id', reverse=True)
            for m in messages.message_format():
                list_message.append(m)
        list_messages_order = []
        number_page = int((len(list_message) / limit))
        if len(messages) % limit != 0:
            number_page += 1
        if page == 1 and len(list_message) == 1:
            # list_messages_order = list_message[:1]
            for l in list_message[:1]:
                attachment_ids = []
                body = tools.html2plaintext(l.get('body')) if l.get('body') else ''
                partner_id = l.get('author_id')[0]
                user = self.env['res.users'].sudo().search([('partner_id', '=', int(partner_id))], limit=1)
                user_name = l.get('author_id')[1]
                for r in l.get('attachment_ids'):
                    attachment_ids.append(r.get('id'))
                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                attachment_obj = self.env['ir.attachment'].search([('id', 'in', attachment_ids)])
                list_attachment_url = []
                for attach in attachment_obj:
                    ir_attachment_url = attach.local_url
                    attachment_url = (web_base_url or '') + (ir_attachment_url or '')
                    val = {
                        'attachment_id': attach.id,
                        'attachment_url': attachment_url,
                        'file_name': attach.name,
                        'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                        'file_size': attach.file_size,
                        'file_type': attach.mimetype,
                    }
                    list_attachment_url.append(val)
                avatar_attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', user.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')],
                    limit=1)
                ir_att_url = avatar_attachment.local_url
                avatar_url = []
                url_val = {
                    'b64_file': avatar_attachment.datas,
                }
                avatar_url.append(url_val)
                notif_domain = [
                    ('res_partner_id', '=', partner_id),
                    ('is_read', '=', False)]

                notif_domain = expression.AND([notif_domain, [('mail_message_id', '=', l.get('id', 0))]])

                notifications = self.env['mail.notification'].sudo().search(notif_domain)
                notifications.write({'is_read': True})

                ids = [n['mail_message_id'] for n in notifications.read(['mail_message_id'])]

                notification = {'type': 'mark_as_read', 'message_ids': [id[0] for id in ids]}
                self.env['bus.bus'].sendone((self._cr.dbname, 'res.partner', partner_id), notification)

                val = {
                    'id': l.get('id', 0),
                    'body': body,
                    'user_id': user.id,
                    'user_name': user_name or '',
                    'department_name': user.department_id.name or '',
                    'avatar_url': avatar_url,
                    'attachment_url': list_attachment_url,
                    'write_date': l.get('date').strftime('%Y-%m-%d %H:%M:%S'),
                    # 'message_type': l.get('message_type')
                }
                list_messages_order.append(val)
        if page == 1 and len(list_message) >= limit and len(list_message) != 1:
            # list_messages_order = list_message[:limit]
            for l in list_message[:limit]:
                attachment_ids = []
                body = tools.html2plaintext(l.get('body')) if l.get('body') else ''
                partner_id = l.get('author_id')[0]
                user = self.env['res.users'].sudo().search([('partner_id', '=', int(partner_id))], limit=1)
                user_name = l.get('author_id')[1]
                for r in l.get('attachment_ids'):
                    attachment_ids.append(r.get('id'))
                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                attachment_obj = self.env['ir.attachment'].search([('id', 'in', attachment_ids)])
                list_attachment_url = []
                for attach in attachment_obj:
                    # ir_attachment_url = attach.local_url
                    ir_attachment_url = "/web/image/ir.attachment/%s/datas" % attach.id
                    attachment_url = (web_base_url or '') + (ir_attachment_url or '')
                    val = {
                        'attachment_id': attach.id,
                        'attachment_url': attachment_url,
                        'file_name': attach.name,
                        'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                        'file_size': attach.file_size,
                        'file_type': attach.mimetype,
                    }
                    list_attachment_url.append(val)
                avatar_attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', user.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')],
                    limit=1)
                ir_att_url = avatar_attachment.local_url
                avatar_url = []
                url_val = {
                    'b64_file': avatar_attachment.datas,
                }
                avatar_url.append(url_val)

                notif_domain = [
                    ('res_partner_id', '=', partner_id),
                    ('is_read', '=', False)]

                notif_domain = expression.AND([notif_domain, [('mail_message_id', '=', l.get('id', 0))]])

                notifications = self.env['mail.notification'].sudo().search(notif_domain)
                notifications.write({'is_read': True})

                ids = [n['mail_message_id'] for n in notifications.read(['mail_message_id'])]

                notification = {'type': 'mark_as_read', 'message_ids': [id[0] for id in ids]}
                self.env['bus.bus'].sendone((self._cr.dbname, 'res.partner', partner_id), notification)

                val = {
                    'id': l.get('id', 0),
                    'body': body,
                    'user_id': user.id,
                    'user_name': user_name or '',
                    'department_name': user.department_id.name or '',
                    'avatar_url': avatar_url,
                    'attachment_url': list_attachment_url,
                    'write_date': l.get('date').strftime('%Y-%m-%d %H:%M:%S'),
                    # 'message_type': l.get('message_type')
                }
                list_messages_order.append(val)
        if page == 1 and len(list_message) < limit and len(messages) != 1:
            # list_messages_order = list_message
            for l in list_message:
                attachment_ids = []
                body = tools.html2plaintext(l.get('body')) if l.get('body') else ''
                partner_id = l.get('author_id')[0]
                user = self.env['res.users'].sudo().search([('partner_id', '=', int(partner_id))], limit=1)
                user_name = l.get('author_id')[1]
                for r in l.get('attachment_ids'):
                    attachment_ids.append(r.get('id'))
                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                attachment_obj = self.env['ir.attachment'].search([('id', 'in', attachment_ids)])
                list_attachment_url = []
                for attach in attachment_obj:
                    ir_attachment_url = attach.local_url
                    attachment_url = (web_base_url or '') + (ir_attachment_url or '')
                    val = {
                        'attachment_id': attach.id,
                        'attachment_url': attachment_url,
                        'file_name': attach.name,
                        'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                        'file_size': attach.file_size,
                        'file_type': attach.mimetype,
                    }
                    list_attachment_url.append(val)
                avatar_attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', user.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')],
                    limit=1)
                ir_att_url = avatar_attachment.local_url
                avatar_url = []
                url_val = {
                    'b64_file': avatar_attachment.datas,
                }
                avatar_url.append(url_val)

                notif_domain = [
                    ('res_partner_id', '=', partner_id),
                    ('is_read', '=', False)]

                notif_domain = expression.AND([notif_domain, [('mail_message_id', '=', l.get('id', 0))]])

                notifications = self.env['mail.notification'].sudo().search(notif_domain)
                notifications.write({'is_read': True})

                ids = [n['mail_message_id'] for n in notifications.read(['mail_message_id'])]

                notification = {'type': 'mark_as_read', 'message_ids': [id[0] for id in ids]}
                self.env['bus.bus'].sendone((self._cr.dbname, 'res.partner', partner_id), notification)

                val = {
                    'id': l.get('id', 0),
                    'body': body,
                    'user_id': user.id,
                    'user_name': user_name or '',
                    'department_name': user.department_id.name or '',
                    'avatar_url': avatar_url,
                    'attachment_url': list_attachment_url,
                    'write_date': l.get('date').strftime('%Y-%m-%d %H:%M:%S'),
                    # 'message_type': l.get('message_type')
                }
                list_messages_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(list_message) and len(list_message) != 1:
            # list_messages_order = list_message[(page - 1) * limit: page * limit]
            for l in list_message[(page - 1) * limit: page * limit]:
                attachment_ids = []
                body = tools.html2plaintext(l.get('body')) if l.get('body') else ''
                partner_id = l.get('author_id')[0]
                user = self.env['res.users'].sudo().search([('partner_id', '=', int(partner_id))], limit=1)
                user_name = l.get('author_id')[1]
                for r in l.get('attachment_ids'):
                    attachment_ids.append(r.get('id'))
                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                attachment_obj = self.env['ir.attachment'].search([('id', 'in', attachment_ids)])
                list_attachment_url = []
                for attach in attachment_obj:
                    ir_attachment_url = attach.local_url
                    attachment_url = (web_base_url or '') + (ir_attachment_url or '')
                    val = {
                        'attachment_id': attach.id,
                        'attachment_url': attachment_url,
                        'file_name': attach.name,
                        'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                        'file_size': attach.file_size,
                        'file_type': attach.mimetype,
                    }
                    list_attachment_url.append(val)
                avatar_attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', user.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')],
                    limit=1)
                ir_att_url = avatar_attachment.local_url
                avatar_url = []
                url_val = {
                    'b64_file': avatar_attachment.datas,
                }
                avatar_url.append(url_val)

                notif_domain = [
                    ('res_partner_id', '=', partner_id),
                    ('is_read', '=', False)]

                notif_domain = expression.AND([notif_domain, [('mail_message_id', '=', l.get('id', 0))]])

                notifications = self.env['mail.notification'].sudo().search(notif_domain)
                notifications.write({'is_read': True})

                ids = [n['mail_message_id'] for n in notifications.read(['mail_message_id'])]

                notification = {'type': 'mark_as_read', 'message_ids': [id[0] for id in ids]}
                self.env['bus.bus'].sendone((self._cr.dbname, 'res.partner', partner_id), notification)

                val = {
                    'id': l.get('id', 0),
                    'body': body,
                    'user_id': user.id,
                    'user_name': user_name or '',
                    'department_name': user.department_id.name or '',
                    'avatar_url': avatar_url,
                    'attachment_url': list_attachment_url,
                    'write_date': l.get('date').strftime('%Y-%m-%d %H:%M:%S'),
                    # 'message_type': l.get('message_type')
                }
                list_messages_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(list_message) and len(list_message) != 1:
            # list_messages_order = list_message[(page - 1) * limit:]
            for l in list_message[(page - 1) * limit:]:
                attachment_ids = []
                body = tools.html2plaintext(l.get('body')) if l.get('body') else ''
                partner_id = l.get('author_id')[0]
                user = self.env['res.users'].sudo().search([('partner_id', '=', int(partner_id))], limit=1)
                user_name = l.get('author_id')[1]
                for r in l.get('attachment_ids'):
                    attachment_ids.append(r.get('id'))
                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                attachment_obj = self.env['ir.attachment'].search([('id', 'in', attachment_ids)])
                list_attachment_url = []
                for attach in attachment_obj:
                    ir_attachment_url = attach.local_url
                    attachment_url = (web_base_url or '') + (ir_attachment_url or '')
                    val = {
                        'attachment_id': attach.id,
                        'attachment_url': attachment_url,
                        'file_name': attach.name,
                        'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                        'file_size': attach.file_size,
                        'file_type': attach.mimetype,
                    }
                    list_attachment_url.append(val)
                avatar_attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', user.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')],
                    limit=1)
                ir_att_url = avatar_attachment.local_url
                avatar_url = []
                url_val = {
                    'b64_file': avatar_attachment.datas,
                }
                avatar_url.append(url_val)

                notif_domain = [
                    ('res_partner_id', '=', partner_id),
                    ('is_read', '=', False)]

                notif_domain = expression.AND([notif_domain, [('mail_message_id', '=', l.get('id', 0))]])

                notifications = self.env['mail.notification'].sudo().search(notif_domain)
                notifications.write({'is_read': True})

                ids = [n['mail_message_id'] for n in notifications.read(['mail_message_id'])]

                notification = {'type': 'mark_as_read', 'message_ids': [id[0] for id in ids]}
                self.env['bus.bus'].sendone((self._cr.dbname, 'res.partner', partner_id), notification)

                val = {
                    'id': l.get('id', 0),
                    'body': body,
                    'user_id': user.id,
                    'user_name': user_name or '',
                    'department_name': user.department_id.name or '',
                    'avatar_url': avatar_url,
                    'attachment_url': list_attachment_url,
                    'write_date': l.get('date').strftime('%Y-%m-%d %H:%M:%S'),
                    # 'message_type': l.get('message_type')
                }
                list_messages_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Fetch chat successfully'),
            'list_messages_order': list_messages_order,
            'total_record': len(list_message)
        }
        if not list_messages_order:
            return_data['last_page'] = True
        if list_messages_order and list_message:
            if list_messages_order[-1]['id'] == list_message[-1].get('id', 0):
                return_data['last_page'] = True
        return return_data

    def invite_user(self, member_ids, channel_ids, user):
        limit_channels = len(channel_ids)
        if limit_channels and int(limit_channels) > 100 or int(limit_channels) <= 0:
            return_data = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Chỉ có thể mời người dùng vào 1 lần từ 1 tới 100 nhóm chat!',
            }
            return return_data
        limit_member = len(member_ids)
        if limit_member and int(limit_member) > 100 or int(limit_member) <= 0:
            return_data = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Chỉ có thể mời từ 1 tới 100 người dùng 1 lần cho nhóm chat!',
            }
            return return_data
        user_obs = self.env['res.users'].sudo().search([('id', 'in', member_ids)])
        args = []
        for channel in channel_ids:
            channel_obj = self.search([('id', '=', channel)])
            request_mail_channel = self.env['request.mail.channel'].search([('channel_id', '=', channel)])
            request_obj = request_mail_channel.request_id
            if user.partner_id in channel_obj.channel_partner_ids:
                for user in user_obs:
                    try:
                        channel_obj.channel_last_seen_partner_ids.create({
                            'channel_id': channel_obj.id,
                            'partner_id': user.partner_id.id,
                            'partner_email': user.login
                        })
                    except Exception as e:
                        args.append(e)
                        return_data = {
                            'RESULT': _('ERROR'),
                            'MESSAGE': _('Không thể thêm thành viên vào nhóm!'),
                            'reason': args
                        }
                        return return_data
            else:
                return_data = {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Bạn không có quyền thêm thành viên vào nhóm!'),
                }
                return return_data
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Thêm thành viên thành công!'),
        }
        return return_data

    def get_list_file_channel(self, user, channel_id, limit, page):
        partner = user.partner_id
        channel = self.search([('id', '=', channel_id)])
        list_attachment_url = []
        if partner in channel.channel_partner_ids:
            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
            attachment_obj = self.env['ir.attachment'].search(
                [('res_id', '=', channel.id), ('res_model', '=', 'mail.channel')])
            for attach in attachment_obj:
                # ir_attachment_url = attach.website_url
                ir_attachment_url = attach.local_url
                attachment_url = (web_base_url or '') + (ir_attachment_url or '')
                val = {
                    'id': channel.id,
                    'attachment_id': attach.id,
                    'attachment_url': attachment_url,
                    'file_name': attach.name,
                    'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                    'file_size': attach.file_size,
                    'file_type': attach.mimetype,
                    'b64_file': attach.datas,
                    'user_name': user.partner_id.name or ''
                }
                list_attachment_url.append(val)
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Get list file upload in channel Fail!')
            }
            return return_data
        list_attachment_url_order = []
        number_page = int(len(list_attachment_url) / limit)
        if len(list_attachment_url) % limit != 0:
            number_page += 1
        if page == 1 and len(list_attachment_url) == 1:
            list_attachment_url_order = list_attachment_url[:1]
        if page == 1 and len(list_attachment_url) >= limit and len(list_attachment_url) != 1:
            list_attachment_url_order = list_attachment_url[:limit]
        if page == 1 and len(list_attachment_url) < limit and len(list_attachment_url) != 1:
            list_attachment_url_order = list_attachment_url
        if page > 1 and page <= number_page and page * limit < len(list_attachment_url) and len(
                list_attachment_url) != 1:
            list_attachment_url_order = list_attachment_url[(page - 1) * limit: page * limit]
        if page > 1 and page <= number_page and page * limit >= len(list_attachment_url) and len(
                list_attachment_url) != 1:
            list_attachment_url_order = list_attachment_url[(page - 1) * limit:]
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get list file upload in channel successfully'),
            'list_attachment_url': list_attachment_url_order,
            'total_record': len(list_attachment_url)
        }
        if not list_attachment_url_order:
            return_data['last_page'] = True
        if list_attachment_url_order and list_attachment_url:
            if list_attachment_url_order[-1]['id'] == channel[-1].id:
                return_data['last_page'] = True
        return return_data

    def action_download_file_chat(self, user, channel_id, attachment_ids):
        partner = user.partner_id
        channel = self.env['mail.channel'].sudo().search([('id', '=', channel_id)])
        attachment_obj = self.env['ir.attachment'].sudo().search([('id', 'in', attachment_ids)])
        list_file = []
        if partner in channel.channel_partner_ids:
            for attach in attachment_obj:
                val = {
                    'file_name': attach.name,
                    'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                    'file_size': attach.file_size,
                    'file_type': attach.mimetype,
                    'b64_file': attach.datas,

                }
                list_file.append(val)
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Tải file thất bại!')
            }
            return return_data
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Tải file thành công!'),
            'list_file': list_file
        }
        return return_data

    def chat_channel_search(self, model, channel_id, keyword, limit, page, user):
        result = []
        if channel_id and model == 'res.users':
            channel = self.sudo().search([('id', '=', channel_id)])
            employee = self.env['hr.employee'].sudo().search(
                ['|', '|', ('name', 'ilike', keyword), ('barcode', 'ilike', keyword),
                 ('work_email', 'ilike', keyword)], limit=limit, order='name asc')
            if employee:
                user = self.env['res.users'].sudo().search([('employee_id', 'in', employee.ids)])
                if user:
                    for r in user:
                        if r.partner_id in channel.channel_partner_ids:
                            attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')],
                                limit=1)
                            avatar_url = attachment.datas
                            val = {
                                'user_id': r.id,
                                'user_name': r.partner_id.name or '',
                                'department_name': r.department_id.name if r.department_id else '',
                                'avatar_url': avatar_url,
                            }
                            result.append(val)
                        else:
                            return_data = {
                                'RESULT': _('ERROR'),
                                'MESSAGE': _('Find info Fail!')
                            }
                            return return_data
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Find info successfully'),
            'list_result': result,
        }
        return return_data
