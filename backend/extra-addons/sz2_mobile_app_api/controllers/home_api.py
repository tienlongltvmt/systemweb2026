# -*- coding: utf-8 -*-

from odoo import fields, models, api, _, tools, http
from datetime import datetime, date, time, timedelta
from odoo.exceptions import ValidationError, UserError
from dateutil.relativedelta import relativedelta
import json
from odoo.http import request, Response


class HomeScreen(http.Controller):

    # nhân bản công việc
    @http.route(['/api/v1/clone_request'], auth='public', type='json', save_session=False, methods=['POST'])
    def clone_receive_request(self, **post_data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        request_id = json_value.get('request_id', False)
        template_id = json_value.get('template_id', False)
        for_bidding_request = json_value.get('for_bidding_request', False)
        try:
            token = header_token.replace('Bearer ', '')

            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except ValidationError as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }

        check_permission = request.env['request.request']._check_action_permission('clone_request')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
                'STATUS_CODE': '04'
            }
        try:
            if request_id:
                request_request = request.env['request.request'].search([('id', '=', request_id)])
                request_request.check_detail_request_security()
                return_data = request.env['request.request'].clone_request(request_id, user, for_bidding_request=for_bidding_request)
            else:
                return_data = request.env['request.template'].clone_request(template_id, user, for_bidding_request=for_bidding_request)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # màn hình detail công việc nhận: Tạo comment
    @http.route(['/api/v1/create_comment_request'], auth='public', type='http', save_session=False, methods=['POST'], csrf=False)
    def create_comment_request(self, **post_data):
        json_value = request.httprequest
        header_token = request.httprequest.headers.get('authorization')

        request_id = int(json_value.values.get('request_id', False))
        comment = json_value.values.get('comment', False)
        file = json_value.files.getlist('file')

        try:
            token = header_token.replace('Bearer ', '')

            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            check_permission = request.env['request.request']._check_action_permission('create_comment_request')
            if not check_permission:
                res = {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
                    'STATUS_CODE': '04'
                }
                return json.dumps({
                    "jsonrpc": "2.0",
                    "id": "null",
                    "result": res
                })
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return json.dumps({
                "jsonrpc": "2.0",
                "id": "null",
                "result": res
            })
        try:
            return_data = request.env['request.request'].with_context(
                request_action='discussion'
            ).create_comment_request(user, request_id, comment, file)

            return json.dumps({
                "jsonrpc": "2.0",
                "id": "null",
                "result": return_data
            })
        except Exception as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '04'
            }
            return json.dumps({
                "jsonrpc": "2.0",
                "id": "null",
                "result": res
            })

    # # màn hình danh sách phòng ban được phân quyền
    # @http.route(['/api/v1/get_concurrently_department'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_concurrently_department(self, **post_data):
    #     # res = {}
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     is_department_request = json_value.get('is_department_request', False)
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #
    #         user = request.env['bas.token'].check_token(token)
    #         request.env.user = user
    #         request.env.uid = user.id
    #     except ValidationError as e:
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Missing input value!',
    #             'reason': e
    #         }
    #
    #     return_data = request.env['bas.group.department'].get_concurrently_department(user, is_department_request)
    #
    #     return return_data

    # chọn phòng ban phân quyền để truy cập
    # @http.route(['/api/v1/post_concurrently_department'], auth='public', type='json', save_session=False, methods=['POST'])
    # def post_concurrently_department(self, **post_data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         group_department_id = json_value.get('group_department_id', False)
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #         if not group_department_id:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Không có thông tin phòng ban phân quyền!',
    #             }
    #             return res
    #     except ValidationError as e:
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Missing input value!',
    #             'reason': e
    #         }
    #
    #     return_data = request.env['bas.group.department'].post_concurrently_department(user, group_department_id)
    #
    #     return return_data

    # màn hình lấy danh sách nhóm chức năng theo phòng ban
    @http.route(['/api/v1/get_service_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_service_info(self, **post_data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        try:
            token = header_token.replace('Bearer ', '')
            limit = json_value.get('limit')
            page = json_value.get('page')
            department_id = json_value.get('department_id', False)
            key_word = json_value.get('key_word', False)
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            check_permission = request.env['request.request']._check_action_permission('get_service_info')
            check_config_request_rule = json_value.get('check_config_request_rule', False)
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
                    'STATUS_CODE': '04'
                }
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }

        if limit and int(limit) > 100 or int(limit) <= 0:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
            }
            return res
        try:
            return_data = request.env['request.request'].get_service_info(user, department_id, limit, page, key_word,
                                                                          check_config_request_rule)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }
