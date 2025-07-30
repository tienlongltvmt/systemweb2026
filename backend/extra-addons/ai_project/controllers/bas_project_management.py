from odoo import http, _
from odoo.http import request
from odoo.exceptions import ValidationError
from odoo.addons.ai_masterdata_importer.controllers import common
import json
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestScheduleAPI(http.Controller):
    @http.route('/api/v2/bas_project/<action>', auth='public', save_session=False, csrf=False, methods=['POST'])
    def action_bas_project(self, action=None):
        env, error = common.authenticate_user(request)
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])

        res = {}
        try:
            if action == 'upload_attachment_file':
                filedatas = request.httprequest.files.getlist('file')
                project_id = request.params['project_id']
                result = env['bas.project.management'].upload_attachment_file(filedatas, project_id)

                if result:
                    res = {
                        'RESULT': True,
                        'MESSAGE': 'Thêm file thành công',
                        'STATUS_CODE': '00'
                    }

            elif action == 'import_file':
                filedata = request.params['file'].stream.read()
                res = env['bas.project.management'].import_project_from_file(filedata)

            elif action == 'get_comment_project':
                filedatas = request.httprequest.files.getlist('files')
                project_id = request.params['project_id']
                comment = request.params['comment']
                type = request.params['type'] if 'type' in request.params else False
                result = env['bas.project.management'].get_comment_project(filedatas, project_id, comment, type)

                if result:
                    res = {
                        "RESULT": True,
                        'MESSAGE': 'Thêm nội dung trao đổi thành công',
                        'STATUS_CODE': '00'
                    }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

        return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    @http.route('/api/v2/export_project_file', auth='public', type='json', save_session=False, methods=["POST"])
    def export_project_file(self):
        env, error = common.authenticate_user(request)
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        try:
            json_value = request.jsonrequest
            report_id = env['bas.project.management'].export_project_file(json_value)

            if report_id:
                return {
                    'RESULT': 'SUCCESS',
                    'MESSAGE': 'Tạo file thành công!',
                    'report_id': report_id
                }

            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Tạo file thất bại!'
            }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

