# # -*- coding: utf-8 -*-
#
# from odoo import fields, models, api, _, tools, http
# import json
# from odoo.http import request, Response
# from odoo.exceptions import ValidationError
#
#
# class StatisticalRequest(http.Controller):
#     # Thống kê công việc cá nhân, phòng ban, dự án
#     @http.route(['/api/v1/statistical_all_rate_request'], auth='public', type='json', save_session=False, methods=['POST'])
#     def statistical_all_request(self, **data):
#         try:
#             json_value = request.jsonrequest.copy()
#             header_token = request.httprequest.headers.get('authorization')
#             args = []
#             try:
#                 token = header_token.replace('Bearer ', '')
#                 login = json_value.get('login', False)
#                 type = json_value.get('type', False)
#                 param = False
#                 if type == 'user':
#                     param = json_value.get('user_id', False)
#                 if type == 'department':
#                     param = json_value.get('department_id', False)
#                 if type == 'project':
#                     param = json_value.get('project_id', False)
#                 # from_date = json_value.get('from_date', False)
#                 # to_date = json_value.get('to_date', False)
#                 date_type = json_value.get('date_type', False)
#                 user = request.env['res.users'].sudo().search([('login', '=', login)])
#                 if not user:
#                     res = {
#                         'RESULT': 'ERROR',
#                         'MESSAGE': 'Sai thông tin đăng nhập!',
#                     }
#                     return res
#                 else:
#                     request.env['bas.token'].check_token(token, user.id)
#                     request.env.user = user
#                     request.env.uid = user.id
#                     check_permission = request.env['res.users']._check_action_permission('statistical_all_request')
#                     if not check_permission:
#                         return {
#                             'RESULT': 'ERROR',
#                             'DATA': {},
#                             'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                             'STATUS_CODE': '04'
#                         }
#
#                 if not date_type:
#                     res = {
#                         'RESULT': 'ERROR',
#                         'MESSAGE': 'Thiếu thông tin filter date!',
#                     }
#                     return res
#             except ValidationError as e:
#                 args.append(e.args[0])
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Không thể lấy thông tin thống kê!',
#                     'reason': e
#                 }
#                 return res
#             return_data = request.env['res.users'].sudo().statistical_all_request(date_type, type, param)
#
#             return return_data
#         except:
#             return {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Đã có lỗi xảy ra'
#             }
#
#     # Thống kê chi tiết đánh giá chất lượng
#     @http.route(['/api/v1/statistical_quality_rating_detail'], auth='public', type='json', save_session=False, methods=['POST'])
#     def statistical_quality_rating_detail(self, **data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         args = []
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             rate = json_value.get('rate', False)
#             limit = json_value.get('limit', 1)
#             page = json_value.get('page', 1)
#             type = json_value.get('type', False)
#             date_type = json_value.get('date_type', False)
#             param = False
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
#                 check_permission = request.env['request.request']._check_action_permission('statistical_quality_rating_detail')
#                 if not check_permission:
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                         'STATUS_CODE': '04'
#                     }
#             if not date_type:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Thiếu thông tin filter date!',
#                 }
#                 return res
#             if type == 'user':
#                 param = user.id
#             if type == 'department':
#                 param = json_value.get('department_id', False)
#             if type == 'project':
#                 param = json_value.get('project_id', False)
#             # from_date = json_value.get('from_date', False)
#             # to_date = json_value.get('to_date', False)
#         except ValidationError as e:
#             args.append(e.args[0])
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Không thể lấy thông tin thống kê!',
#                 'reason': e
#             }
#             return res
#         try:
#             return_data = request.env['request.request'].statistical_quality_rating_detail(date_type, user, rate, limit, page, type, param)
#         except ValidationError as e:
#             args.append(e.args[0])
#             return {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Không thể tính toán thông tin thống kê',
#                 'reason': e
#             }
#         return return_data
#
#     # Thống kê chi tiết đánh giá thái độ nhân sự
#     @http.route(['/api/v1/statistical_attitude_rating_detail'], auth='public', type='json', save_session=False, methods=['POST'])
#     def statistical_attitude_rating_detail(self, **data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         args = []
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             rate = json_value.get('rate', False)
#             limit = json_value.get('limit', 1)
#             page = json_value.get('page', 1)
#             type = json_value.get('type', False)
#             date_type = json_value.get('date_type', False)
#             param = False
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
#                 check_permission = request.env['request.request']._check_action_permission('statistical_attitude_rating_detail')
#                 if not check_permission:
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                         'STATUS_CODE': '04'
#                     }
#             if not date_type:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Thiếu thông tin filter date!',
#                 }
#                 return res
#             if type == 'user':
#                 param = user.id
#             if type == 'department':
#                 param = json_value.get('department_id', False)
#             if type == 'project':
#                 param = json_value.get('project_id', False)
#             # from_date = json_value.get('from_date', False)
#             # to_date = json_value.get('to_date', False)
#         except ValidationError as e:
#             args.append(e.args[0])
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Không thể lấy thông tin thống kê!',
#                 'reason': e
#             }
#             return res
#         return_data = request.env['request.request'].statistical_attitude_rating_detail(date_type, user, rate, limit, page, type, param)
#
#         return return_data
#
#     # Thống kê Chi tiết tiến độ, đánh giá công việc
#     @http.route(['/api/v1/statistical_progress_rating_detail'], auth='public', type='json', save_session=False, methods=['POST'])
#     def statistical_progress_rating_detail(self, **data):
#         json_value = request.jsonrequest.copy()
#         header_token = request.httprequest.headers.get('authorization')
#         args = []
#         try:
#             token = header_token.replace('Bearer ', '')
#             login = json_value.get('login', False)
#             rate = json_value.get('rate', False)
#             type = json_value.get('type', False)
#             date_type = json_value.get('date_type', False)
#             limit = json_value.get('limit')
#             page = json_value.get('page')
#             param = False
#             if type == 'user':
#                 param = json_value.get('user_id', False)
#             if type == 'department':
#                 param = json_value.get('department_id', False)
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
#                 check_permission = request.env['res.users']._check_action_permission('statistical_progress_rating_detail')
#                 if not check_permission:
#                     return {
#                         'RESULT': 'ERROR',
#                         'DATA': {},
#                         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
#                         'STATUS_CODE': '04'
#                     }
#
#             if not date_type:
#                 res = {
#                     'RESULT': 'ERROR',
#                     'MESSAGE': 'Thiếu thông tin filter date!',
#                 }
#                 return res
#         except ValidationError as e:
#             args.append(e.args[0])
#             res = {
#                 'RESULT': 'ERROR',
#                 'MESSAGE': 'Không thể lấy thông tin tiến độ, đánh giá!',
#                 'reason': e
#             }
#             return res
#         return_data = request.env['res.users'].sudo().statistical_progress_rating_detail(date_type, type, rate, param, limit, page)
#
#         return return_data
