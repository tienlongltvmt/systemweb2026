# -*- coding: utf-8 -*-

from odoo import fields, models, api, _, tools, http
from odoo.http import request, Response
from odoo.exceptions import ValidationError


class GetUserProfile(http.Controller):

    # Lấy thông tin cá nhân của người dùng
    @http.route(['/api/v1/get_user_profile'], auth='public', type='json', save_session=False, methods=['POST'])
    def get_user_profile(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        args = []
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
        try:
            if not request.env['request.request']._check_action_permission('get_common_info'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `REQUEST_GENERAL`',
                    'STATUS_CODE': '04'
                }
            profile = {
                'uid': user.id,
                'user_name': user.name or '',
                'position': user.employee_id.job_id.name or '',
                'mobile_phone': user.employee_id.mobile_phone or '',
                'private_email': user.employee_id.private_email or '',
                'gender': user.employee_id.gender,
                'birthday': user.employee_id.birthday or '',
                'date_join_company': user.employee_id.date_join_company or '',
                'personal_address': user.employee_id.personal_address or '',
                'work_email': user.employee_id.work_email,
                'user_code': user.employee_id.barcode or '',
                'department_id': user.current_department_id.id or 0,
                'department_name': user.current_department_id.name or '',
                'department_code': user.current_department_id.code or '',
                'manager': user.employee_id.parent_id.name or '',
                'parent_current_department': {
                    'id': user.current_department_id.parent_id.id or 0,
                    'name': user.current_department_id.parent_id.name or '',
                    'code': user.current_department_id.parent_id.code or '',
                },
                'avatar_url': user.get_avatar_url(),
                # 'service_id': user.current_department_id.service_ids[0].id if user.current_department_id.service_ids else '',
                # 'service_name': user.current_department_id.service_ids[0].name if user.current_department_id.service_ids else '',
                'address': user.employee_id.work_location or ''
            }
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy thông tin cá nhân thành công!'),
                'profile': profile,
                'STATUS_CODE': '00'
            }
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

    # Cập nhật avatar người dùng
    @http.route(['/api/v1/update_user_avatar'], auth='public', type='json', save_session=False, methods=['POST'])
    def update_user_avatar(self, data):
        header_token = request.httprequest.headers.get('authorization')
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
        try:
            # check quyền update avatar của user
            if not request.env['res.users']._check_action_permission('update_user_avatar'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Permission Deny! Bạn không có quyền thực hiện hành động này!\n'
                               'Cần có quyền `GENERAL_GENERAL`',
                    'STATUS_CODE': '04'
                }
            if not data or not data.get('avatar'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Invalid data!',
                    'STATUS_CODE': '05'
                }
            else:
                user.write({'image_128': data.get('avatar')})
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Cập nhật ảnh đại diện thành công!'),
                'id': user.id,
                'avatar_url': user.get_avatar_url(),
                'STATUS_CODE': '00'
            }
        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '05'
            }

