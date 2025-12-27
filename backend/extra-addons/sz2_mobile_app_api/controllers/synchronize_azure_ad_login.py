# -*- coding: utf-8 -*-

from odoo import http, _
from odoo.http import request
import logging
import odoo
import requests
import json
from datetime import datetime
from odoo.exceptions import ValidationError
import re
import jwt
from cryptography.hazmat.primitives import serialization

_logger = logging.getLogger(__name__)


class AzureADRestAPI(http.Controller):
    @http.route(['/api/v1/res_users/get_token_from_azure'], type='json', save_session=False, auth="public", methods=['POST'])
    def get_token_from_azure(self, **post):
        res = {}
        header_token = request.httprequest.headers.get('authorization')
        try:
            token = header_token.replace('Bearer ', '')
            device_token = request.jsonrequest.get('device_token') or False
            if token:
                # verify domain email user and app id khi login
                regex = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
                decode_token = request.env['bas.token'].sudo().decode_jwt_token(jwt_token=token)
                upn = decode_token.get('unique_name')
                email = decode_token.get('email')
                domain = False
                valid_email = False
                if not email and upn:
                    if (re.fullmatch(regex, upn)):
                        valid_email = True
                    if valid_email:
                        domain = upn.split('@')[1]
                if email:
                    domain = email.split('@')[1]
                check_domain_exits = request.env['bas.user.azure.domain'].sudo().search([('user_domain', '=', domain)])
                if not check_domain_exits:
                    res['RESULT'] = "ERROR"
                    res['email'] = email
                    res['MESSAGE'] = 'Tài khoản Azure của bạn không thuộc domain cho phép trên hệ thống SystemZ!'
                    return res
                app_id = decode_token.get('appid')
                oauth_provider_rec = request.env['ir.model.data'].sudo().get_object_reference('odoo_microsoft_account',
                                                                                              'provider_microsoft')[1]
                provider = request.env['auth.oauth.provider'].sudo().browse(oauth_provider_rec)
                system_app_id = provider.client_id
                if app_id != system_app_id:
                    res['RESULT'] = "ERROR"
                    res['email'] = email
                    res['MESSAGE'] = 'Tài khoản Azure của bạn không thuộc Azure app id cấu hình cho hệ thống SystemZ!'
                    return res

                #   Get Tenant ID
                tenant_id = request.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.azure_ad_tenant_id', '')
                if not tenant_id:
                    res['RESULT'] = "ERROR"
                    res['email'] = email
                    res['MESSAGE'] = 'Có lỗi khi kiểm tra thông tin người dùng từ hệ thống Azure AD!'
                    res['reason'] = 'Thông số Tenant ID hệ thống chưa được thiết lập, hãy báo lại với admin!'
                    return res

                #   New authorization use public key
                try:
                    check_azure_ad_url = f"https://login.microsoftonline.com/{tenant_id}/discovery/keys?appid={system_app_id}"
                    result_test = requests.get(check_azure_ad_url)
                    result_test_content = result_test.content
                    result_test_json = json.loads(result_test_content.decode().replace("'", '"'))

                    # Format keys as PEM
                    for key in result_test_json['keys']:
                        if jwt.get_unverified_header(token)['kid'] == (key['kid']):
                            public_key = key
                    rsa_pem_key = jwt.algorithms.RSAAlgorithm.from_jwk(json.dumps(public_key))
                    rsa_pem_key_bytes = rsa_pem_key.public_bytes(
                        encoding=serialization.Encoding.PEM,
                        format=serialization.PublicFormat.SubjectPublicKeyInfo
                    )

                    # Get algorithm from token header
                    alg = jwt.get_unverified_header(token)['alg']

                    # Get audience from token
                    audience = []
                    if decode_token.get('aud', False):
                        audience.append(decode_token.get('aud'))

                    # Decode token
                    if 'powerbi' in decode_token.get('aud'):
                        jwt.decode(
                            token,
                            key=rsa_pem_key_bytes,
                            algorithms=[alg],
                            verify=True,
                            audience=audience,
                            options={"verify_signature": True}
                        )
                    else:
                        headers = {
                            "Content-Type": "application/json",
                            "Authorization": header_token,
                        }
                        
                        add_userinfo_url = 'https://graph.microsoft.com/oidc/userinfo'
                        result = requests.post(add_userinfo_url, headers=headers)
                        if result.status_code != 200:
                            res['RESULT'] = "ERROR"
                            res['email'] = email
                            res['MESSAGE'] = 'Có lỗi khi lấy thông tin người dùng từ hệ thống Azure AD!'
                            res['reason'] = json.loads(result.text)
                            return res
                except Exception as e:
                    res['RESULT'] = "ERROR"
                    res['MESSAGE'] = 'Lỗi khi xác thực thông tin người dùng từ hệ thống Azure AD!'
                    _logger.exception(odoo.tools.exception_to_unicode(e))
                    return res

                #   Old authorization use graph
                # add_userinfo_url = 'https://graph.microsoft.com/oidc/userinfo'
                # result = requests.post(add_userinfo_url, headers=headers)
                # if result.status_code != 200:
                #     res['RESULT'] = "ERROR"
                #     res['email'] = email
                #     res['MESSAGE'] = 'Có lỗi khi lấy thông tin người dùng từ hệ thống Azure AD!'
                #     res['reason'] = json.loads(result.text)
                #     return res
                # userinfo_data = result.json()
                # user_email = userinfo_data.get('email')
                # if not userinfo_data.get('email'):
                #     user_email = upn
                # if not (userinfo_data and user_email):
                #     res['RESULT'] = "ERROR"
                #     res['email'] = email
                #     res['MESSAGE'] = 'Không có thông tin người dùng từ hệ thống Azure AD!'
                #     return res
                # user_name = userinfo_data.get('name')

                user_name = decode_token.get('name')
                user_login = upn
                user = request.env['res.users'].sudo().search(
                    [('login', '=', user_login), '|', ('active', '=', True), ('active', '=', False)])
                if user:
                    if not user.active:
                        res['RESULT'] = "ERROR"
                        res['email'] = email
                        res['MESSAGE'] = "Tài khoản người dùng đang ở trạng thái dừng hoạt động. Vui lòng liên hệ admin để kích hoạt lại tài khoản!"
                        return res

                    user_id = user.id
                    token_obj = request.env['bas.token'].sudo().search(
                        [('token_id', '=', token), ('user_id', '=', user_id)], limit=1)
                    if not token_obj:
                        token_obj = request.env['bas.token'].sudo().create_token(token, user, device_token)
                    request.env.uid = user.id
                    group_department_obj = request.env['bas.group.department'].sudo().search(
                        [('user_id', '=', user.id), ('department_id', '=', user.current_department_id.id)])

                    if group_department_obj:
                        if group_department_obj[0].group_id.id == request.env.ref(
                                'sz2_servicedesk_customize.bas_group_expert').id:
                            flag_position = 0
                        elif group_department_obj[0].group_id.id == request.env.ref(
                                'sz2_servicedesk_customize.bas_group_department_manager').id:
                            flag_position = 1
                        else:
                            flag_position = -1
                    else:
                        flag_position = -1

                    res['RESULT'] = 'SUCCESS'
                    res['token'] = token_obj.token_id
                    res['name'] = user.name
                    res['login'] = user.login
                    res['uid'] = user_id
                    res['email'] = user.email
                    res['current_language'] = user.current_language or None
                    res['department_id'] = user.current_department_id.id or ''
                    res['department_org_level'] = user.current_department_id.org_level
                    res['department_code'] = user.current_department_id.code
                    res['parent_department'] = {
                        "id": user.current_department_id.parent_id.id or 0,
                        "name": user.current_department_id.parent_id.name or '',
                        "code": user.current_department_id.parent_id.code or ''
                    }
                    res['employee_id'] = {
                        'id': user.employee_id.id or 0,
                        'name': user.employee_id.name or '',
                        'code': user.employee_id.barcode or '',
                    }
                    res['department_name'] = user.current_department_id.name or ''
                    res['service_id'] = user.current_department_id.service_ids[
                        0].id if user.current_department_id.service_ids else ''
                    res['service_name'] = user.current_department_id.service_ids[
                        0].name if user.current_department_id.service_ids else ''
                    res['position'] = user.employee_id.job_id.name or ''
                    res['date_join_company'] = user.employee_id.date_join_company.strftime('%Y-%m-%d') if user.employee_id and user.employee_id.date_join_company else ''
                    res['flag_position'] = flag_position
                    # res['list_menu'] = user.get_list_menu()  # Do not get list menu in here
                    code = user.lang if user.lang else 'vi_VN'
                    lang_code = request.env['res.lang'].search([('code', '=', code)])
                    res['format_lang'] = lang_code.get_format_lang()['list_format'][0]
                    # request.session.logout()
                    # return json.dumps(res)
                    return res
                else:
                    user = request.env['res.users'].sudo().create_user_from_azure_ad_login(user_login, user_name)
                    request.env.uid = user.id
                    token_obj = request.env['bas.token'].sudo().create_token(token, user, device_token)

                    group_department_obj = request.env['bas.group.department'].sudo().search(
                        [('user_id', '=', user.id),
                         ('department_id', '=', user.current_department_id.id)])

                    if group_department_obj:
                        if group_department_obj[0].group_id.id == request.env.ref(
                                'sz2_servicedesk_customize.bas_group_expert').id:
                            flag_position = 0
                        elif group_department_obj[0].group_id.id == request.env.ref(
                                'sz2_servicedesk_customize.bas_group_department_manager').id:
                            flag_position = 1
                        else:
                            flag_position = -1
                    else:
                        flag_position = -1

                    res['RESULT'] = 'SUCCESS'
                    res['token'] = token_obj.token_id
                    res['name'] = user.name
                    res['login'] = user.login
                    res['uid'] = user.id
                    res['email'] = user.email
                    res['current_language'] = user.current_language or None
                    res['department_id'] = user.current_department_id.id or ''
                    res['employee_id'] = {
                        'id': user.employee_id.id or 0,
                        'name': user.employee_id.name or '',
                        'code': user.employee_id.barcode or '',
                    }
                    res[
                        'department_org_level'] = user.current_department_id.org_level
                    res['department_code'] = user.current_department_id.code
                    res['parent_department'] = {
                        "id": user.current_department_id.parent_id.id or 0,
                        "name": user.current_department_id.parent_id.name or '',
                        "code": user.current_department_id.parent_id.code or ''
                    }
                    res['department_name'] = user.current_department_id.name or ''
                    res['service_id'] = user.current_department_id.service_ids[
                        0].id if user.current_department_id.service_ids else ''
                    res['service_name'] = user.current_department_id.service_ids[
                        0].name if user.current_department_id.service_ids else ''
                    res['position'] = user.employee_id.job_id.name or ''
                    res['date_join_company'] = user.employee_id.date_join_company.strftime('%Y-%m-%d') if user.employee_id and user.employee_id.date_join_company else ''
                    res['flag_position'] = flag_position
                    # res['list_menu'] = user.get_list_menu()
                    code = user.lang if user.lang else 'vi_VN'
                    lang_code = request.env['res.lang'].search([('code', '=', code)])
                    res['format_lang'] = lang_code.get_format_lang()['list_format'][0]
                    return res
        except Exception as e:
            res['RESULT'] = "ERROR"
            res['MESSAGE'] = e
            _logger.exception(odoo.tools.exception_to_unicode(e))
            return res

    # api delete device token for web app
    @http.route(['/api/v1/delete_device_token'], auth='public', type='json', save_session=False, methods=['POST'])
    def delete_device_token(self, **data):
        json_value = request.jsonrequest.copy()
        header_token = request.httprequest.headers.get('authorization')
        try:
            token = header_token.replace('Bearer ', '')
            device_token = json_value.get('device_token', False)
            # user_id = json_value.get('user_id')
            # user = request.env['res.users'].sudo().search([('id', '=', user_id)])
            # if not user:
            #     res = {
            #         'RESULT': 'ERROR',
            #         'MESSAGE': 'Không tìm thấy user trong hệ thống!',
            #     }
            #     return res
            # else:
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            device_token_obj = request.env['bas.token'].sudo().search([('device_token', '=', device_token),
                                                                       ('user_id', '=', user)], limit=1)
            if device_token_obj:
                device_token_obj.unlink()
                res = {
                    'RESULT': 'SUCCESS',
                    'MESSAGE': 'Xóa device token thành công!',
                }
                return res
        except ValidationError as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Sai thông tin truyền vào!',
                'reason': e
            }
            return res
