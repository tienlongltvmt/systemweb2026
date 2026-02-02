# -*- coding: utf-8 -*-

from odoo import fields, models, api, _, tools, http
from datetime import datetime, date, time, timedelta
from odoo.exceptions import ValidationError, UserError
from dateutil.relativedelta import relativedelta
import json
from odoo.http import request, Response
import timeit


class GetConfiguration(http.Controller):
    # Trả thông tin cấu hình Chủ đề, Loại công việc, Nhóm chức năng cho các màn hình tạo mới HS, DVHT, CV
    @http.route(['/api/v1/get_config_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_config_info(self, **data):
        return_data = {}
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        limit = json_value.get('limit')
        page = json_value.get('page')
        config_type = json_value.get('config_type')
        type_menu = json_value.get('type_menu', False)
        keyword  = json_value.get('keyword', '')
        if 'check_config_request_rule' in json_value:
            check_config_request_rule = json_value.get('check_config_request_rule', False)
        else:
            check_config_request_rule = False
        try:
            token = header_token.replace('Bearer ', '')
            # login = json_value.get('login', False)
            # user = request.env['res.users'].sudo().search([('login', '=', login)])
            # if not user:
            #     res = {
            #         'RESULT': 'ERROR',
            #         'MESSAGE': 'Fail authentication!',
            #     }
            #     return res
            # else:
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Đã có lỗi xảy ra',
                'reason': e
            }
            return res

        if limit and int(limit) > 100 or int(limit) <= 0:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                'STATUS_CODE': '05'
            }
            return res
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            if config_type == 'service':
                return_data = request.env['request.request'].get_config_service_data(user, page, limit, type_menu, keyword, check_config_request_rule)
            if config_type == 'type':
                return_data = request.env['request.request'].get_config_type_data(user, page, limit, keyword, check_config_request_rule)
            if config_type == 'category':
                return_data = request.env['request.request'].get_config_category_data(user, page, limit, keyword, check_config_request_rule)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # Trả thông tin cấu hình mức độ ưu tiên, quan trọng, thuộc tính cho các màn hình tạo mới HS, DVHT, CV
    @http.route(['/api/v1/get_impact_urgency_attribute_config'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_impact_urgency_attribute_config(self, **data):
        return_data = {}
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')

        type_id = json_value.get('type_id', False)
        request_type = json_value.get('request_type', False)
        config_type = json_value.get('config_type')
        department_id = json_value.get('department_id', 0)

        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return res
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            if config_type == 'impact':
                return_data = request.env['request.request'].get_impact_config(user, type_id, request_type)
            if config_type == 'urgency':
                return_data = request.env['request.request'].get_urgency_config(user, type_id, request_type)
            if config_type == 'attribute':
                return_data = request.env['request.request'].get_attribute_config(user, type_id, request_type, department_id)
            if request_type == 'cms' and config_type == 'security_level':
                return_data = request.env['request.request'].get_security_level_config(user, type_id, request_type)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # Lấy thông tin phòng ban
    @http.route(['/api/v1/get_department_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_department_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')

        limit = json_value.get('limit')
        page = json_value.get('page')
        filter_domain_service = json_value.get('filter_domain_service', False)
        keyword = json_value.get('keyword', None)

        try:
            token = header_token.replace('Bearer ', '')

            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except ValidationError as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Đã có lỗi xảy ra',
                'reason': e
            }
            return res

        if limit and int(limit) > 100 or int(limit) <= 0:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                'STATUS_CODE': '05'
            }
            return res
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['request.request'].get_department_info(user, limit, page, filter_domain_service, keyword)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # lấy thông tin user
    # @http.route(['/api/v1/get_user_info'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_user_info(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         filter_domain_project = json_value.get('filter_domain_project', False)
    #         limit = json_value.get('limit')
    #         page = json_value.get('page')
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if limit and int(limit) > 100 or int(limit) <= 0:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
    #             }
    #             return res
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #
    #     return_data = request.env['request.request'].get_user_info(user, filter_domain_project, limit, page)
    #
    #     return return_data

    # lấy thông tin fund center
    @http.route(['/api/v1/get_fund_center_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_fund_center_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        limit = json_value.get('limit')
        page = json_value.get('page')
        try:
            token = header_token.replace('Bearer ', '')
            # login = json_value.get('login', False)
            # user = request.env['res.users'].sudo().search([('login', '=', login)])
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return res

        if limit and int(limit) > 100 or int(limit) <= 0:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                'STATUS_CODE': '05'
            }
            return res
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['fund.center'].sudo().get_fund_center_info(user, limit, page)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # lấy thông tin commitment group
    @http.route(['/api/v1/get_commitment_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_commitment_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        limit = json_value.get('limit')
        page = json_value.get('page')
        keyword = json_value.get('keyword')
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

        if limit and int(limit) > 100 or int(limit) <= 0:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                'STATUS_CODE': '03'
            }
            return res
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['commitment.group'].sudo().get_commitment_info(user, limit, page, keyword)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # lấy thông tin lý do ghi khẩn
    @http.route(['/api/v1/get_reason_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_reason_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        limit = json_value.get('limit')
        page = json_value.get('page')
        try:
            token = header_token.replace('Bearer ', '')

            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }
            return res
        if limit and int(limit) > 100 or int(limit) <= 0:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                'STATUS_CODE': '03'
            }
            return res
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['commitment.group'].sudo().get_reason_info(user, limit, page)
            return return_data
        except Exception as e:
            request.env.cr.rollback()
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # Lấy thông tin nhân viên theo phòng ban
    # @http.route(['/api/v1/get_employee_in_department'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_employee_in_department(self, **post):
    #     """lay list employee trong phong ban"""
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         limit = json_value.get('limit')
    #         page = json_value.get('page')
    #         department_id = json_value.get('department_id')
    #         # deadline_from = json_value.get('deadline_from', False)
    #         # deadline_to = json_value.get('deadline_to', False)
    #         date_type = json_value.get('date_type', False)
    #         key_word = json_value.get('key_word', False)
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if not date_type:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Thiếu thông tin filter date!',
    #             }
    #             return res
    #         if limit and int(limit) > 100 or int(limit) <= 0:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
    #             }
    #             return res
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #     return_data = request.env['request.request'].get_employee_info(department_id, date_type, limit, page, key_word)
    #
    #     return return_data

    # Lấy thông tin thành viên trong dự án
    # @http.route(['/api/v1/get_employee_in_project'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_employee_in_project(self, **post):
    #     """lay list thành viên trong dự án"""
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         limit = json_value.get('limit')
    #         page = json_value.get('page')
    #         project_id = json_value.get('project_id')
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if limit and int(limit) > 100 or int(limit) <= 0:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
    #             }
    #             return res
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #     return_data = request.env['request.request'].get_employee_in_project(project_id, limit, page)
    #
    #     return return_data

    # lấy thông tin nguoi chu tri cong viec s_user_id
    # @http.route(['/api/v1/get_s_user_info'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_s_user_info(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         limit = json_value.get('limit')
    #         page = json_value.get('page')
    #         partner_department_id = json_value.get('partner_department_id', False)
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if limit and int(limit) > 100 or int(limit) <= 0:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
    #             }
    #             return res
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #
    #     return_data = request.env['request.request'].get_s_user_info(user, limit, page, partner_department_id)
    #
    #     return return_data

    # get list lý do trình ngân sách
    # @http.route(['/api/v1/get_budget_submission_reason'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_budget_submission_reason(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         limit = json_value.get('limit')
    #         page = json_value.get('page')
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if limit and int(limit) > 100 or int(limit) <= 0:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
    #             }
    #             return res
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #     return_data = request.env['budget.submission.reason'].get_budget_submission_reason(user, limit, page)
    #
    #     return return_data

    # get list lý do trình ngân sách
    # @http.route(['/api/v1/get_budget_fund_type'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_budget_fund_type(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #     return_data = request.env['budget.submission.reason'].get_budget_fund_type(user)
    #
    #     return return_data

    # get list Loại hồ sơ
    # @http.route(['/api/v1/get_budget_document_type'], auth='public', type='json', save_session=False, methods=['POST'])
    # def get_budget_document_type(self, **data):
    #     json_value = request.jsonrequest.copy()
    #     header_token = request.httprequest.headers.get('authorization')
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         login = json_value.get('login', False)
    #         user = request.env['res.users'].sudo().search([('login', '=', login)])
    #         limit = json_value.get('limit')
    #         page = json_value.get('page')
    #         if not user:
    #             res = {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Fail authentication!',
    #             }
    #             return res
    #         else:
    #             request.env['bas.token'].check_token(token, user.id)
    #             request.env.user = user
    #             request.env.uid = user.id
    #     except ValidationError as e:
    #         res = {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': 'Đã có lỗi xảy ra',
    #             'reason': e
    #         }
    #         return res
    #     return_data = request.env['budget.submission.reason'].get_budget_document_type(user, limit, page)
    #
    #     return return_data
