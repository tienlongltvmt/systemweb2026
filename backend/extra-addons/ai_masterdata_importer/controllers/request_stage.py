# Created by trananhdung on 05/12/2021
# -*- coding: utf-8 -*-

from odoo.http import request, Controller, route
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestStageController(Controller):

    @route('/api/v2/request_stage/<action>', auth='public', type='json', save_session=False, methods=['POST'])
    def request_stage_api(self, action):
        """
        @param action: string (list, create, update, delete
        """

        env, error = common.authenticate_user(request)
        if error:
            res = error
        else:
            try:
                data = request.jsonrequest.get('data')
                if action == 'list':
                    if not env['request.stage']._check_action_permission('get_list_stages'):
                        return {
                            'RESULT': 'ERROR',
                            'DATA': {},
                            'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : REQUEST_GENENAL',
                            'STATUS_CODE': '04'
                        }
                    stages = env['request.stage'].get_list_stages(data)
                    res = {
                        'RESULT': 'SUCCESS',
                        'DATA': stages
                    }
                elif action in ('create', 'update', 'delete'):
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'API have not implemented yet'
                    }
                else:
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Url not match'
                    }
            except Exception as e:
                env.cr.rollback()
                _logger.error(traceback.format_exc())
                res = {
                    'RESULT': 'ERROR',
                    'MESSAGE': e.args,
                    'STATUS_CODE': '06'
                }

        return res
