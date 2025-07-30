from odoo import http, _
from odoo.http import request
from odoo.exceptions import ValidationError
import json
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class Attachments(http.Controller):
    @http.route('/api/v2/upload_request_action_attachments', auth='public', save_session=False, csrf=False, methods=['POST'])
    def upload_request_action_attachments(self):
        filedatas = request.httprequest.files.getlist('file')
        request_id = request.params['request_id']
        request_action = request.params.get('request_action', None)
        protected_attachments = request.params.get('protected_attachments', [])
        if isinstance(protected_attachments, str):
            protected_attachments = [value == 'true' for value in protected_attachments.split(',') if value]

        if request_action == 'action_wait_done':
            request_action = 'action_done'
        env, error = common.authenticate_user(request)
        json_response = {
            "jsonrpc": "2.0",
            "id": None,
            "result": None
        }
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        if not env['request.request']._check_action_permission('upload_request_attachment'):
            res = {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền: REQUEST_GENERAL',
                'STATUS_CODE': '04'
            }
            json_response.update(result=res)
            return request.make_response(json.dumps(json_response), headers=[('Content-Type', 'application/json')])
        try:
            request_request = env['request.request'].search([('id', '=', request_id)])
            request_request.check_detail_request_security()
            created_attachments = env['request.request'].upload_request_action_attachments(
                filedatas, request_id, request_action, protected_attachments=protected_attachments
            )
            json_response.update(result={
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Thêm file phê duyệt thành công'),
                'STATUS_CODE': '00',
                'attachment_ids': created_attachments.ids
            })
            return request.make_response(json.dumps(json_response), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            json_response.update(result=res)
            return request.make_response(json.dumps(json_response), headers=[('Content-Type', 'application/json')])

    # @http.route('/api/v2/get_approve_attachment_from_request', auth='public', type="json", save_session=False, methods=['POST'])
    # def get_approve_attachment_from_request(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #     try:
    #         res = env['request.request'].get_approve_attachment_from_request(request_id)
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }

    # @http.route('/api/v2/create_done_attachment', auth='public', csrf=False, save_session=False, methods=['POST'])
    # def create_done_attachment(self):
    #     filedatas = request.httprequest.files.getlist('file')
    #     request_id = request.params['request_id']
    #     request_action = request.params.get('request_action', None)
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
    #
    #     request_obj = env['request.request'].search([('id', '=', request_id)])
    #     if not request_obj:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Không tìm thấy chi tiết công việc!',
    #             'STATUS_CODE': '02'
    #         }
    #         return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
    #     try:
    #         res = request_obj.create_done_attachment(filedatas, request_action)
    #
    #         return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }
    #         return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # @http.route('/api/v2/get_done_attachment_from_request', auth='public', type="json", save_session=False, methods=['POST'])
    # def get_done_attachment_from_request(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #
    #     request_obj = env['request.request'].search([('id', '=', request_id)])
    #     if not request_obj:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Không tìm thấy chi tiết công việc!',
    #             'STATUS_CODE': '02'
    #         }
    #         return res
    #     try:
    #         res = request_obj.get_done_attachment_from_request()
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }


    # @http.route('/api/v2/get_done_approve_attachment_from_request', auth='public', type="json", save_session=False, methods=['POST'])
    # def get_done_approve_attachment_from_request(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #
    #     request_obj = env['request.request'].search([('id', '=', request_id)])
    #     if not request_obj:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Không tìm thấy chi tiết công việc!',
    #             'STATUS_CODE': '02'
    #         }
    #         return res
    #     try:
    #         res = request_obj.get_done_approve_attachment_from_request()
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }

    # wait done attachment api
    # @http.route('/api/v2/create_wait_done_attachment', auth='public', csrf=False, save_session=False, methods=['POST'])
    # def create_wait_done_attachment(self):
    #     filedatas = request.httprequest.files.getlist('file')
    #     request_id = request.params['request_id']
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
    #
    #     request_obj = env['request.request'].search([('id', '=', request_id)])
    #     if not request_obj:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Không tìm thấy chi tiết công việc!',
    #             'STATUS_CODE': '02'
    #         }
    #         return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
    #
    #     try:
    #         res = request_obj.create_wait_done_attachment(filedatas)
    #
    #         return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }
    #         return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # @http.route('/api/v2/get_wait_done_attachment_from_request', auth='public', type="json", save_session=False, methods=['POST'])
    # def get_wait_done_attachment_from_request(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #
    #     request_obj = env['request.request'].search([('id', '=', request_id)])
    #     if not request_obj:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Không tìm thấy chi tiết công việc!',
    #             'STATUS_CODE': '02'
    #         }
    #         return res
    #     try:
    #         res = request_obj.get_wait_done_attachment_from_request()
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }
