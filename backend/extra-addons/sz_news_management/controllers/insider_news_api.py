# -*- coding: utf-8 -*-

import json
import os
from datetime import date
from odoo import http, _
from odoo.http import request, route, content_disposition
from odoo.tools.misc import get_lang
from odoo.tools.config import config
from odoo.addons.ai_common_api.controllers import common


def download_then_delete_file(report_id):
    """
        Download error excel file
    """
    if not report_id:
        return None

    path = os.path.join(config.get('data_dir'), f"tmp/{report_id}.xlsx")
    if os.path.exists(path):
        with open(path, 'rb') as d:
            res = d.read()
        os.remove(path)
        return res


def get_current_date():
    date_format = get_lang(request.env).date_format
    return date.today().strftime(date_format)


# update later: Bỏ sau khi a Dũng improve  common controller vào ticket ms
class InsiderNewApi(http.Controller):
    # màn hình detail công việc nhận: Tạo comment
    @route(['/api/v2/common/insider.news/create_comment_insider_news'], auth='public', type='http', save_session=False,
           methods=['POST'], csrf=False)
    def create_comment_insider_news_api(self, **post_data):
        env, status, error_msg = common.authenticate_user(request)

        user = env.user

        check_permission = env['insider.news']._check_action_permission('create_comment_insider_news')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': _('Bạn không có quyền thực hiện hành động này!'),
                'STATUS_CODE': '04'
            }

        json_value = request.httprequest
        insider_news_id = int(json_value.values.get('insider_news_id', False))
        comment = json_value.values.get('comment', False)
        file = json_value.files.getlist('file')

        result = env['insider.news'].create_comment_insider_news(user, insider_news_id, comment, file)

        return result

