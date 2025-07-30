from odoo import http
from odoo.exceptions import ValidationError, AccessError
from odoo.http import request
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class WorkFlowCreate(http.Controller):
    @http.route('/api/v2/create_update_workflow', auth='public', type='json', save_session=False, methods=['POST'])
    def create_update_workflow(self):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')

        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)

        except ValidationError as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e,
                'STATUS_CODE': '05'
            }
            return res
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này!',
                'STATUS_CODE': '04'
            }
            return res
        except Exception as e:
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

        request.env.user = user
        request.env.uid = user.id

        workflow_data = json_value.get('workflow_data', False)

        if not workflow_data:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có workflow data!',
            }
            return res

        id = workflow_data.get('id', False)

        if not id:
            try:
                check_permission = request.env['request.kind.line']._check_action_permission('create_from_api')
                if not check_permission:
                    return {
                        'RESULT': 'ERROR',
                        'DATA': {},
                        'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_workflow',
                        'STATUS_CODE': '04'
                    }
                res = request.env['request.kind.line'].create_from_api(workflow_data)
                return res
            except AccessError as e:
                request.env.cr.rollback()
                res = {
                    'RESULT': 'ERROR',
                    'MESSAGE': e.args[0],
                    'STATUS_CODE': '04'
                }
                return res
            except ValidationError as e:
                request.env.cr.rollback()
                res = {
                    'RESULT': 'ERROR',
                    'MESSAGE': e,
                    'STATUS_CODE': '05'
                }
                return res
        request_kind_line = request.env['request.kind.line'].search(
            [('id', '=', id), '|', ('active', '=', True), ('active', '=', False)]
        )
        if not request_kind_line:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không không tìm thấy workflow cần sửa !',
                'STATUS_CODE': '02'
            }
            return res

        try:
            check_permission = request.env['request.kind.line']._check_action_permission('update_from_api')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_workflow',
                    'STATUS_CODE': '04'
                }
            res = request_kind_line.update_from_api(workflow_data)
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
        except ValidationError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '05'
            }
            return res
        except Exception as e:
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

        return res

    @http.route('/api/v2/workflow/update', auth='public', type='json', save_session=False, methods=['POST'])
    def update_workflow(self):
        env, error = common.authenticate_user(request)
        if error:
            return error

        json_value = request.jsonrequest.copy()

        values = json_value.get('values', False)
        ids = json_value.get('ids', [])

        if not values:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có update values!',
            }
            return res

        if not ids:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có Workflow ids!',
                "STATUS_CODE": "02"
            }
            return res

        request_kind_lines = env['request.kind.line'].search(
            [('id', 'in', ids), '|', ('active', '=', True), ('active', '=', False)]
        )

        not_found = [id for id in ids if id not in request_kind_lines.ids]
        if not_found:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không không tìm thấy workflow IDS {} !'.format(not_found),
                "STATUS_CODE": "02"
            }
            return res
        try:
            check_permission = env['request.kind.line']._check_action_permission('update_from_api_by_values')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_workflow',
                    'STATUS_CODE': '04'
                }
            res = request_kind_lines.update_from_api_by_values(values)

            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @http.route('/api/v2/delete_workflow', auth='public', type='json', save_session=False, methods=['POST'])
    def delete_workflow(self):
        header_token = request.httprequest.headers.get('authorization')
        json_value = request.jsonrequest.copy()

        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            check_permission = request.env['request.kind.line']._check_action_permission('unlink_by_ids')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_workflow',
                    'STATUS_CODE': '04'
                }

        except ValidationError as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e,
                'STATUS_CODE': '05'
            }
            return res
        except Exception as e:
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

        request.env.user = user
        request.env.uid = user.id

        request_kind_line_ids = json_value.get('request_kind_line_ids', False)
        try:
            return request.env['request.kind.line'].unlink_by_ids(request_kind_line_ids)
        except AccessError as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
        except Exception as e:
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @http.route('/api/v2/get_workflow', auth='public', type='json', save_session=False, methods=['POST'])
    def get_workflow(self):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')

        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
        except ValidationError as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e,
                'STATUS_CODE': '01'
            }
            return res
        except Exception as e:
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }

        request.env.user = user
        request.env.uid = user.id
        try:
            check_permission = request.env['request.kind.line']._check_action_permission('get_data_for_api')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_workflow',
                    'STATUS_CODE': '04'
                }
            res = request.env['request.kind.line'].get_data_for_api(json_value)
            return res
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return res
        except Exception as e:
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
