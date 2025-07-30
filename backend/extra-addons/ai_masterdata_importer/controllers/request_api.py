from odoo import fields, models, api, _, tools, http
import json
from odoo.http import request, Response
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestAPI(http.Controller):

    # Từ chối hồ sơ trên app
    @http.route(['/api/v2/action_reject'], auth='public', type='json', save_session=False, methods=['POST'])
    def action_reject(self, **data):
        env, error = common.authenticate_user(request)
        if error:
            return error

        json_value = request.jsonrequest.copy()
        request_id = json_value.get('request_id')
        reason = json_value.get('reason', False)
        user = env.user

        check_permission = env['request.request']._check_action_permission('action_reject')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_workflow',
                'STATUS_CODE': '04'
            }

        request_obj = env['request.request'].search(
            [('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
             ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
        if not request_obj:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có thông tin công việc!',
                "STATUS_CODE": "02"
            }

        try:
            request_obj.action_reject(reason)
            # env['bas.push.noti'].action_push_noti('refuse', request_obj.id)
        except (AccessError, PermissionError) as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '04'
            }
        except MissingError as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '02'
            }
        except (ValidationError, UserError) as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '05'
            }
        except (ValueError, TypeError) as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '03'
            }

        if request_obj.flag_cancel:
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Từ chối công việc thành công!'),
                'flag_cancel': request_obj.flag_cancel
            }
        else:
            env.cr.rollback()
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không thể từ chối công việc!'),
            }
        return return_data
