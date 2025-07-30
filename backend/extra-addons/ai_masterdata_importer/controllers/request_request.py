# -*- coding: utf-8 -*-

from odoo import http
from odoo.http import request
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestRequest(http.Controller):

    @http.route('/api/v2/request_requests/<action>', auth='public', type='json', save_session=False, methods=["POST"])
    def request_request(self, action=None):
        """
            Publish api request request
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        if action == 'update':
            if not env['request.request']._check_action_permission('update_request'):
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : REQUEST_GENENAL',
                    'STATUS_CODE': '04'
                }
            request_id = request.jsonrequest.get('request_id')
            request_request = env['request.request'].search([('id', '=', request_id)])
            request_request.check_detail_request_security()
            data = request.jsonrequest.get('data', {})
            try:
                rec = env['request.request'].search([('id', '=', request_id)])
                rec.check_detail_request_security()
                env['request.request'].update_data(request_id, data)
                return {
                    'RESULT': 'SUCCESS',
                    'MESSAGE': 'Sửa bản ghi thành công',
                    'STATUS_CODE': '00'
                }
            except Exception as e:
                env.cr.rollback()
                _logger.error(traceback.format_exc())
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Sửa bản ghi không thành công',
                    'REASON': e.__repr__(),
                    'STATUS_CODE': '06'
                }

    # @http.route('/api/v2/get_request_evaluation_work', auth='public', type='json', save_session=False, methods=['POST'])
    # def get_request_evaluation_work(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #     try:
    #         res = env['request.request'].get_request_evaluation_work(request_id)
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }
    #
    # @http.route('/api/v2/action_evaluation_work', auth='public', type='json', save_session=False, methods=['POST'])
    # def action_evaluation_work(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     executor_id = request.jsonrequest.get('executor_id')
    #     department = request.jsonrequest.get('department')
    #     quality_of_work = request.jsonrequest.get('quality_of_work')
    #     comment = request.jsonrequest.get('comment')
    #     personal_attitude = request.jsonrequest.get('personal_attitude')
    #     comment_attitude = request.jsonrequest.get('comment_attitude')
    #     progress_rate = request.jsonrequest.get('progress_rate')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #     try:
    #         res = env['request.request'].action_evaluation_work(request_id, executor_id, department, quality_of_work, comment,
    #                                                             personal_attitude, comment_attitude, progress_rate)
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }
