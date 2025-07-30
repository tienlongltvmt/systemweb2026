from odoo import http, _
from odoo.http import request
from odoo.exceptions import ValidationError
import json
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestTypeAttributeAPI(http.Controller):
    @http.route('/api/v2/get_attribute_by_request_type', auth='public', type='json', save_session=False, methods=['POST'])
    def get_attribute_by_request_type(self):
        json_value = request.jsonrequest.copy()

        env, error = common.authenticate_user(request)
        if error:
            return error

        if not env['bas.attribute']._check_action_permission('get_list'):
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền: REQUEST_GENERAL, MASTER_DATA_MANAGE_ATTRIBUTE',
                'STATUS_CODE': '04'
            }

        request_type = env['request.type'].search([('id', '=', json_value.get('type_id', False))])

        if not request_type:
            res = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm thấy chủ đề (type_id)!'),
                'STATUS_CODE': '02'
            }
            return res
        try:
            res = request_type.get_attributes_for_api()
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @http.route('/api/v2/get_attribute', save_session=False, auth='public', type='json', methods=['POST'])
    def get_attribute(self):
        json_value = request.jsonrequest.copy()

        env, error = common.authenticate_user(request)
        if error:
            return error

        if not env['bas.attribute']._check_action_permission('get_list'):
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền: REQUEST_GENERAL, MASTER_DATA_MANAGE_ATTRIBUTE',
                'STATUS_CODE': '04'
            }

        try:
            res = env['bas.attribute'].get_attribute_for_api(json_value)
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    # @http.route('/api/v2/attribute_value/list', auth='public', type='json', save_session=False, methods=['POST'])
    # def get_attribute_value_list(self):
    #     """
    #     {
    #     "login": <login>,
    #     "limit": int,
    #     "page": int,
    #     "filter_condition": {
    #         "keyword": "string",
    #         "attribute_id": int,
    #         },
    #     }
    #     :return:
    #     """
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #
    #     filter_condition = request.jsonrequest.get('filter_condition', False)
    #     page = request.jsonrequest.get('page', 1)
    #     limit = request.jsonrequest.get('limit', 100)
    #     if not env['ir.config_parameter'].check_limit_records_response(limit):
    #         return {
    #             "RESULT": "ERROR",
    #             "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
    #             "STATUS_CODE": "05"
    #         }
    #     keyword = filter_condition.get('keyword') if filter_condition else False
    #     attribute_id = filter_condition.get('attribute_id') if filter_condition else False
    #     try:
    #         value = env['bas.attribute.value'].get_list_attribute(keyword, attribute_id, page, limit)
    #
    #         res = {
    #             "RESULT": "SUCCESS",
    #             "DATA": value,
    #             "STATUS_CODE": '00'
    #         }
    #
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }
