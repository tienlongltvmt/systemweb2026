# # -*- coding: utf-8 -*-
#
# from odoo import fields, models, api, _, tools, http
# import json
# from odoo.http import request, Response
# from odoo.exceptions import ValidationError, AccessError
#
#
# class ListNotification(http.Controller):
#     # Lấy danh sách notification từ mongo db cho web + app
#     @http.route(['/api/v1/list_notification'], auth='public', type='json', save_session=False, methods=['POST'])
#     def get_list_notification(self, **data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         args = []
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             limit = json_value.get('limit', False)
#             page = json_value.get('page', False)
#             filter_conditions = json_value.get('filter_conditions', False)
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
#                 check_permission = request.env['request.request']._check_action_permission('get_list_notification')
#                 if not check_permission:
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                         'STATUS_CODE': '04'
#                     }
#         except AccessError as e:
#             request.env.cr.rollback()
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': e.args[0],
#                 'STATUS_CODE': '04'
#             }
#             return res
#         except ValidationError as e:
#             request.env.cr.rollback()
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': e.args[0],
#                 'STATUS_CODE': '05'
#             }
#             return res
#         except Exception as e:
#             request.env.cr.rollback()
#             return {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': e.args,
#                 'STATUS_CODE': '06'
#             }
#         return_data = request.env['request.request'].get_list_notification(user, limit, page, filter_conditions)
#
#         return return_data
#
#     # Ghi thông tin đã đọc thông báo vào mongo db
#     @http.route(['/api/v1/read_notification'], auth='public', type='json', save_session=False, methods=['POST'])
#     def read_notification(self, **data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         args = []
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             noti_mongo_id = json_value.get('_id', False)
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
#                 check_permission = request.env['request.request']._check_action_permission('read_notification')
#                 if not check_permission:
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                         'STATUS_CODE': '04'
#                     }
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': e,
#             }
#             return res
#         return_data = request.env['request.request'].read_notification(user, noti_mongo_id)
#
#         return return_data
#
