from odoo import http, _
from odoo.http import request
from odoo.exceptions import ValidationError
from odoo.addons.ai_masterdata_importer.controllers import common
import json
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestScheduleAPI(http.Controller):
    @http.route('/api/v2/request_schedule/<action>', auth='public', type='json', save_session=False, methods=['POST'])
    def get_request_schedule_config(self, action=None):
        json_value = request.jsonrequest.copy()
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            if action == 'create':
                res, record_id, msg = env['request.schedule'].create_request_schedule_config(json_value)

                if not res:
                    return {
                        'RESULT': 'ERROR',
                        'MESSAGE': msg,
                        'STATUS_CODE': '02'
                    }

                return {
                    'RESULT': 'SUCCESS',
                    'MESSAGE': msg,
                    "record_id": record_id
                }

            elif action == 'list':
                res = env['request.schedule'].get_request_schedule_list(json_value)
                return res

            elif action == 'edit':
                res, msg = env['request.schedule'].modify_request_schedule(json_value)
                return {
                    'RESULT': res,
                    'MESSAGE': msg,
                }

            elif action == 'detail':
                res = env['request.schedule'].get_request_schedule_detail(json_value)
                return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @http.route('/api/v2/request_schedule/upload_attachment_file', auth='public', save_session=False, csrf=False, methods=['POST'])
    def upload_attachment_file(self):

        filedatas = request.httprequest.files.getlist('file')
        schedule_id = request.params['schedule_id']
        env, error = common.authenticate_user(request)
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        try:
            res = env['request.schedule'].upload_attachment_file(filedatas, schedule_id)

            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
