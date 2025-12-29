# -*- coding: utf-8 -*-

from odoo import fields, models, api, _, tools, http
import json, html
from odoo.http import request, Response
from odoo.exceptions import ValidationError
import logging
import traceback
import psycopg2

_logger = logging.getLogger(__name__)


class ActionRequest(http.Controller):
    # Update danh mục công việc đã hoàn thành trên app menu
    @http.route(['/api/v1/start_request'], auth='public', type='json', save_session=False, methods=['POST'])
    def start_request(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        try:
            if not header_token:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Thiếu token xác thực',
                    'STATUS_CODE': '01'
                }
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            if not user:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Token không hợp lệ hoặc hết hạn!',
                    'STATUS_CODE': '02'
                }

            request.env.user = user
            request.env.uid = user.id
            check_permission = request.env['request.request']._check_action_permission('start_request')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
                    'STATUS_CODE': '04'
                }

            request_ids = json_value.get('request_ids')

            if not isinstance(request_ids, list) or not all(isinstance(i, int) for i in request_ids):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Danh sách request_ids không hợp lệ!',
                    'STATUS_CODE': '05'
                }

            invalid_requests = request.env['request.request'].sudo().search([
                ('id', 'in', request_ids)
            ])

            for req in invalid_requests:
                if req.parent_id and req.user_id and req.type == 'cms':
                    if req.user_id.id != user.id:
                        return {
                            'RESULT': 'ERROR',
                            'DATA': {},
                            'MESSAGE': 'Bạn không có quyền gửi một số request vì bạn không phải là người thực hiện!',
                            'STATUS_CODE': '04'
                        }

        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                # 'MESSAGE': e.args,
                'MESSAGE': 'Lỗi xác thực!',
                'STATUS_CODE': '01'
            }
            return res
        try:
            return_data = request.env['request.request'].start_request(user, request_ids)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            if isinstance(e, psycopg2.IntegrityError) or isinstance(e, psycopg2.OperationalError) or isinstance(e, psycopg2.ProgrammingError):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Lỗi hệ thống, vui lòng thử lại',
                    'STATUS_CODE': '06'
                }
            else:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': e.args,
                    # 'reason': e,
                    'STATUS_CODE': '06'
                }

    # Hủy hồ sơ trên app
    @http.route(['/api/v1/action_cancel'], auth='public', type='json', save_session=False, methods=['POST'])
    def action_cancel(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        token = header_token.replace('Bearer ', '')
        # login = json_value.get('login', False)
        request_id = json_value.get('request_id')
        reason = json_value.get('reason', False)
        # user = request.env['res.users'].sudo().search([('login', '=', login)])
        files = json_value.get('files', [])
        if reason:
            reason = html.unescape(reason)
        try:

            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return res

        # try:
        check_permission = request.env['request.request']._check_action_permission('action_cancel')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
                'STATUS_CODE': '04'
            }
        try:
            request_obj = request.env['request.request'].search([('id', '=', request_id),
                                                                 '|', '|', ('created_by_id', '=', user.id),
                                                                 ('user_id', '=', user.id),
                                                                 ('hr_rate_id', '=', user.id)])
            if not request_obj:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Không có thông tin công việc!',
                }
            request_obj.with_context(request_action='action_cancel').create_comment_request(
                    user, request_id, f'Lý do hủy: {reason}', files
                )
            request_obj.action_cancel(reason)
            # We move action notify to model function from now
            # request.env['bas.push.noti'].action_push_noti('cancel', request_obj.id)
        except Exception as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS': '05'
            }
            return res
        if request_obj.type == 'cms':
            type_message = 'hồ sơ'
        elif request_obj.type == 'service_desk':
            type_message = 'dịch vụ hỗ trợ'
        else:
            type_message = 'công việc'
        if request_obj.flag_cancel:
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Hủy {} thành công!'.format(type_message)),
                'flag_cancel': request_obj.flag_cancel
            }
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không thể hủy {}!'.format(type_message)),
            }
        return return_data

    # Phân công lại
    @http.route(['/api/v1/action_reasign'], auth='public', type='json', save_session=False, methods=['POST'])
    def action_reasign(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')

        request_ids = json_value.get('request_id')
        comment = json_value.get('comment')
        user_id = json_value.get('user_id')
        assign_department = json_value.get('assign_department', False)
        add_follower = json_value.get('add_follower', True)
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id

            check_permission = request.env['request.request']._check_action_permission('action_reassign')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
                    'STATUS_CODE': '04'
                }
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return res
        try:
            # Reset tiến độ về 0 khi phân công lại trong module KPI
            request_records = request.env['request.request'].browse(request_ids if isinstance(request_ids, list) else [request_ids])
            for req in request_records:
                if hasattr(req, 'kpi_id') and (req.kpi_id or req.kpi_assign_id or req.kpi_plan_id or req.kpi_objective_year_main_id):
                    req.write({'request_progress': 0})
            
            return_data = request.env['request.request'].action_reasign(user_id, request_ids, comment, assign_department, add_follower)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # tu choi request
    @http.route(['/api/v1/action_refuse'], auth='public', type='json', save_session=False, methods=['POST'])
    def action_refuse(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        request_id = json_value.get('request_id')
        comment = json_value.get('comment')
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            check_permission = request.env['request.request']._check_action_permission('api_action_refuse')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
                    'STATUS_CODE': '04'
                }

        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return res

        try:
            return_data = request.env['request.request'].api_action_refuse(request_id, comment, user)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # cho xac nhan nhan hoan thanh request
    # @http.route(['/api/v1/action_wait_done'], auth='public', type='json', save_session=False, methods=['POST'])
    # def action_wait_done(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     request_id = json_value.get('request_id')
    #     wait_done_reason = json_value.get('wait_done_reason', '')
    #     attachment_ids = json_value.get('attachment_ids', [])
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         user = request.env['bas.token'].check_token(token)
    #         request.env.user = user
    #         request.env.uid = user.id
    #         check_permission = request.env['request.request']._check_action_permission('api_action_wait_done')
    #         if not check_permission:
    #             return {
    #                 'RESULT': 'ERROR',
    #                 'DATA': {},
    #                 'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
    #                 'STATUS_CODE': '04'
    #             }
    #     except Exception as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '01'
    #         }
    #         return res
    #     try:
    #         return_data = request.env['request.request'].api_action_wait_done(request_id, user, wait_done_reason,
    #                                                                           attachment_ids)
    #         return return_data
    #     except Exception as e:
    #         request.env.cr.rollback()
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '05'
    #         }

    # hoan thanh request = action danh gia cong viec --> Upgrade API common V2
    # @http.route(['/api/v1/action_done'], auth='public', type='json', save_session=False, methods=['POST'])
    # def action_done(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     request_id = json_value.get('request_id')
    #     done_reason = json_value.get('done_reason', False)
    #     files = json_value.get('files', [])
    #     action_type = json_value.get('action_type', False)
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         user = request.env['bas.token'].check_token(token)
    #         request.env.user = user
    #         request.env.uid = user.id
    #         check_permission = request.env['request.request']._check_action_permission('api_action_done')
    #         if not check_permission:
    #             return {
    #                 'RESULT': 'ERROR',
    #                 'DATA': {},
    #                 'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
    #                 'STATUS_CODE': '04'
    #             }
    #     except Exception as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '01'
    #         }
    #         return res
    #     try:
    #         request_model = request.env['request.request']
    #         if action_type == 'confirm_done':
    #             request_model.with_context(request_action='action_confirm_done').create_comment_request(
    #                 user, request_id, f'Ý kiến xác nhận hoàn thành: {done_reason}', files
    #             )
    #         return_data = request_model.api_action_done(
    #             request_id,  done_reason, action_type
    #         )
    #         return return_data
    #     except Exception as e:
    #         request.env.cr.rollback()
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '05'
    #         }

    # Từ chối hoàn thành công việc --> Upgrade API common V2
    # @http.route(['/api/v1/action_refuse_done'], auth='public', type='json', save_session=False, methods=['POST'])
    # def action_refuse_done(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     request_id = json_value.get('request_id')
    #     comment = json_value.get('comment', False)
    #     files = json_value.get('files', [])
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         user = request.env['bas.token'].check_token(token)
    #         request.env.user = user
    #         request.env.uid = user.id
    #         check_permission = request.env['request.request']._check_action_permission('api_action_refuse_done')
    #         if not check_permission:
    #             return {
    #                 'RESULT': 'ERROR',
    #                 'DATA': {},
    #                 'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_REQUEST',
    #                 'STATUS_CODE': '04'
    #             }
    #     except Exception as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '01'
    #         }
    #         return res
    #
    #     try:
    #         request.env['request.request'].with_context(request_action='action_reject_done').create_comment_request(
    #             user, request_id, f'Lý do từ chối hoàn thành: {comment}', files
    #         )
    #         return_data = request.env['request.request'].api_action_refuse_done(request_id, comment, user)
    #         return return_data
    #     except Exception as e:
    #         request.env.cr.rollback()
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '05'
    #         }

    # Download file chọn trên màn hình chi tiết công việc
    @http.route(['/api/v1/download_file_in_request'], auth='public', type='json', save_session=False, methods=['POST'])
    def action_download_file_request(self, **post_data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')

        attachment_ids = json_value.get('attachment_ids', False)
        request_id = json_value.get('request_id', False)
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'reason': '01'
            }
            return res
        request_request = request.env['request.request'].search([('id', '=', request_id)])
        request_request.check_detail_request_security()
        try:
            return_data = request.env['request.request'].sudo().action_download_file_request(user, request_id, attachment_ids)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'reason': '05'
            }

    # # danh sach mã đơn vị cơ sở
    # @http.route(['/api/v1/get_list_unit_code'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_list_unit_code(self, **post_data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         limit = json_value.get('limit', False)
    #         page = json_value.get('page', False)
    #         key_word = json_value.get('key_word', False)
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if limit and int(limit) > 100 or int(limit) <= 0:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
    #             }
    #             return res
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Sai thông tin đăng nhập!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #
    #     return_data = request.env['bas.unit.code'].get_list_unit_code(user, limit, page, key_word)
    #
    #     return return_data
