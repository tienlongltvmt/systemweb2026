import json
from odoo import http
from odoo.http import request
from odoo.addons.ai_masterdata_importer.controllers import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestRequest(http.Controller):

    # Upload excel file to import requests
    @http.route('/api/v2/import_request_request', auth='public', save_session=False, csrf=False, methods=["POST"])
    def import_request_request(self):
        """
                Publish api to import requests
            """
        env, error = common.authenticate_user(request)
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        try:
            filedata = request.params['file'].stream.read()
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Lỗi định dạng tài liệu nhập!',
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        try:
            res = env['request.request'].import_data_from_file(filedata)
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
