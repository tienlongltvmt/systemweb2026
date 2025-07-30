# Created by trananhdung on 04/01/2022
# -*- coding: utf-8 -*-


import os, json
from odoo.tools.config import config
from odoo.http import Controller, route, request, content_disposition
from odoo.addons.ai_masterdata_importer.controllers import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class Main(Controller):

    @route('/api/v2/request_fund/<action>', auth='public', type='json', save_session=False, methods=['POST'])
    def request_fund_controller(self, action):
        """

        @param action:
        @return:
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            if action == 'list':
                limit = request.jsonrequest.get('limit', 100)
                if not env['ir.config_parameter'].check_limit_records_response(limit):
                    return {
                        "RESULT": "ERROR",
                        "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                        "STATUS_CODE": "05"
                    }
                page = request.jsonrequest.get('page', 1)
                filter_condition = request.jsonrequest.get('filter_condition', {})
                records, total_records = env['request.fund'].get_list(filter_condition, limit, page)
                return {
                    'RESULT': 'SUCCESS',
                    'DATA': records,
                    'TOTAL_RECORDS': total_records
                }
            elif action == 'update':
                data = request.jsonrequest.get('data', [])
                request_id = request.jsonrequest.get('request_id', False)
                status, msg = env['request.fund'].action_update(request_id, data)
                return {
                    'RESULT': status,
                    'MESSAGE': msg,
                    'STATUS_CODE': '00'
                }
            else:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Action is not implement!'
                }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @route('/api/v2/request_request/bypass_rejection', auth='public', type='json', save_session=False, methods=['POST'])
    def action_bypass_rejection(self):
        """

        @return:
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            request_id = request.jsonrequest.get('request_id', False)
            if env['request.request'].action_bypass_rejection(request_id):
                return {
                    'RESULT': 'SUCCESS',
                    'MESSAGE': 'Trình vượt cấp thành công!',
                    'STATUS_CODE': '00'
                }
            else:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Không cho phép trình vượt cấp!'
                }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @route('/api/v2/request_request/force_validation', auth='public', type='json', save_session=False, methods=['POST'])
    def api_request_force_validation(self):
        """

        @return:
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            request_id = request.jsonrequest.get('request_id', False)
            reason = request.jsonrequest.get('reason', None)
            status, msg = env['request.request'].action_force_validation(request_id, reason)
            if status:
                return {
                    'RESULT': 'SUCCESS',
                    'MESSAGE': msg,
                    'STATUS_CODE': '00'
                }
            else:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': msg,
                }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @route('/api/v2/fund_reason/<action>', auth='public', type='json', save_session=False, methods=['POST'])
    def get_fund_reason_list(self, action):
        """

        @return:
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            if action == 'list':
                limit = request.jsonrequest.get('limit', 100)
                if not env['ir.config_parameter'].check_limit_records_response(limit):
                    return {
                        "RESULT": "ERROR",
                        "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                        "STATUS_CODE": "05"
                    }

                page = request.jsonrequest.get('page', 1)
                filter_condition = request.jsonrequest.get('filter_condition', {})
                records, total_records = env['budget.submission.reason'].get_list(filter_condition, limit, page)
                return {
                    'RESULT': 'SUCCESS',
                    'DATA': records,
                    'TOTAL_RECORDS': total_records
                }
            else:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Function is not implemented yet!',
                    'STATUS_CODE': '03'
                }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
