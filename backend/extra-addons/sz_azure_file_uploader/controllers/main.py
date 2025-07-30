# Created by trananhdung on 05/08/2022
# -*- coding: utf-8 -*-

from odoo.http import Controller, route, request
from odoo.exceptions import ValidationError
from odoo.addons.ai_common_api.controllers import common
import json


class AzureController(Controller):

    @route('/api/v2/azure_blob/upload_files', auth='public', type='http', save_session=False, methods=['POST'], csrf=False)
    def azure_blob_upload_files(self, *args, **kwargs):
        """

        @param args:
        @param kwargs:
        @return:
        """
        env, status, error_msg = common.authenticate_user(request)
        if error_msg:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': error_msg,
                'STATUS_CODE': status
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

        json_value = request.httprequest
        files = json_value.files.getlist('file')

        try:
            url = env['azure.blob.file'].upload_files(files)
            return request.make_response(json.dumps({
                'RESULT': 'SUCCESS',
                'DATA': url,
                'MESSAGE': 'Upload file successful!',
                'STATUS_CODE': '00'
            }), headers=[('Content-Type', 'application/json')])
        except ValidationError as e:
            return request.make_response(json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '05'
            }), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            return request.make_response(json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '07'
            }), headers=[('Content-Type', 'application/json')])
