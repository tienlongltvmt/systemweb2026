from odoo import http, _
from odoo.http import request
from odoo.exceptions import ValidationError
import json
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class DepartmentAPI(http.Controller):
    @http.route('/api/v2/get_department', auth='public', type='json', save_session=False, methods=['POST'])
    def get_workflow(self):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')

        env, error = common.authenticate_user(request)
        if error:
            return error
        if not env['hr.department']._check_action_permission('import_data_from_file'):  # TODO: Wrong permission, should be get_data_for_api
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : REQUEST_GENERAL',
                'STATUS_CODE': '04'
            }
        try:
            res = env['hr.department'].get_data_for_api(json_value)
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    # @http.route('/api/v2/get_request_department', auth='public', type='json', save_session=False, methods=['POST'])
    # def get_department(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #     try:
    #         res = env['request.request'].get_all_departments(request_id)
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
    # @http.route('/api/v2/get_evaluation_of_departments', auth='public', type='json', save_session=False, methods=['POST'])
    # def get_evaluation_of_departments(self):
    #     request_id = request.jsonrequest.get('request_id')
    #     departments = request.jsonrequest.get('departments')
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #     try:
    #         res = env['hr.department'].get_evaluation_of_departments(request_id, departments)
    #         return res
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }
