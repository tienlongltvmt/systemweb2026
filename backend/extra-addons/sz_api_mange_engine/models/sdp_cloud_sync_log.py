# -*- coding: utf-8 -*-

from odoo import models, fields, api, _

from odoo.exceptions import ValidationError, AccessError
import json
import requests
from datetime import timedelta, datetime
import urllib
DEFAULT_URL_SERVER = 'https://sz-dev.systemzlabs.tech'


class SyncSDPCloudLog(models.Model):
    _name = "sdp.cloud.sync.log"

    name = fields.Char("Tên")
    date = fields.Datetime("Ngày log")
    log_data = fields.Char("Message")
    request_id = fields.Integer("Request ID")
    is_not_check_state = fields.Boolean("Không check trạng thái")

    def action_create_data_connection(self):
        #   gửi tạo dữ liệu SDP cloud qua button
        request_id = self.request_id
        record = self.action_create_requests_data(request_id)
        if record:
            message = "Dữ liệu công việc đã được tạo thành công trên hệ thống SDP Cloud"
        else:
            message = "Dữ liệu công việc có lỗi trong quá trình tạo trên hệ thống SDP Cloud"
        self.write({'log_data': message,
                     'date': datetime.now().replace(microsecond=0)})

    def test_connection(self):
        # a = self.action_request_delete_to_sdp_cloud(9300)
        # b = self.action_create_requests_data(9300)
        # self.action_update_status_cancel_to_sdp_cloud(9300)
        # c = self.action_update_status_to_sdp_cloud(9300)
        # d = self.action_update_status_refuse_done_to_sdp_cloud(9300)
        # self.action_create_requests_data(9300)
        # self.action_create_requests_data(9475)
        self.action_update_technician_description_to_sdp_cloud(14799, 9475,"Thay đổi noi dung")

    def test_send_attachment(self):
        request = self.env['request.request'].browse(self.request_id)
        attachment = request.attachment_ids
        for att in attachment:
            file_name = 'test_send_file'
            self.action_send_attachment_file(file_name, att, request.id)

    def action_sdp_create_requests_data(self, request_id):
        if not request_id and self.request_id:
            #   TH call thủ công up theo request id
            request_id = self.request_id
        if request_id:
            request = self.env['request.request'].browse(request_id)
            if request.sdp_cloud_status == 'open':
                self.action_create_requests_data(request_id)

    def get_sdp_cloud_info(self):
        url = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_url', False)
        client_id = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_client_id', False)
        client_secret = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_client_secret',
                                                                         False)
        token = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_token', False)
        refresh_token = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_refresh_token',
                                                                         False)
        api_endpoint = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.sdp_api_endpoint',
                                                                        False)
        if not url:
            raise ValidationError("URL sdp Cloud not found in system")
        if not client_id:
            raise ValidationError("Client ID sdp Cloud not found in system")
        if not client_secret:
            raise ValidationError("Client Secret sdp Cloud not found in system")
        if not token:
            raise ValidationError("Token sdp Cloud not found in system")
        if not refresh_token:
            raise ValidationError("Refresh sdp Cloud not found in system")
        info = {
            'url': url,
            'client_id': client_id,
            'client_secret': client_secret,
            'token': token,
            'refresh_token': refresh_token,
            'api_endpoint': api_endpoint,
        }
        return info

    def get_access_token(self):
        sdp_date_valid_token = self.env['ir.config_parameter'].sudo().get_param(
            'sz_api_mange_engine.sdp_date_valid_token', False)
        date_now = datetime.now().replace(microsecond=0)
        if not sdp_date_valid_token or (
                sdp_date_valid_token and date_now > datetime.strptime(sdp_date_valid_token, '%Y-%m-%d %H:%M:%S')):
            data_refresh = self.refresh_token()
            if data_refresh:
                access_token = data_refresh.get('access_token', False)
                time_valid = data_refresh.get('expries_in', 3600)
                #   luôn get token trước thời hạn 1 phút
                #   remove microsecond để tránh lỗi convert khi write vào param
                sdp_date_valid_token = (date_now + timedelta(seconds=time_valid - 60)).replace(microsecond=0)
                self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_token', access_token)
                self.env['ir.config_parameter'].sudo().set_param('sz_api_mange_engine.sdp_date_valid_token',
                                                                 sdp_date_valid_token)
                return access_token
            else:
                return False
        else:
            info = self.get_sdp_cloud_info()
            return info.get('token')

    def refresh_token(self):
        message_log = []
        try:
            param_config = self.get_sdp_cloud_info()
            url = param_config['url'] + '/oauth/v2/token'
            refresh_token = param_config['refresh_token']
            client_id = param_config['client_id']
            client_secret = param_config['client_secret']
            payload = {'refresh_token': f'{refresh_token}',
                       'grant_type': 'refresh_token',
                       'client_id': f'{client_id}',
                       'client_secret': f'{client_secret}'}
            files = []
            headers = {}
            try:
                response = requests.request("POST", url, headers=headers, data=payload, files=files)
                if response.status_code == 200:
                    data = json.loads(response.content.decode('utf8'))
                    return data
            except Exception as e:
                message_log.append(str(e))
        except ValidationError as valid:
            message_log.append(valid)
        self.create({'log_data': ','.join(message_log),
                     'date': datetime.now().replace(microsecond=0)})
        return False

    def action_create_requests_data(self, request_id):
        api_state = False
        url_server = self.env['ir.config_parameter'].sudo().get_param('sz_api_mange_engine.url_server',
                                                                      DEFAULT_URL_SERVER)
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        # refresh_token = self.refresh_token()
        param_config = self.get_sdp_cloud_info()
        if access_token:
            api_endpoint = param_config['api_endpoint']
            url_add = api_endpoint + '/api/v3/requests'
            request = obj_request.browse(request_id)
            subject = f"{request.name or ''} {request.name_request or ''}".strip()  # tên công việc
            # email_ids_to_notify = 'nhanvien@systemz.com.vn'  # email của user request công việc
            email_ids_to_notify = request.author_id.email or ''  # email của user request công việc
            udf_fields = request.id  # id request
            # template_name = request.name_request or ''
            description = request.request_text or ''
            user_assignment_mail = request.user_id.email if request.user_id else ''
            user_assignment_str = f'<br> #{user_assignment_mail}' if user_assignment_mail else ''
            fe_url = url_server + f'/request/detail/{request_id}'
            department_code = request.assign_department.code or '' if request.assign_department else ''
            request_data = {
                "request": {
                    "subject": f"{subject}",
                    "requester": {
                        "email_id": f"{email_ids_to_notify}",
                    },
                    # "email_ids_to_notify": [f"{email_ids_to_notify}"],
                    "udf_fields": {
                        "udf_char4": f"{udf_fields}",
                        "udf_char5": f"{fe_url}",
                        "udf_char6": f"{department_code}"
                    },
                    "template": {
                        "name": "Mẫu yêu cầu từ SystemZ",
                    },
                    "description": f'{description} {user_assignment_str}',
                }}
            headers = {
                'Accept': 'application/vnd.manageengine.sdp.v3+json',
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': f'Zoho-oauthtoken {access_token}'
            }
            payload = {
                "input_data": json.dumps(request_data)
            }
            try:
                response = requests.request("POST", url_add, headers=headers, data=payload)
                if response.ok:
                    data_request = json.loads(response.text).get('request', False)
                    request.write({
                        'sdp_cloud_id': data_request.get('id', '') if data_request else '',
                        'sdp_cloud_status': 'done',
                        'sdp_date_update': datetime.now().replace(microsecond=0),
                    })
                    return True
                else:
                    return False
            except Exception as e:
                self.write({
                    'log_data': str(e)
                })
        else:
            self.create({'log_data': "Get token is error, please check the system information again",
                         'date': datetime.now().replace(microsecond=0)})
        return api_state

    def action_search_id_spd_to_request_id(self, request_id):
        """
        Func tạm thời chưa sử dụng
        """
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        param_config = self.get_sdp_cloud_info()
        if access_token:
            api_endpoint = param_config['api_endpoint']
            data_search = json.dumps({
                "list_info": {
                    "row_count": 10,
                    "page": 1,
                    "search_criteria": [
                        {
                            "field": "udf_fields.udf_char4",
                            "condition": "is",
                            "value": f"{request_id}"
                        }
                    ]
                }
            })
            data_encode_uri = urllib.urlencode(data_search)
            url_list = api_endpoint + '/api/v3/requests?' + data_encode_uri
            request = obj_request.browse(request_id)
            payload = {}
            headers = {
                'Accept': 'application/vnd.manageengine.sdp.v3+json',
                'Authorization': f'Zoho-oauthtoken {access_token}'
            }

        response = requests.request("GET", url_list, headers=headers, data=payload)
        return response

    def action_send_attachment_file(self, attachment, request_id):
        api_state = False
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        param_config = self.get_sdp_cloud_info()
        if access_token:
            try:
                request = obj_request.browse(request_id)
                id_sdp_cloud = request.sdp_cloud_id
                if id_sdp_cloud:
                    api_endpoint = param_config['api_endpoint']
                    url_add_file = api_endpoint + f'/api/v3/requests/{id_sdp_cloud}/_uploads'

                    payload = {'addtoattachment': 'true'}
                    files = [
                        ('filename', (f'{attachment.name}', attachment.raw, 'text/plain'))
                    ]
                    headers = {
                        'Accept': 'application/vnd.manageengine.sdp.v3+json',
                        'Authorization': f'Zoho-oauthtoken {access_token}'
                    }
                    response = requests.request("POST", url_add_file, headers=headers, data=payload, files=files)
                    if response.ok:
                        return True
                else:
                    self.create({'log_data': f"Add attachment {request_id}: Request is not save id sdp cloud ",
                                 'date': datetime.now().replace(microsecond=0)})
            except Exception as e:
                str_error = str(e)
                self.create({'log_data': f"Add attachment: {str_error}",
                             'date': datetime.now().replace(microsecond=0)})
        else:
            self.create({'log_data': f"Add attachment {request_id}: Get token is false",
                         'date': datetime.now().replace(microsecond=0)})
        return api_state

    def action_update_status_to_sdp_cloud(self, request_id):
        api_state = False
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        param_config = self.get_sdp_cloud_info()
        if access_token:
            api_endpoint = param_config['api_endpoint']
            request = obj_request.browse(request_id)
            id_sdp_cloud = request.sdp_cloud_id
            if id_sdp_cloud:
                end_url = api_endpoint + f'/api/v3/requests/{id_sdp_cloud}'
                wait_done_reason = request.wait_done_reason or ""
                request_data = {
                    "request": {
                        "resolution": {
                            "content": f"{wait_done_reason}"
                        },
                        "status": {
                            "name": "Đã xử lý"
                        }
                    }
                }
                headers = {
                    'Accept': 'application/vnd.manageengine.sdp.v3+json',
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': f'Zoho-oauthtoken {access_token}'
                }
                payload = {
                    "input_data": json.dumps(request_data)
                }
                data_encode_uri = urllib.parse.urlencode(payload)
                try:
                    response = requests.request("PUT", end_url, headers=headers, data=data_encode_uri)
                    if not response.ok:
                        message_error = json.loads(response.content)
                        self.create({
                            'request_id'
                            'log_data': f"Work id {request_id}: Change status fail\n "
                                        f"{message_error}",
                            'date': datetime.now().replace(microsecond=0)})
                    else:
                        api_state = True
                except Exception as e:
                    self.write({
                        'log_data': str(e)
                    })
            else:
                self.create({'log_data': f"Work id {request_id} is not save id sdp cloud",
                             'date': datetime.now().replace(microsecond=0)})
        else:
            self.create({'log_data': "Get token is error, please check the system information again",
                         'date': datetime.now().replace(microsecond=0)})
        return api_state

    def action_request_delete_to_sdp_cloud(self, request_id):
        api_state = False
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        param_config = self.get_sdp_cloud_info()
        if access_token:
            api_endpoint = param_config['api_endpoint']
            request = obj_request.browse(request_id)
            id_sdp_cloud = request.sdp_cloud_id
            if id_sdp_cloud:
                end_url = api_endpoint + f'/api/v3/requests/{id_sdp_cloud}'
                payload = {
                }
                headers = {
                    'Accept': 'application/vnd.manageengine.sdp.v3+json',
                    'Authorization': f'Zoho-oauthtoken {access_token}'
                }
                try:
                    response = requests.request("DELETE", end_url, headers=headers, data=payload)
                    if not response.ok:
                        message_error = json.loads(response.content)
                        self.create({
                            'request_id'
                            'log_data': f"Work id {request_id}: Can not delete data in SPD cloud\n "
                                        f"{message_error}",
                            'date': datetime.now().replace(microsecond=0)})
                    else:
                        api_state = True
                except Exception as e:
                    self.write({
                        'log_data': str(e)
                    })
            else:
                self.create({'log_data': f"Work id {request_id} is not save id sdp cloud",
                             'date': datetime.now().replace(microsecond=0)})
        else:
            self.create({'log_data': "Get token is error, please check the system information again",
                         'date': datetime.now().replace(microsecond=0)})
        return api_state

    def action_update_status_cancel_to_sdp_cloud(self, request_id):
        api_state = False
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        param_config = self.get_sdp_cloud_info()
        if access_token:
            api_endpoint = param_config['api_endpoint']
            request = obj_request.browse(request_id)
            id_sdp_cloud = request.sdp_cloud_id
            if id_sdp_cloud:
                end_url = api_endpoint + f'/api/v3/requests/{id_sdp_cloud}'
                request_data = {
                    "request": {
                        "status": {
                            "name": "Hủy"
                        }
                    }
                }
                headers = {
                    'Accept': 'application/vnd.manageengine.sdp.v3+json',
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': f'Zoho-oauthtoken {access_token}'
                }
                payload = {
                    "input_data": json.dumps(request_data)
                }
                data_encode_uri = urllib.parse.urlencode(payload)
                try:
                    response = requests.request("PUT", end_url, headers=headers, data=data_encode_uri)
                    if not response.ok:
                        message_error = json.loads(response.content)
                        self.create({
                            'request_id'
                            'log_data': f"Work id {request_id}: Can not delete data in SPD cloud\n "
                                        f"{message_error}",
                            'date': datetime.now().replace(microsecond=0)})
                    else:
                        api_state = True
                except Exception as e:
                    self.write({
                        'log_data': str(e)
                    })
            else:
                self.create({'log_data': f"Work id {request_id} is not save id sdp cloud",
                             'date': datetime.now().replace(microsecond=0)})
        else:
            self.create({'log_data': "Get token is error, please check the system information again",
                         'date': datetime.now().replace(microsecond=0)})
        return api_state

    def action_update_status_refuse_done_to_sdp_cloud(self, request_id):
        api_state = False
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        param_config = self.get_sdp_cloud_info()
        if access_token:
            api_endpoint = param_config['api_endpoint']
            request = obj_request.browse(request_id)
            id_sdp_cloud = request.sdp_cloud_id
            if id_sdp_cloud:
                end_url = api_endpoint + f'/api/v3/requests/{id_sdp_cloud}'
                request_data = {
                    "request": {
                        "status": {
                            "name": "Mở"
                        }
                    }
                }
                headers = {
                    'Accept': 'application/vnd.manageengine.sdp.v3+json',
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': f'Zoho-oauthtoken {access_token}'
                }
                payload = {
                    "input_data": json.dumps(request_data)
                }
                data_encode_uri = urllib.parse.urlencode(payload)
                try:
                    response = requests.request("PUT", end_url, headers=headers, data=data_encode_uri)
                    if not response.ok:
                        message_error = json.loads(response.content)
                        self.create({
                            'request_id'
                            'log_data': f"Work id {request_id}: Can not update status cancel data request in SPD cloud\n "
                                        f"{message_error}",
                            'date': datetime.now().replace(microsecond=0)})
                    else:
                        api_state = True
                except Exception as e:
                    self.write({
                        'log_data': str(e)
                    })
            else:
                self.create({'log_data': f"Work id {request_id} is not save id sdp cloud",
                             'date': datetime.now().replace(microsecond=0)})
        else:
            self.create({'log_data': "Get token is error, please check the system information again",
                         'date': datetime.now().replace(microsecond=0)})
        return api_state

    def action_update_technician_description_to_sdp_cloud(self, user_id, request_id, comment):
        api_state = False
        obj_request = self.env['request.request']
        access_token = self.get_access_token()
        param_config = self.get_sdp_cloud_info()

        if not access_token:
            value = {
                'log_data': "Get token error, please check the system information again",
                'date': datetime.now().replace(microsecond=0)
            }
            self.create(value)
            return api_state
        api_endpoint = param_config['api_endpoint']
        request = obj_request.browse(request_id)
        id_sdp_cloud = request.sdp_cloud_id

        if not id_sdp_cloud:
            value = {
                'log_data': "Work id {} is not saved in SDP Cloud".format(request_id),
                'date': datetime.now().replace(microsecond=0)
            }
            self.create(value)
            return api_state

        end_url = "{}/api/v3/requests/{}".format(api_endpoint, id_sdp_cloud)
        user_obj = self.env['res.users'].browse(user_id)
        email = user_obj.email or user_obj.partner_id.email or 'unknown_email'

        updated_comment = "{} <br> #{}".format(comment, email)
        request_data = {
            "request": {
                "description": updated_comment
            }
        }

        headers = {
            'Accept': 'application/vnd.manageengine.sdp.v3+json',
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': f'Zoho-oauthtoken {access_token}'
        }

        payload = {"input_data": json.dumps(request_data)}

        try:
            response = requests.request("PUT", end_url, headers=headers, data=urllib.parse.urlencode(payload))
            if response.ok:
                api_state = True  # Thành công
            else:
                message_error = json.loads(response.content)
                value = {
                    'log_data': f"Work id {request_id}: Update failed in SDP Cloud\n {message_error}",
                    'date': datetime.now().replace(microsecond=0)
                }
                self.create(value)
        except Exception as e:
            self.create({'log_data': str(e), 'date': datetime.now().replace(microsecond=0)})

        return api_state

