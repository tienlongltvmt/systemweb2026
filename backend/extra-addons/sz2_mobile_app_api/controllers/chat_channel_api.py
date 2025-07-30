# # -*- coding: utf-8 -*-
#
# from odoo import fields, models, api, _, tools, http
# from datetime import datetime, date, time, timedelta
# from odoo.exceptions import ValidationError, UserError
# from dateutil.relativedelta import relativedelta
# import json
# from odoo.http import request, Response
# import logging
# import base64
# from pyfcm import FCMNotification
#
# _logger = logging.getLogger(__name__)
#
#
# class ChatChannelScreen(http.Controller):
#     # màn hình list chat channel
#     @http.route(['/api/v1/list_chat_channel'], auth='public', type='json', save_session=False, methods=['POST'])
#     def get_list_chat(self, **post_data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             limit = json_value.get('limit', False)
#             page = json_value.get('page', False)
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if limit and int(limit) > 100 or int(limit) <= 0:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
#                 }
#                 return res
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra',
#                 'reason': e
#             }
#             return res
#
#         return_data = request.env['mail.channel'].sudo().get_list_chat(user, limit, page)
#
#         return return_data
#
#     # màn hình list chat member
#     @http.route(['/api/v1/list_chat_member'], auth='public', type='json', save_session=False, methods=['POST'])
#     def get_list_chat_member(self, **post_data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             channel_id = json_value.get('channel_id', False)
#             limit = json_value.get('limit')
#             page = json_value.get('page')
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if limit and int(limit) > 100 or int(limit) <= 0:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
#                 }
#                 return res
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra',
#                 'reason': e
#             }
#             return res
#
#         return_data = request.env['mail.channel'].sudo().get_list_chat_member(channel_id, limit, page, user)
#
#         return return_data
#
#     # Màn hình Tạo nhóm trao đổi
#     @http.route(['/api/v1/create_chat_channel'], auth='public', type='json', save_session=False, methods=['POST'])
#     def create_chat_channel(self, **post_data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             values = json_value.get('data', {})
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra',
#                 'reason': e
#             }
#             return res
#
#         return_data = request.env['mail.channel'].sudo().create_chat_channel(values, user)
#
#         return return_data
#
#     # Màn hình chat: Lấy message cũ
#     @http.route(['/api/v1/message_fetch'], auth='public', type='json', save_session=False, methods=['POST'])
#     def message_fetch(self, **post_data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             domain = []
#             limit = json_value.get('limit', False)
#             page = json_value.get('page', False)
#             channel_ids = json_value.get('channel_ids', False)
#             from_date = json_value.get('from_date', False)
#             to_date = json_value.get('to_date', False)
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if limit and int(limit) > 100 or int(limit) <= 0:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
#                 }
#                 return res
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#                 request.env.user = user
#                 request.env.uid = user.id
#                 check_permission = request.env['res.users']._check_action_permission('statistical_all_request')
#                 if not check_permission:
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                         'STATUS_CODE': '04'
#                     }
#
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra',
#                 'reason': e
#             }
#             return res
#
#         return_data = request.env['mail.channel'].sudo().get_message_fetch(domain, limit=limit,
#                                                                            moderated_channel_ids=channel_ids, page=page,
#                                                                            user=user, from_date=from_date, to_date=to_date)
#
#         return return_data
#
#     # Màn hình chat: Gửi tin nhắn
#     @http.route(['/api/v1/message_post'], auth='public', type='http', save_session=False, methods=['POST'], csrf=False)
#     def message_post(self, **post_data):
#         json_value = request.httprequest
#         header_token = request.httprequest.headers.get('authorization')
#         return_data = {}
#         args = []
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.values.get('login', False)
#             message = json_value.values.get('message', '')
#             channel_id = int(json_value.values.get('channel_id', False))
#             file = json_value.files.getlist('file')
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if not user:
#                 res = json.dumps({
#                     "jsonrpc": "2.0",
#                     "id": "null",
#                     "result": {
#                         'RESULT': 'ERROR',
#                         'MESSAGE': 'Sai thông tin đăng nhập!',
#                     }
#                 })
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#             request.env.user = user
#             request.env.uid = user.id
#             author_id = user.partner_id.id
#             channel = request.env['mail.channel'].search([('id', '=', channel_id)])
#             if channel:
#                 if user.partner_id in channel.channel_partner_ids:
#                     attachment_ids = []
#                     for ufile in file:
#                         attachment_obj = request.env['ir.attachment']
#                         filename = ufile.filename
#                         try:
#                             data = base64.encodebytes(ufile.read())
#                             already_attachment = False
#                             mail_compose_message = '0'
#                             if data and not already_attachment:
#                                 request.env['bas.token'].validate_file_extension(ufile.filename)
#                                 attachment = attachment_obj.create({
#                                     'name': filename,
#                                     'datas': data,
#                                     'res_model': 'mail.compose.message',
#                                     'res_id': int(mail_compose_message),
#                                     'type': 'binary'
#                                 })
#                                 attachment_ids.append(attachment.id)
#                         except Exception as e:
#                             args.append(e.args[0])
#                             _logger.exception(e)
#                             res = json.dumps({
#                                 "jsonrpc": "2.0",
#                                 "id": "null",
#                                 "result": {
#                                     'RESULT': _('ERROR'),
#                                     'MESSAGE': _('Khổng thể tải lên file!'),
#                                     'reason': args
#                                 }
#                             })
#                             return res
#                     if attachment_ids:
#                         message = channel.message_post(body=message, author_id=author_id, message_type="comment",
#                                                        subtype_xmlid="mail.mt_comment",
#                                                        attachment_ids=attachment_ids)
#                     else:
#                         message = channel.message_post(body=message, author_id=author_id, message_type="comment",
#                                                        subtype_xmlid="mail.mt_comment")
#                     return_data = {
#                         'RESULT': _('SUCCESS'),
#                         'MESSAGE': _('Gửi tin nhắn thành công!'),
#                     }
#                 else:
#                     return_data = {
#                         'RESULT': _('ERROR'),
#                         'MESSAGE': _('Không tìm thấy thông tin nhóm trao đổi!'),
#                     }
#         except Exception as e:
#             args.append(e.args[0])
#             _logger.exception(e)
#             res = json.dumps({
#                 "jsonrpc": "2.0",
#                 "id": "null",
#                 "result": {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Không có thông tin nhóm trao đổi!',
#                     'reason': args
#                 }
#             })
#             return res
#
#         return json.dumps({
#             "jsonrpc": "2.0",
#             "id": "null",
#             "result": return_data
#         })
#
#     # Màn hình chat: Invite user
#     @http.route(['/api/v1/invite_user'], auth='public', type='json', save_session=False, methods=['POST'])
#     def invite_user(self, **post_data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             channel_ids = json_value.get('channel_ids', False)
#             member_ids = json_value.get('member_ids', False)
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#                 request.env.user = user
#                 request.env.uid = user.id
#                 check_permission = request.env['mail.channel']._check_action_permission('invite_user')
#                 if not check_permission:
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                         'STATUS_CODE': '04'
#                     }
#
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra',
#                 'reason': e
#             }
#             return res
#
#         return_data = request.env['mail.channel'].sudo().invite_user(member_ids, channel_ids, user)
#
#         return return_data
#
#     # DS file đã chia sẻ trong nhóm chat
#     @http.route(['/api/v1/list_file_in_channel'], auth='public', type='json', save_session=False, methods=['POST'])
#     def get_list_file_channel(self, **post_data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             channel_id = json_value.get('channel_id', False)
#             limit = json_value.get('limit', False)
#             page = json_value.get('page', False)
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if limit and int(limit) > 100 or int(limit) <= 0:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
#                 }
#                 return res
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra',
#                 'reason': e
#             }
#             return res
#
#         return_data = request.env['mail.channel'].sudo().get_list_file_channel(user, channel_id, limit, page)
#
#         return return_data
#
#     # Download file chọn trên màn hình chat
#     @http.route(['/api/v1/download_file_in_chat'], auth='public', type='json', save_session=False, methods=['POST'])
#     def action_download_file_chat(self, **post_data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             attachment_ids = json_value.get('attachment_ids', False)
#             channel_id = json_value.get('channel_id', False)
#             request_id = json_value.get('request_id', False)
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Không có thông tin file download!',
#                 'reason': e
#             }
#             return res
#         return_data = request.env['mail.channel'].sudo().action_download_file_chat(user, channel_id, attachment_ids)
#         return return_data
#
#     # màn hình search cho chat
#     @http.route(['/api/v1/chat_channel_search'], type='json', save_session=False, auth="public", methods=['POST'])
#     def chat_channel_search(self, **post):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             model = json_value.get('model', False)
#             channel_id = json_value.get('channel_id', False)
#             key_word = json_value.get('key_word', False)
#             page = json_value.get('page')
#             limit = json_value.get('limit')
#             if limit and int(limit) > 100 or int(limit) <= 0:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
#                 }
#                 return res
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra',
#                 'reason': e
#             }
#             return res
#
#         return_data = request.env['mail.channel'].sudo().chat_channel_search(model, channel_id, key_word, limit, page, user)
#         return return_data
