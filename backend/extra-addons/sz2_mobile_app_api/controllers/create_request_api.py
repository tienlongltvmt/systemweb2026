# -*- coding: utf-8 -*-

from odoo import _, http
from odoo.exceptions import ValidationError, UserError, AccessError, MissingError
from odoo.http import request
import logging
import traceback

_logger = logging.getLogger(__name__)


class CreateRequestScreen(http.Controller):
    # màn hình detail công việc nhận: Tạo tác vụ
    @http.route(['/api/v1/create_sub_request'], auth='public', type='json', save_session=False, methods=['POST'])
    def create_sub_receive_request(self, **post_data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        values = json_value.get('data', {})
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except ValidationError as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return res
        try:
            if not request.env['request.request']._check_action_permission('create_request'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            created_request = request.env['request.request'].with_context(auto_start_request=True,
                                                                          get_root_parent=False).action_create(values)

            return {
                'RESULT': 'SUCCESS',
                'MESSAGE': 'Tạo công việc bổ sung thành công',
                'request_id': created_request.id,
                'STATUS_CODE': '00'
            }
        except (AccessError, PermissionError) as e:
            # TODO: return http code 403 Forbidden
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '04'
            }
        except MissingError as e:
            # TODO: return http code 404 Resource Not Found
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '02'
            }
        except ValidationError as e:
            # TODO: return http code 400 Bad request
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': str(e),
                'STATUS_CODE': '03'
            }

        except UserError as e:
            # TODO: return http code 405 Method Not Allowed
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }
        except (ValueError, TypeError) as e:
            # TODO: return http code 400 Bad request
            # For case valid argument but invalid value (or invalid data type) given to function
            request.env.cr.rollback()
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
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    # Màn hình Tạo công việc
    @http.route(['/api/v1/create_request'], auth='public', type='json', save_session=False, methods=['POST'])
    def create_request(self, **post_data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        values = json_value.get('data', {})
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except ValidationError as e:
            res = {
                'RESULT': 'ERROR',
                # 'MESSAGE': e.args,
                'MESSAGE': 'Lỗi xác thực!',
                'STATUS_CODE': '01'
            }
            return res

        po_code = values.get('po_code', False)
        if po_code:
            if not po_code.isdigit() or ' ' in po_code:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'po_code chỉ được chứa số (0-9) và không được có ký tự đặc biệt!',
                    'STATUS_CODE': '07'
                }

            if len(po_code) > 15:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'po_code quá dài! Tối đa 15 ký tự.',
                    'STATUS_CODE': '07'
                }

        if values.get('type_id'):
            request_type = request.env['request.type'].search_read(
                [('id', '=', values['type_id'])], ['code'], limit=1
            )
            if request_type:
                type_code = request_type[0]['code']
                return_data = request.env['request.request'].get_request_type_code()

                if type_code in return_data and not values.get('po_code'):
                    return {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Thiếu giá trị po_code. Vui lòng cung cấp mã po_code hợp lệ!',
                        'STATUS_CODE': '03'
                    }

        # return_data = request.env['request.request'].create_request(values, user, token)
        try:
            if not request.env['request.request']._check_action_permission('create_request'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            request_record = request.env['request.request'].action_create(values)
            return {
                'RESULT': 'SUCCESS',
                'MESSAGE': 'Tạo công việc thành công',
                'request_id': request_record.id,
                'request_name': request_record.name
            }
        except (AccessError, PermissionError) as e:
            # TODO: return http code 403 Forbidden
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '04'
            }
        except MissingError as e:
            # TODO: return http code 404 Resource Not Found
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                # 'MESSAGE': e.args,
                'MESSAGE': 'Không tìm thấy dữ liệu yêu cầu!',
                'STATUS_CODE': '02'
            }
        except (ValidationError, UserError) as e:
            # TODO: return http code 405 Method Not Allowed
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                # 'MESSAGE': e.args,
                'MESSAGE': str(e),
                # 'MESSAGE': 'Dữ liệu không hợp lệ!',
                'STATUS_CODE': '05'
            }
        except (ValueError, TypeError) as e:
            # TODO: return http code 400 Bad request
            # For case valid argument but invalid value (or invalid data type) given to function
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                # 'MESSAGE': e.args,
                'MESSAGE': 'Dữ liệu nhập vào không hợp lệ!',
                'STATUS_CODE': '03'
            }
        except Exception as e:
            # Initial: All others exceptions must not be catching due to safe programming
            # Change:
            #        - Cause: Show message is more user-friendly
            #        - Solution: Catch all except, return error code 06. Traceback will be written to the log file
            request.env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                # 'MESSAGE': e.args,
                'MESSAGE': 'Lỗi hệ thống, vui lòng thử lại',
                'STATUS_CODE': '06'
            }

        # return return_data
