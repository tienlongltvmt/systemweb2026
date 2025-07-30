# Created by trananhdung on 22/02/2022
# -*- coding: utf-8 -*-

from odoo.http import Controller, request, route
from odoo.addons.ai_common_api.controllers.common import authenticate_user
import json
import traceback
import logging

_logger = logging.getLogger(__name__)


class HelpController(Controller):

    @route('/api/v2/helper/<int:document_id>', type='http', save_session=False, methods=['GET'], auth='public', csrf=False)
    def helper_browse_content(self, document_id, **kwargs):
        """

        @param document_id: int - id of document
        @param kwargs:
        @return:
        """
        env, status_code, error = authenticate_user(request)
        if error:
            return request.make_response(error, headers=[('Content-Type', 'Text/html')])
        try:
            content = env['document.page'].browse_content(document_id)
            return request.make_response(content, headers=[('Content-Type', 'text/html')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
