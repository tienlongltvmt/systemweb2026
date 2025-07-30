# Created by trananhdung on 08/12/2021
# -*- coding: utf-8 -*-

from odoo.http import route, Controller, request
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestCategoryController(Controller):

    @route('/api/v2/request_category/<action>', auth='public', type='json', save_session=False, methods=["POST"])
    def api_request_category(self, action):
        """

        """
        env, error = common.authenticate_user(request)
        if error:
            return error

        if action == 'list':
            if not env['request.category']._check_action_permission('get_selection_field_info'):
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENERAL',
                    'STATUS_CODE': '04'
                }
            filter = request.jsonrequest.get('filter_condition')
            limit = request.jsonrequest.get('limit', 100)
            if not env['ir.config_parameter'].check_limit_records_response(limit):
                return {
                    "RESULT": "ERROR",
                    "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                    "STATUS_CODE": "05"
                }

            page = request.jsonrequest.get('page', 1)
            try:
                data, count = env['request.category'].get_list(filter, limit, page)
                res = {
                    'RESULT': 'SUCCESS',
                    'DATA': data,
                    'TOTAL_RECORDS': count
                }
            except Exception as e:
                env.cr.rollback()
                _logger.error(traceback.format_exc())
                res = {
                    'RESULT': 'ERROR',
                    'MESSAGE': e.__repr__(),
                    'STATUS_CODE': '06'
                }
        else:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Url không hợp lệ!'
            }
        return res
