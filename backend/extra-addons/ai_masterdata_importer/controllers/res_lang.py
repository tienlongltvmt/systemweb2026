from odoo import http, _
from odoo.http import request, route
import json
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)


class ResLang(http.Controller):

    @route('/api/v2/get_format_lang', auth='public', type='json', save_session=False, methods=['POST'])
    def get_format_lang(self):
        """

        :return:
        """
        json_value = request.jsonrequest.copy()

        env, error = common.authenticate_user(request)
        code = json_value.get('code', False)
        if error:
            res = error
            return res
        if not env['res.lang']._check_action_permission('get_format_lang'):
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Bạn không có quyền thực hiện hành động này!\n Cần có quyền GENERAL_GENERAL'),
                'STATUS_CODE': '04'
            }
        if not code:
            if env.user.lang:
                lang_code = env.user.lang
            else:
                lang_code = 'vi_VN'
        else:
            lang_code = code

        res_lang = env['res.lang'].search([('code', '=', lang_code)])

        if not res_lang:
            res = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm thấy ngôn ngữ!'),
                'STATUS_CODE': '02'
            }
            return res
        try:
            res = res_lang.get_format_lang()
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
