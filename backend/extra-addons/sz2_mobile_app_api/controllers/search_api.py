# -*- coding: utf-8 -*-

from odoo import fields, models, api, _, tools, http
from datetime import datetime, date, time, timedelta
from odoo.exceptions import ValidationError, UserError
from dateutil.relativedelta import relativedelta
import json
from odoo.http import request, Response


class SearchScreen(http.Controller):
    # màn hình search
    @http.route(['/api/v1/search'], type='json', save_session=False, auth="public", methods=['POST'])
    def search_data(self, **post):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        args = []
        try:
            token = header_token.replace('Bearer ', '')
            # login = json_value.get('login', False)
            model = json_value.get('model', False)
            key = json_value.get('key_word', False)
            page = json_value.get('page', 1)
            filter_domain_service = json_value.get('filter_domain_service', False)
            filter_domain_type = json_value.get('filter_domain_type', False)
            filter_domain_ad = json_value.get('filter_domain_ad', False)
            filter_domain_pbct = json_value.get('filter_domain_pbct', False)
            filter_domain_request = json_value.get('filter_domain_request', 1)
            filter_domain_project = json_value.get('filter_domain_project', False)
            filter_domain_created_by_id = json_value.get('filter_domain_created_by_id', False)
            filter_domain_user_id = json_value.get('filter_domain_user_id', False)
            filter_domain_urgency_id = json_value.get('filter_domain_urgency_id', [])
            filter_domain_important_id = json_value.get('filter_domain_important_id', [])
            filter_domain_status = json_value.get('filter_domain_status', False)
            deadline_from_date = json_value.get('deadline_from_date', False)
            deadline_to_date = json_value.get('deadline_to_date', False)
            type = json_value.get('type', False)
            hr_rate_id = json_value.get('hr_rate_id', False)
            sort_by = json_value.get('sort_by', False)
            flag_sort = json_value.get('flag_sort', False)
            flag_statistic = json_value.get('flag_statistic', False)
            flag_search_rq = json_value.get('flag_search_rq', False)
            request_type_id = json_value.get('request_type_id', False)
            limit = json_value.get('limit', False)
            type_menu = json_value.get('type_menu', False)
            if limit and int(limit) > 100 or int(limit) <= 0:
                res = {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                }
                return res
            # user = request.env['res.users'].sudo().search([('login', '=', login)])
            # if not user:
            #     res = {
            #         'RESULT': 'ERROR',
            #         'MESSAGE': 'Sai thông tin đăng nhập!',
            #     }
            #     return res
            # else:
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            if flag_sort and flag_sort not in ['desc', 'asc']:
                res = {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Truyền sai thông tin sort!',
                }
                return res
        except ValidationError as e:
            args.append(e.args[0])
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không tìm thấy từ khóa nhập vào!',
                'reason': e
            }
            return res

        return_data = request.env['fund.center'].sudo().action_search(model, key, limit, page, user, filter_domain_service, filter_domain_type,
            filter_domain_ad, filter_domain_pbct, filter_domain_request, filter_domain_project, type, hr_rate_id,
            type_menu, filter_domain_created_by_id, filter_domain_user_id, filter_domain_urgency_id,
            filter_domain_important_id, filter_domain_status, deadline_from_date, deadline_to_date, sort_by, flag_sort, flag_statistic, flag_search_rq, request_type_id)
        return return_data
