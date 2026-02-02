# -*- coding: utf-8 -*-

from odoo import fields, models, api, _, tools, http
from odoo.http import request, Response
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError


class GetFilterValue(http.Controller):

    # truyen nhom chuc nang lay chu de
    @http.route(['/api/v1/get_request_type_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_request_type_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        type_menu = json_value.get('type_menu', False)
        limit = json_value.get('limit')
        page = json_value.get('page')
        service_id = json_value.get('service_id')
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '01'
            }

        if limit and int(limit) > 100 or int(limit) <= 0:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                'STATUS_CODE': '03'
            }

        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            if service_id:
                if not isinstance(service_id, int):
                    raise ValidationError(_('Invalid service_id!'))
            return_data = request.env['request.request'].get_request_type_info(service_id, type_menu, limit, page)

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

        return return_data

    # truyen chu de lay loai cong viec
    @http.route(['/api/v1/get_request_category_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_request_category_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        type_menu = json_value.get('type_menu', None)
        keyword = json_value.get('keyword', None)
        limit = json_value.get('limit', None)
        page = json_value.get('page', None)
        sort = json_value.get('sort', None)
        if 'check_config_request_rule' in json_value:
            check_config_request_rule = json_value.get('check_config_request_rule', False)
        else:
            check_config_request_rule = False
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            type_id = json_value.get('type_id', None)
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '01'
            }
        if limit and int(limit) > 100 or int(limit) <= 0:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!',
                'STATUS_CODE': '03'
            }
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['request.request'].get_request_category_info(type_id, type_menu, keyword, limit,
                                                                                   page, sort, check_config_request_rule)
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

        return return_data

    # lay nguoi thuc hien assignment rule case tao moi request cha
    @http.route(['/api/v1/get_assign_user_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_assign_user_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        try:
            token = header_token.replace('Bearer ', '')
            limit = json_value.get('limit', False)
            page = json_value.get('page', False)

            if limit and int(limit) > 100 or int(limit) <= 0:
                raise ValidationError(_('Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!'))

            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            assign_department_id = json_value.get('assign_department_id', False)
            if assign_department_id:
                if not isinstance(assign_department_id, int):
                    raise ValidationError(_('Invalid assign_department_id!'))
            project_management_id = json_value.get('project_management_id', False)
            if project_management_id:
                if not isinstance(project_management_id, int):
                    raise ValidationError(_('Invalid assign_department_id!'))

            # active_user = json_value.get('active_user', True)
            # get_admin = json_value.get('get_admin', False)
            # default_urgency = json_value.get('default_urgency', False)
            # date_created = json_value.get('date_created', False)
            name = json_value.get('name', None)
            return_data = request.env['request.request'].get_assign_user_info(
                name=name, assign_department_id=assign_department_id,
                project_management_id=project_management_id, limit=limit, page=page
            )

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

        return return_data

    # lay nguoi thuc hien + phong ban thuc hien assignment rule case tao moi request cha
    @http.route(['/api/v1/get_assign_department_info'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_assign_department_info(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '01'
            }

        if not request.env['request.request']._check_action_permission('get_assign_department_info'):
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này!',
                'STATUS_CODE': '04'
            }

        request_type = json_value.get('request_type', False)
        parent_id = json_value.get('parent_id', False)
        category_id = json_value.get('category_id', False)
        type_id = json_value.get('type_id', False)
        attribute_value_ids = json_value.get('attribute_value_ids', [])
        department_id = json_value.get('department_id', None)
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['request.request'].get_assign_department_info(request_type, parent_id,
                                                                                    category_id,
                                                                                    type_id, attribute_value_ids,
                                                                                    department_id)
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

        return return_data

    # mặc định lay nguoi thuc hien theo phong ban thuc hien truyền vào
    @http.route(['/api/v1/default_assign_user'], auth='public', type='json', save_session=False, methods=['POST'])
    def default_assign_user(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        department_id = json_value.get('department_id', False)
        category_id = json_value.get('category_id', False)
        type_id = json_value.get('type_id', False)
        attribute_value_ids = json_value.get('attribute_value_ids', [])
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '01'
            }
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['request.request'].default_assign_user(type_id, category_id, department_id,
                                                                             attribute_value_ids)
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

        return return_data

    # tinh toan deadline khi user nhap lieu thong tin
    @http.route(['/api/v1/get_request_deadline_date'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_request_deadline_date(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '01'
            }

        category_id = json_value.get('category_id', False)
        type_id = json_value.get('type_id', False)
        attribute_value_ids = json_value.get('attribute_value_ids', [])
        # parent_id = json_value.get('parent_id', False)
        # parent_stage_id = json_value.get('parent_stage_id', False)
        assign_department = json_value.get('assign_department', False)
        default_urgency = json_value.get('default_urgency', False)
        # partner_department_id = json_value.get('partner_department_id', False)
        # project_management_id = json_value.get('project_management_id', False)
        # request_type = json_value.get('request_type', False)
        date_created = json_value.get('date_created', False)
        number_of_artifacts = json_value.get('number_of_artifacts', 1)
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            return_data = request.env['request.request'].get_request_deadline_date(
                category_id, type_id, attribute_value_ids, assign_department, default_urgency, date_created, number_of_artifacts
            )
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

        return return_data

    # lay danh sach ma chu de
    @http.route(['/api/v1/get_request_type_code'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_request_with_po_code(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        try:
            token = header_token.replace('Bearer ', '')
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e,
                'STATUS_CODE': '01'
            }

        try:
            return_data = request.env['request.request'].get_request_type_code()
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

        return return_data
