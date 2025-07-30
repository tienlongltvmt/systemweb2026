# # -*- coding: utf-8 -*-
#
# from odoo import fields, models, api, _, tools, http
# import json
# from odoo.http import request, Response
# import logging
# import base64
# from odoo.exceptions import ValidationError
#
# _logger = logging.getLogger(__name__)
#
#
# class UpdateCompleteWorklist(http.Controller):
#     # Update danh mục công việc đã hoàn thành trên app menu
#     @http.route(['/api/v1/update_complete_worklist'], auth='public', type='json', save_session=False, methods=['POST'])
#     def update_complete_worklist(self, **data):
#         res = {}
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             worklist_line_ids = json_value.get('worklist_ids')
#             user = request.env['res.users'].sudo().search([('login', '=', login)])
#             if not user:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Sai thông tin đăng nhập!',
#                 }
#                 return res
#             else:
#                 request.env['bas.token'].check_token(token, user.id)
#             request.env.user = user
#             request.env.uid = user.id
#             check_permission = request.env['request.request']._check_action_permission('update_complete_worklist')
#             if not check_permission:
#                 return {
#                     'RESULT': 'ERROR',
#                     'DATA': {},
#                     'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                     'STATUS_CODE': '04'
#                 }
#         except ValidationError as e:
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Can not get worklist data!',
#                 'reason': e
#             }
#             return res
#         return_data = request.env['request.request'].update_complete_worklist(user, worklist_line_ids)
#
#         return return_data
#
#     # Update danh mục kết quả từ app
#     @http.route(['/api/v1/update_deliverables'], auth='public', type='http', save_session=False, methods=['POST'], csrf=False)
#     def update_deliverables(self, **data):
#         return_data = {}
#         json_value = request.httprequest
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.values.get('login', False)
#             deliverables_line_id = int(json_value.values.get('deliverables_id'))
#             result = json_value.values.get('result')
#             completed = json_value.values.get('completed')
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
#                 if not user.has_permission('sz_user_roles.res_permissions_general_general'):
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL!',
#                         'STATUS_CODE': '04'
#                     }
#
#             request.env.user = user
#             request.env.uid = user.id
#             deliverables_line_obj = request.env['bas.request.deliverables.line'].search([('id', '=', deliverables_line_id)])
#             if completed == 'true':
#                 db_completed = True
#             else:
#                 db_completed = False
#             if deliverables_line_obj:
#                 request_obj = deliverables_line_obj.request_id
#                 if not request_obj or (request and request_obj and user.id != request_obj.user_id.id and user.id != request_obj.created_by_id.id and user.id != request_obj.hr_rate_id.id):
#                     return_data = json.dumps({
#                         "jsonrpc": "2.0",
#                         "id": "null",
#                         "result": {
#                              'RESULT': _('ERROR'),
#                              'MESSAGE': _('Không có thông tin chi tiết công việc!'),
#                         }
#                     })
#                     return return_data
#                 deliverables_line_obj.write({'result': result, 'completed': db_completed})
#                 args = []
#                 deliverables_ids = []
#                 attachment = False
#                 if not file:
#                     deliverables_line_obj.sudo().attachment_ids = [(5,)]
#                 for ufile in file:
#                     try:
#                         data = base64.encodebytes(ufile.read())
#                         if not data:
#                             deliverables_line_obj.sudo().attachment_ids = [(5,)]
#                         else:
#                             attachment_obj = request.env['ir.attachment']
#                             filename = ufile.filename
#                             request.env['bas.token'].validate_file_extension(filename)
#                             already_attachment = attachment_obj.sudo().search(
#                                 [('name', '=', filename), ('res_id', '=', deliverables_line_id), ('res_model', '=', 'bas.request.deliverables.line')])
#                             if data and not already_attachment:
#                                 attachment = attachment_obj.create({
#                                     'name': filename,
#                                     'datas': data,
#                                     'res_model': 'bas.request.deliverables.line',
#                                     'res_id': int(deliverables_line_id),
#                                     'type': 'binary',
#                                     'store_fname': filename,
#                                 })
#                                 deliverables_line_obj.sudo().attachment_ids = [(4, attachment.id)]
#                             if data and already_attachment:
#                                 already_attachment.write({
#                                     'name': filename,
#                                     'datas': data,
#                                     'res_model': 'bas.request.deliverables.line',
#                                     'res_id': int(deliverables_line_id),
#                                     'type': 'binary',
#                                     'store_fname': filename,
#                                 })
#                                 deliverables_ids.append(already_attachment.id)
#                     except ValidationError as e:
#                         args.append("File upload too large %s. Please import file less than 64Mb!" % ufile.filename)
#                         _logger.exception("File upload too large %s. Please import file less than 64Mb!" % ufile.filename)
#                         res = json.dumps({
#                             "jsonrpc": "2.0",
#                             "id": "null",
#                             "result": {
#                                 'RESULT': _('ERROR'),
#                                 'MESSAGE': _('Không thể tải lên file có dung lượng trên 64mb!'),
#                                 'reason': e
#                             }
#                         })
#                         return res
#                 if deliverables_ids:
#                     deliverables_line_obj.sudo().attachment_ids = [(6, 0, deliverables_ids)]
#                 return_data = json.dumps({
#                     "jsonrpc": "2.0",
#                     "id": "null",
#                     "result": {
#                         'RESULT': 'SUCCESS',
#                         'MESSAGE': 'Bạn đã cập nhật danh mục kết quả thành công!',
#                     }
#                 })
#                 return return_data
#             else:
#                 return_data = json.dumps({
#                     "jsonrpc": "2.0",
#                     "id": "null",
#                     "result": {
#                         'RESULT': 'ERROR',
#                         'MESSAGE': 'Không có danh mục kết quả!',
#                     }
#                 })
#                 return return_data
#         except ValidationError as e:
#             res = json.dumps({
#                 "jsonrpc": "2.0",
#                 "id": "null",
#                 "result": {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Can not get deliverables data!',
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
#     # Lấy thông tin kết quả trước khi update
#     @http.route(['/api/v1/get_deliverables_info'], auth='public', type='json', save_session=False, methods=['POST'])
#     def get_deliverables_info(self, **data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             deliverables_line_id = json_value.get('deliverables_id')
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
#                 check_permission = request.env['res.users']._check_action_permission('get_deliverables_info')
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
#                 'MESSAGE': 'Can not get deliverables data!',
#                 'reason': e
#             }
#             return res
#         return_data = request.env['bas.deliverables'].sudo().get_deliverables_info(user, deliverables_line_id)
#
#         return return_data
