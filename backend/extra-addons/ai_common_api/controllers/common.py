# Created by trananhdung on 15/02/2022
# -*- coding: utf-8 -*-

from odoo.http import Controller, Response, request, route, content_disposition
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from odoo.tools.mimetypes import guess_mimetype
import odoo
import base64
import traceback
import logging
import json
from odoo import api

_logger = logging.getLogger(__name__)


HTTP_STATUS_CODES = {
    '00': 'Successful',                             # Thành công
    '01': 'Token Expired or Not Valid!',            # Token Hết hạn hoặc không hợp lệ
    '02': 'Resource Not Found!',                    # Bản ghi không được tìm thấy
    '03': 'Params is Not Valid or Bad request!',    # Sai tham số của API hoặc request không hợp lệ
    '04': 'Permission Deny!',                       # Không có quyền thực hiện hành động hoặc truy cập tài nguyên
    '05': 'Validation Error!',                      # Sai dữ liệu hoặc vi phạm cá ràng buộc về dữ liệu
    '06': 'Programming Error!',                     # Lỗi phát sinh từ code
    '07': 'External Connection Error'               # Lỗi phát sinh từ kết nối ngoài
}


def authenticate_user(_request):
    """
    Authenticate user
    @param _request:
    @return: Environment(), string, string - env, status code, error message
    """
    header_token = _request.httprequest.headers.get('authorization') or _request.httprequest.cookies.get('token') or _request.params.get('token')
    if not header_token:
        return False, '04', 'Thông tin xác thực không hơp lệ!'
    try:
        token = header_token.replace('Bearer ', '')

    except Exception as e:
        # Wrong authentication data
        return False, '04', 'Thông tin xác thực không hơp lệ!'

    try:
        user = _request.env['bas.token'].check_token(token)
        ctx = _request.env.context.copy()
        ctx.update(uid=user.id, lang=user.lang, tz=user.tz)
        new_env = api.Environment(uid=user.id, context=ctx, cr=_request.env.cr)
        return new_env, '00', None
    except (AccessError, ValidationError) as e:
        # Token expired or not exist
        return None, '01', e.args


class CommonController(Controller):

    @staticmethod
    def _is_published_action(records, action) -> bool:
        _get_published_model_action = getattr(records, "_get_published_model_action", None)
        if not callable(_get_published_model_action):
            return False
        published_model_action = _get_published_model_action()
        return action in published_model_action
    
    @route('/api/healthcheck', type='http', auth='public', methods=['GET'], csrf=False)
    def dispatch_health_check(self):
        return odoo.release.version

    @route('/api/v2/common/<model>/<action>', auth='public', type='json', save_session=False, methods=["POST"])
    def dispatch_model_action(self, model, action, **kwargs):
        """
        Common Controller for call model function
        Ex: We need to list all request type that belong to service  with id 53 and have configured workflow,
            we can use this api like:
        url: /api/v2/common/request.type/search
        with body:
        {
            "login": <string:username>,
            "params": {
                "args": [["service_ids", "in", [53]], ["kind_line_ids", "!=", false]]
            }
        }
        @param model: string - model name
        @param action: string - model function name
        @param kwargs:
        @return:
        """
        env, status, error_msg = authenticate_user(request)
        if error_msg:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': error_msg,
                'STATUS_CODE': status
            }

        if kwargs is None:
            kwargs = {}
        if 'limit' in kwargs.keys():
            if not env['ir.config_parameter'].check_limit_records_response(kwargs['limit']):
                return {
                    "RESULT": "ERROR",
                    "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                    "STATUS_CODE": "05"
                }
        if model not in env:
            return {
                "RESULT": "ERROR",
                "MESSAGE": "Model %s is not defined!" % model,
                "STATUS_CODE": "02"
            }
        model_obj = env[model].with_context(common_api=True)
        record_ids = request.jsonrequest.get('id', False) or request.jsonrequest.get('ids', [])
        if record_ids:
            if not isinstance(record_ids, list):
                record_ids = [record_ids]
            records = model_obj.browse(
                model_obj.with_context(active_test=False).search([('id', 'in', record_ids)]).ids
            )
            if not records.ids:
                return {
                    "RESULT": "ERROR",
                    "MESSAGE": "Records %s(%s) is not found in system!" % (model, record_ids),
                    "STATUS_CODE": "02"
                }
        else:
            records = model_obj

        # standardize action for odoo
        if action == 'update':
            action = 'write'
        elif action in ('delete', 'remove'):
            action = 'unlink'
        elif action == 'new':
            action = 'create'
        elif action in ('find', 'search'):
            # Note: frontend must be use odoo domain for searching
            action = 'list'

        if not self._is_published_action(records, action):
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Method not allow!',
                'STATUS_CODE': '04'
            }

        # if not records._check_action_permission(action):
        #     return {
        #         'RESULT': 'ERROR',
        #         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! %s().%s' % (records._name, action),
        #         'STATUS_CODE': '04'
        #     }

        try:
            result = getattr(records, action)(**kwargs)
            return {
                'RESULT': 'SUCCESS',
                'DATA': result,
                'STATUS_CODE': '00'
            }
        # Because of Odoo base will make json response after this result returned,
        # so now we don't have any way to change the status code
        # Just put it into wishlist :D
        except (AccessError, PermissionError) as e:
            # TODO: return http code 403 Forbidden
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '04'
            }
        except MissingError as e:
            # TODO: return http code 404 Resource Not Found
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '02'
            }
        except ValidationError as e:
            # TODO: return http code 400 Bad request
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': str(e),
                'STATUS_CODE': '03'
            }
        except UserError as e:
            # TODO: return http code 405 Method Not Allowed
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }
        except (ValueError, TypeError) as e:
            # TODO: return http code 400 Bad request
            # For case valid argument but invalid value (or invalid data type) given to function
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '03'
            }
        except Exception as e:
            # Initial: All others exceptions must not be catching due to safe programming
            # Change:
            #        - Cause: Show message is more user-friendly
            #        - Solution: Catch all except, return error code 06. Traceback will be written to the log file
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @route('/api/v2/common/download/<model>/<action>', save_session=False, auth='public', csrf=False, methods=["POST"])
    def dispatch_model_action_download(self, model, action, **kwargs):
        """
        Common Controller for call download excel file from model function
        Ex: function create file in model
        import xlsxwriter
        from io import BytesIO

        def report_excel(self, **kwargs):
            filename = f"report.xlsx"
            file = BytesIO()
            workbook = xlsxwriter.Workbook(file)
            sheet = workbook.add_worksheet()
            ...add data...
            workbook.close()
            file.seek(0)
            return file.read(), filename
        @param model: string - model name
        @param action: string - model function name
        @param kwargs:
        @return:
        """
        env, status, error_msg = authenticate_user(request)
        if error_msg:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': error_msg,
                'STATUS_CODE': status
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

        if kwargs is None:
            kwargs = {}
        if model not in env:
            res = {
                "RESULT": "ERROR",
                "MESSAGE": "Model %s is not defined!" % model,
                "STATUS_CODE": "02"
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        model_obj = env[model].with_context(common_api=True)
        records = model_obj

        if not self._is_published_action(records, action):
            return request.make_response(json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': 'Method not allow!',
                'STATUS_CODE': '04'
            }), headers=[('Content-Type', 'application/json')])

        # if not records._check_action_permission(action):
        #     return {
        #         'RESULT': 'ERROR',
        #         'MESSAGE': 'Bạn không có quyền thực hiện hành động này! %s().%s' % (records._name, action),
        #         'STATUS_CODE': '04'
        #     }
        try:
            file_data, file_name = getattr(records, action)(**kwargs)
            mine_type = guess_mimetype(base64.b64decode(file_data))
            return request.make_response(file_data,
                                         [('Content-Type', mine_type),
                                          ('Content-Disposition', content_disposition("{}".format(file_name)))])
        # Because of Odoo base will make json response after this result returned,
        # so now we don't have any way to change the status code
        # Just put it into wishlist :D
        except (AccessError, PermissionError) as e:
            # TODO: return http code 403 Forbidden
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except MissingError as e:
            # TODO: return http code 404 Resource Not Found
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '02'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except (ValidationError, UserError) as e:
            # TODO: return http code 405 Method Not Allowed
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except ValueError as e:
            # TODO: return http code 400 Bad request
            # For case valid argument but invalid value (or invalid data type) given to function
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '03'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            # Initial: All others exceptions must not be catching due to safe programming
            # Change:
            #        - Cause: Show message is more user-friendly
            #        - Solution: Catch all except, return error code 06. Traceback will be written to the log file
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    @route(['/api/v2/common/import/<model>/<action>'], auth='public', type='http', save_session=False, methods=['POST'],
           csrf=False)
    def dispatch_model_action_upload(self, model, action, login=None, **kwargs):
        """
                Common Controller for call model function with file upload
                Ex: We need to import request bid, we can use this api like:
                url: /api/v2/common/import/request.bid/action_import
                with form-data:
                {
                    "login": <string:username>,
                    "file": <file>
                }
                @param model: string - model name
                @param action: string - model function name
                @param kwargs:
                @return:
                """
        env, status, error_msg = authenticate_user(request)

        if error_msg:
            return json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': error_msg,
                'STATUS_CODE': status
            })

        if kwargs is None:
            kwargs = {}
        if model not in env:
            return json.dumps({
                "RESULT": "ERROR",
                "MESSAGE": "Model %s is not defined!" % model,
                "STATUS_CODE": "02"
            })
        model_obj = env[model].with_context(common_api=True)

        if not self._is_published_action(model_obj, action):
            return json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': 'Method not allow!',
                'STATUS_CODE': '04'
            })

        if not model_obj._check_action_permission(action):
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! %s().%s' % (model_obj._name, action),
                'STATUS_CODE': '04'
            }
        try:
            result = getattr(model_obj, action)(**kwargs)
            return json.dumps(result)
        # Because of Odoo base will make json response after this result returned,
        # so now we don't have any way to change the status code
        # Just put it into wishlist :D
        except (AccessError, PermissionError) as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '04'
            })
        except MissingError as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '02'
            })
        except (ValidationError, UserError) as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            })
        except (ValueError, TypeError) as e:
            # For case valid argument but invalid value (or invalid data type) given to function
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '03'
            })
        except Exception as e:
            # Initial: All others exceptions must not be catching due to safe programming
            # Change:
            #        - Cause: Show message is more user-friendly
            #        - Solution: Catch all except, return error code 06. Traceback will be written to the log file
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            })

    @route('/api/v2/common/request_export/<model>/<action>', save_session=False, auth='public', csrf=False, methods=["POST"])
    def action_export_request_report(self, model, action, **kwargs):
        env, status, error_msg = authenticate_user(request)
        if error_msg:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': error_msg,
                'STATUS_CODE': status
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

        if kwargs is None:
            kwargs = {}
        if model not in env:
            res = {
                "RESULT": "ERROR",
                "MESSAGE": "Model %s is not defined!" % model,
                "STATUS_CODE": "02"
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        model_obj = env[model].with_context(common_api=True)
        records = model_obj

        if not self._is_published_action(records, action):
            return request.make_response(json.dumps({
                'RESULT': 'ERROR',
                'MESSAGE': 'Method not allow!',
                'STATUS_CODE': '04'
            }), headers=[('Content-Type', 'application/json')])

        if not records._check_action_permission(action):
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! %s().%s' % (records._name, action),
                'STATUS_CODE': '04'
            }
        try:
            file_data, file_name = getattr(records.with_context(file="html"), action)(**kwargs)
            str_data = file_data.decode("utf-8")
            res = {
                "RESULT": "SUCCESS",
                "FILE_NAME": file_name,
                'DATA': str_data,
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        # Because of Odoo base will make json response after this result returned,
        # so now we don't have any way to change the status code
        # Just put it into wishlist :D
        except (AccessError, PermissionError) as e:
            # TODO: return http code 403 Forbidden
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except MissingError as e:
            # TODO: return http code 404 Resource Not Found
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '02'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except (ValidationError, UserError) as e:
            # TODO: return http code 405 Method Not Allowed
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except ValueError as e:
            # TODO: return http code 400 Bad request
            # For case valid argument but invalid value (or invalid data type) given to function
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '03'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            # Initial: All others exceptions must not be catching due to safe programming
            # Change:
            #        - Cause: Show message is more user-friendly
            #        - Solution: Catch all except, return error code 06. Traceback will be written to the log file
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
