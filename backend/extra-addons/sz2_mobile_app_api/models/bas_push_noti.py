import re
import requests
import json
import redis
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
from datetime import datetime, timedelta
from pyfcm import FCMNotification
from pymongo import MongoClient
from xml.sax.saxutils import unescape
from google.oauth2 import service_account
from google.auth.transport.requests import Request
import firebase_admin
from firebase_admin import credentials, messaging
import logging

_logger = logging.getLogger(__name__)


class MailMail(models.Model):
    _inherit = 'mail.mail'

    # def send(self, auto_commit=False, raise_exception=False):
    #     if self.env.context.get('z_send', False):
    #         return super(MailMail, self).send(auto_commit=auto_commit, raise_exception=raise_exception)
    #     else:
    #         return False


class MailTemplate(models.Model):
    _inherit = 'mail.template'

    is_noti = fields.Boolean(default=False, string='Là noti')
    bas_type = fields.Selection([('create', 'Tạo mới'),
                                 ('create_over_level', 'Giao việc vượt cấp'),
                                 ('start', 'Tiếp nhận'),
                                 ('start_cms', 'Gửi hồ sơ'),
                                 ('approved', 'Phê duyệt'),
                                 ('refuse', 'Từ chối'),
                                 ('refuse_root', 'Từ chối request gốc'),
                                 ('reassign', 'Giao lại'),
                                 ('cancel', 'Hủy'),
                                 ('wait_done', 'Chờ xác nhận hoàn thành'),
                                 ('refuse_done', 'Từ chối xác nhận hoàn thành'),
                                 ('done', 'Hoàn thành'),
                                 ('done_root_request', 'Hoàn thành hồ sơ gốc'),
                                 ('confirm_done', 'Xác nhận hoàn thành'),
                                 ('invitation', 'Mời đánh giá'),  # not use
                                 ('invitation_rating', 'Mời đánh giá'),
                                 ('request_rating', 'Yêu cầu đánh giá'),
                                 ('rated', 'Đã được đánh giá'),
                                 ('active', 'Lưu trữ'),
                                 ('continue', 'Tiếp tục'),
                                 ('change_sla', 'Đề xuất thay đổi SLA'),
                                 ('confirm_sla', 'Phê duyệt thay đổi SLA'),
                                 ('refuse_sla', 'Từ chối thay đổi deadline'),
                                 ('noti_old_assignee', 'Noti lại người được giao cũ'),
                                 ('change_deadline', 'Thay đổi deadline'),
                                 ('hashtag_user', 'Noti tag người dùng'),
                                 ('hashtag_related_user', 'Noti tag người dùng liên quan'),
                                 ], default='', string='Loại hành động')
    active = fields.Boolean(string='active', default=True)

    def write(self, values):
        record = super(MailTemplate, self).write(values)
        if record and values.get('body_html', False):
            for line in self:
                #   19845 update lại thông tin dịch theo body gốc template email
                record_trans = self.env['ir.translation'].search([('res_id', '=', line.id),
                                                                  ('name', '=', 'mail.template,body_html')])
                for rec in record_trans:
                    rec.value = values.get('body_html', '')
        return record

    def send_mail(self, res_id, force_send=False, raise_exception=False, email_values=None, notif_layout=False):
        self.ensure_one()
        if self.env.context.get('z_send', False):
            return super(MailTemplate, self).send_mail(res_id=res_id, force_send=force_send, raise_exception=raise_exception, email_values=email_values, notif_layout=notif_layout)
        else:
            return False

    def generate_recipients(self, results, res_ids):
        self.ensure_one()
        if self.is_noti:
            for i in res_ids:
                partner_to = results[i].get('partner_to') or ''
                user_noti = [int(pid) for pid in partner_to.split(',') if pid]
                results[i]['user_noti'] = user_noti
        res = super(MailTemplate, self).generate_recipients(results=results, res_ids=res_ids)
        force_user_ids = self.env.context.get('force_send_user_ids', [])
        if force_user_ids:
            print(">>>>>>>>> SEND MAIL FOR  FOLLOWERS:")
            print(res)
        return res


class BasPushNoti(models.Model):
    _name = "bas.push.noti"
    _description = 'Bas Push Noti'

    name = fields.Char()

    def _get_app_codes_by_type(self):
        return {
            'request': ['create', 'create_over_level', 'start', 'start_cms', 'approved', 'refuse', 'refuse_root',
                        'reassign', 'cancel', 'wait_done', 'refuse_done', 'done', 'done_root_request',
                        'confirm_done', 'invitation', 'invitation_rating', 'request_rating', 'rated', 'change_sla',
                        'confirm_sla', 'refuse_sla', 'noti_old_assignee', 'change_deadline', 'inactive_employee_assigned', 'manager_request',
                        'reminder_person', 'reminder_group', 'add_follower', 'remove_follower', 'rating_noti', 'request_rating_noti', 'hashtag_user',
                        'approved_request_request', 'refuse_request_request', 'save_request_request', 'refuse_after_approved_request_request', 'add_action_reason'],
            'news': ['request_approval_post', 'approved_post', 'refuse_post'],
            'voc': ['new_assessment'],
            'configmasterdata': []
        }

    def _get_app_code(self, action_type):
        """

        @param action_type:
        @return:
        """
        app_codes_by_type = self._get_app_codes_by_type()
        for key, values in app_codes_by_type.items():
            if action_type in values:
                return key
        return None

    def _get_allowed_users_for_notification(self, user_ids, app_code=None, action_type=None):
        """

        @param user_ids:
        @param app_code:
        @param action_type:
        @return:
        """
        if app_code is None:
            app_code = self._get_app_code(action_type)
        if app_code:
            return user_ids
        return []

    def get_access_token(self, server_infor_str): 
        key_in_cache = 'firebase_access_token'
        # get token from redis cache
        redis_connector = self.env['redis.connector']
        access_token = redis_connector.get(key_in_cache)
        if access_token:
            return access_token
        server_infor = json.loads(server_infor_str)
        credentials = service_account.Credentials.from_service_account_info(
            server_infor,
            scopes=["https://www.googleapis.com/auth/firebase.messaging"]
        )
        credentials.refresh(Request())
        # get now time with utc time
        now = datetime.utcnow()
        # store the token into redis cache        
        # get credentials.expiry - 10 minutes from credentials.token jwt token format by utc time
        expire_time = credentials.expiry - now - timedelta(minutes=10)
        redis_connector.set(key_in_cache, credentials.token, expire_time)
        
        return credentials.token

    def action_push_noti_queue(self, action_type=False, res_id=False, option=False, rule_id=False, user_ids=None, model=False):
        if action_type and res_id:
            ICPSudo = self.env['ir.config_parameter'].sudo()
            mongo_user = ICPSudo.get_param('mongo_user')
            mongo_password = ICPSudo.get_param('mongo_password')
            mongo_url = ICPSudo.get_param('mongo_url')
            mongo_db = ICPSudo.get_param('mongo_db')
            mongo_collection = ICPSudo.get_param('mongo_collection')
            if not mongo_url:
                raise ValidationError('Thiếu cấu hình mongo url (mongo_url)')
            if not mongo_user:
                raise ValidationError('Thiếu cấu hình mongo user (mongo_user)')
            if not mongo_password:
                raise ValidationError('Thiếu cấu hình mongo user password (mongo_password)')
            if not mongo_db:
                raise ValidationError('Thiếu cấu hình mongo db name (mongo_db)')
            if not mongo_collection:
                raise ValidationError('Thiếu cấu hình mongo collection (mongo_collection)')
            if mongo_password and mongo_url and mongo_user:
                connection = 'mongodb://{mongo_user}:{mongo_password}@{mongo_url}{mongo_db}'.format(mongo_user=mongo_user,
                                                                                          mongo_password=mongo_password,
                                                                                          mongo_url=mongo_url,
                                                                                          mongo_db=mongo_db)
                try:
                    client = MongoClient(connection)
                    client.server_info()
                except:
                    raise ValidationError('Không thể kết nối đến mongodb')
            tag_re = re.compile(r'<[^>]+>')
            if not option or option == 1:
                domain = [('is_noti', '=', True), ('bas_type', '=', action_type)]
                if rule_id and action_type == 'reminder_group':
                    domain.extend([('rule_id', '=', rule_id), ('is_unactive', '=', False)])
                if model:
                    domain.append(('model_id.model', '=', model))
                template_ids = self.env['mail.template'].sudo().search(domain)
                try:
                    service_account_info = {
                        "type": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_TYPE'),
                        "project_id": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_PROJECT_ID'),
                        "private_key_id": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_PRIVATE_KEY_ID'),
                        "private_key": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_PRIVATE_KEY'),
                        "client_email": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_CLIENT_EMAIL'),
                        "client_id": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_CLIENT_ID'),
                        "auth_uri": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_AUTH_URI'),
                        "token_uri": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_TOKEN_URI'),
                        "auth_provider_x509_cert_url": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_AUTH_PROVIDER_X509_CERT_URL'),
                        "client_x509_cert_url": self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.FIREBASE_CREDENTIALS_CLIENT_X509_CERT_URL')
                    }
                    cred = credentials.Certificate(service_account_info)
                    firebase_admin.initialize_app(cred)
                except Exception as e:
                    _logger.error(f"Failed to initialize Firebase Admin SDK: {e}")
                for template_id in template_ids:
                    if template_id.model_id.model == 'request.request':
                        request = self.env['request.request'].sudo().browse(res_id)
                        if request.exists() and not request.active:
                            continue
                    bas_type_value = dict(template_id._fields['bas_type'].selection)
                    if template_id:
                        list_user = user_ids
                        value = template_id.sudo().generate_email(res_id, ['body_html', 'partner_to', 'subject'])
                        if not list_user:
                            # nguoi nhan
                            list_user = value.get('user_noti', False)
                        if not list_user or list_user == '':
                            continue
                        app_code = self._get_app_code(action_type)
                        list_users = self._get_allowed_users_for_notification(user_ids=list_user, app_code=app_code)
                        to_day = datetime.now()
                        message_title = value.get('subject', 'Notifications')
                        message_body = value.get('body_html', bas_type_value.get(template_id.bas_type, False))
                        # server_key = self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.firebase_server_key')
                        # push_service = FCMNotification(api_key=server_key)
                        # declare push service information
                        #server_infor_str = self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.firebase_server_info')
                        #access_token = self.get_access_token(server_infor_str)
                        #headers = {
                        #    "Authorization": f"Bearer {access_token}",
                        #    "Content-Type": "application/json; UTF-8",
                        #}
                        #project_id = self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.firebase_project_id')
                        #url = f"https://fcm.googleapis.com/v1/projects/{project_id}/messages:send"
                        
                        db = client[mongo_db]
                        for user_id in list_users:
                            list_device_token = self.env['systemz.device_token'].sudo().get_device_token_by_user(user_id)
                            # device_token_obj = self.env['bas.token'].sudo().search([('user_id', '=', user_id), ('expire_date', '>=', to_day)])
                            if list_device_token:
                                # list_device_token = []
                                # for r in device_token_obj:
                                #     if r.device_token and r.device_token not in list_device_token:
                                #         list_device_token.append(r.device_token)
                                message_body = tag_re.sub('', message_body)

                                if message_body:
                                    message_body = unescape(message_body)
                                if message_title:
                                    message_title = unescape(message_title)

                                mongoData = {
                                    'type': 'noti',
                                    'app_code': app_code,
                                    'res_id': res_id,
                                    'model': template_id.model_id.model,
                                    'detailLink': {
                                        'toAppCode': app_code
                                    },
                                    'action_type': action_type,
                                    'template_id': template_id.id,
                                    'user_ids': list_users,
                                    'user_id': user_id,
                                    'title': message_title,
                                    'body': message_body,
                                    'create_uid': self.env.user.id,
                                    'status': True,
                                    'read_status': False,
                                    'date': to_day.strftime('%Y-%m-%d %H:%M:%S')
                                }

                                if template_id.model_id.model == 'kpi.report.month.main':
                                    report = self.env['kpi.report.month.main'].sudo().browse(res_id)
                                    if report.exists():
                                        mongoData['report_type'] = report.report_type

                                data = {
                                    'type': 'noti',
                                    'app_code': app_code,
                                    'res_id': '{res_id}',
                                    'model': template_id.model_id.model,
                                    'detailLink': '{\'toAppCode\': \'{app_code}\'}',
                                    'action_type': action_type,
                                    'template_id': '{template_id.id}',
                                    # parse list_users to json string
                                    'user_ids': '{list_users}',
                                    'user_id': '{user_id}',
                                    'title': message_title,
                                    'body': message_body,
                                    'create_uid': '{self.env.user.id}',
                                    'status': 'true',
                                    'read_status': 'false',
                                    'date': to_day.strftime('%Y-%m-%d %H:%M:%S')
                                }
                                collection = db[mongo_collection]
                                noti_mongo = collection.insert_one(mongoData)
                                data.update({'_id': str(noti_mongo.inserted_id)})
                                send_failed = False
                                try:
                                    for token in list_device_token:
                                        #response = requests.post(url, headers=headers, json={
                                        #    "message": {
                                        #        "token": token,
                                        #        "notification": {
                                        #            "title": message_title,
                                        #            "body": message_body
                                        #        },
                                        #        "data": data
                                        #    }
                                        #})
                                        if not firebase_admin._apps:
                                            _logger.info("Firebase Admin SDK was not initialized. Skipping notification.")
                                            continue
                                        try:
                                            _logger.info(f"Sending Firebase notification to token: {token}")
                                            message_data =  {
                                                    "token": token,
                                                    "notification": messaging.Notification(
                                                        title=message_title,
                                                        body=message_body
                                                    ),
                                                    "data": data
                                                }
                                            message = messaging.Message(**message_data)
                                            response = messaging.send(message)
                                            _logger.info(f"Firebase Message ID of {message_title}: {response}")
                                        except Exception as e:
                                            _logger.error(f"Firebase Error sending {message_title}: {e}")
                                            send_failed = True
                                    # result = push_service.notify_multiple_devices(registration_ids=list_device_token, message_title=message_title, message_body=message_body, data_message=data)
                                except:
                                    send_failed = True
                                
                                if send_failed:
                                    myquery = {
                                        "_id": noti_mongo.inserted_id,
                                    }
                                    newvalues = {"$set": {"status": False}}
                                    list_noti_mongo = collection.update_many(myquery, newvalues)
            if not option or option == 2:
                mail_domain = [('is_noti', '=', False), ('bas_type', '=', action_type)]
                if rule_id and action_type == 'reminder_group':
                    mail_domain.extend([('rule_id', '=', rule_id), ('is_unactive', '=', False)])
                if model:
                    mail_domain.append(('model_id.model', '=', model))
                template_ids = self.env['mail.template'].search(mail_domain)
                if template_ids:
                    ctx = self.env.context.copy()
                    ctx['z_send'] = True
                    ctx['force_send_user_ids'] = user_ids
                    for template_id in template_ids:
                        mail_already_sent = False
                        list_user = user_ids
                        if not list_user:
                            mail_to = template_id.sudo().generate_email(res_id, ['email_to']).get('email_to', False)
                            if not mail_to:
                                continue
                        
                        # Xử lý đặc biệt cho email hoàn thành request với done_reason có thể bảo mật
                        if template_id.bas_type == 'done' and template_id.model_id.model == 'request.request':
                            request_obj = self.env['request.request'].sudo().browse(res_id)
                            if request_obj and request_obj.done_reason:
                                users = (request_obj.s_user_id | request_obj.created_by_id)
                                has_protected_users = False
                                for user in users:
                                    if request_obj.is_protected_reason_in_mail(user.id):
                                        has_protected_users = True
                                        break

                                if has_protected_users:
                                    body_html = template_id.sudo().generate_email(res_id, ['body_html']).get('body_html', '')
                                    if request_obj.done_reason and request_obj.done_reason in body_html:
                                        protected_body = body_html.replace(
                                            request_obj.done_reason,
                                            '<i class="fa fa-lock" style="margin-right: 4px;"></i>Nội dung bảo mật'
                                        )
                                        # Gửi email với nội dung đã sửa đổi
                                        mail_id = template_id.with_context(ctx).sudo().send_mail(
                                            res_id,
                                            email_values={'body_html': protected_body},
                                            force_send=True
                                        )
                                        mail_already_sent = True

                        if not mail_already_sent:
                            mail_id = template_id.with_context(ctx).sudo().send_mail(res_id, force_send=True)

                        if mail_id:
                            mail_obj = self.env['mail.mail'].sudo().search([('id', '=', mail_id)])
                            if mail_obj:
                                message_body = tag_re.sub('', mail_obj.body_html)
                                data = {
                                    'type': 'mail',
                                    'app': 'SystemZ',
                                    'res_id': res_id,
                                    'model': template_id.model_id.model,
                                    'action_type': action_type,
                                    'template_id': template_id.id,
                                    'mail_id': mail_id,
                                    'user_ids': mail_obj.recipient_ids.ids,
                                    'email_to': mail_obj.email_to,
                                    'cc': mail_obj.email_cc,
                                    'title': mail_obj.subject,
                                    'body': message_body,
                                    'create_uid': self.env.user.id,
                                    'status': mail_obj.state,
                                }
                                if mail_obj.state in ('sent', 'received'):
                                    mail_obj.sudo().unlink()
                                db = client[mongo_db]
                                collection = db[mongo_collection]
                                collection.insert_one(data)
                                if action_type in ['reminder_person', 'reminder_group']:
                                    diary = self.env['reminder.job.diary']
                                    vals = {
                                        'name': template_id.name,
                                        'receivers': mail_obj.email_to,
                                        'datetime': datetime.now(),
                                        'status': mail_obj.state,
                                        'user_id': self.env.user.id,
                                        'mail_id': mail_obj.id,
                                    }
                                    diary.create(vals)

    def action_push_noti(self, action_type=False, res_id=False, option=False, rule_id=False, user_ids=None, model=False):
        self.with_delay(channel='root.action_push_noti').action_push_noti_queue(action_type, res_id, option, rule_id,
                                                                                user_ids, model)
        # self.action_push_noti_queue(action_type, res_id, option, rule_id, user_ids)
