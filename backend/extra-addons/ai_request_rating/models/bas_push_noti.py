from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError, UserError
from odoo import fields, models, api, _
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from odoo.tools.mail import is_html_empty

from datetime import datetime, timedelta, date
from pyfcm import FCMNotification
from pymongo import MongoClient
from xml.sax.saxutils import unescape
import re


class BasPushNoti(models.Model):
    _inherit = "bas.push.noti"

    @api.model
    def get_mongo_connect_info(self):
        param_obj = self.env['ir.config_parameter'].sudo()
        mongo_user = param_obj.get_param('mongo_user')
        mongo_password = param_obj.get_param('mongo_password')
        mongo_url = param_obj.get_param('mongo_url')
        mongo_db = param_obj.get_param('mongo_db')
        mongo_collection = param_obj.get_param('mongo_collection')
        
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
        
        connection = 'mongodb://{mongo_user}:{mongo_password}@{mongo_url}{mongo_db}'.format(
            mongo_user=mongo_user, mongo_password=mongo_password, mongo_url=mongo_url, mongo_db=mongo_db)
        
        try:
            client = MongoClient(connection)
            client.server_info()
        except Exception as e:
            raise ValidationError('Không thể kết nối đến mongodb: {}'.format(e.__repr__()))

        db = client[mongo_db]
        collection = db[mongo_collection]
        return collection

    def action_push_rating_mail(self, action_type, res_id):
        mail_domain = [('bas_type', '=', action_type)]
        template_ids = self.env['mail.template'].search(mail_domain, limit=1)

        if not template_ids:
            return

        ctx = self.env.context.copy()
        ctx['z_send'] = True
        template_id = template_ids[0]
        mail_id = template_id.with_context(ctx).sudo().send_mail(res_id, force_send=True)

        mail_obj = self.env['mail.mail'].sudo().search([('id', '=', mail_id)])
        if not mail_obj:
            return

        if mail_obj.state in ('sent', 'received'):
            mail_obj.sudo().unlink()

    def action_push_rating_noti(self, action_type, res_id, noti_res_id=False, noti_model=False):
        collection = self.get_mongo_connect_info()
        tag_re = re.compile(r'<[^>]+>')

        template_dict = {
            'rating_noti': 'ai_request_rating.noti_request_rating_noti_mail_template',
            'request_rating_noti': 'ai_request_rating.noti_request_rating_mail_template',
        }
        template_ext = template_dict[action_type]
        template_id = self.env.ref(template_ext)

        bas_type_value = dict(template_id._fields['bas_type'].selection)

        value = template_id.sudo().generate_email(res_id, ['body_html', 'partner_to', 'subject'])
        list_user = value.get('user_noti', False)
        partner_ids = value.get('partner_ids', False)
        if not partner_ids:
            return

        to_day = datetime.now()
        message_title = value.get('subject', 'Notifications')
        message_body = value.get('body_html', bas_type_value.get(template_id.bas_type, False))
        device_token_obj = self.env['bas.token'].sudo().search(
            [('user_id', 'in', list_user), ('expire_date', '>=', to_day)])

        if device_token_obj:
            return

        server_key = self.env['ir.config_parameter'].sudo().get_param(
            'sz2_mobile_app_api.firebase_server_key')
        push_service = FCMNotification(api_key=server_key)
        list_device_token = []
        for r in device_token_obj:
            if r.device_token and r.device_token not in list_device_token:
                list_device_token.append(r.device_token)
        message_body = tag_re.sub('', message_body)

        if message_body:
            message_body = unescape(message_body)
        if message_title:
            message_title = unescape(message_title)

        data = {
            'type': 'noti',
            'res_id': noti_res_id and noti_res_id or res_id,
            'model': noti_model and noti_model or template_id.model_id.model,
            'action_type': action_type,
            'template_id': template_id.id,
            'user_ids': partner_ids,
            'title': message_title,
            'body': message_body,
            'create_uid': self.env.user.id,
            'status': True,
            'read_status': False,
            'date': to_day.strftime('%Y-%m-%d %H:%M:%S')
        }
        noti_mongo = collection.insert_one(data)
        data.update({'_id': str(noti_mongo.inserted_id)})
        try:
            result = push_service.notify_multiple_devices(registration_ids=list_device_token,
                                                          message_title=message_title,
                                                          message_body=message_body, data_message=data)
        except:
            myquery = {
                "_id": noti_mongo.inserted_id,
            }
            newvalues = {"$set": {"status": False}}
            list_noti_mongo = collection.update_many(myquery, newvalues)

    def action_push_rating_mail_noti(self, action_type, res_id, noti_res_id=False, noti_model=False):
        # self.with_delay(channel='root.action_push_noti').action_push_rating_mail(action_type, res_id)
        self.with_delay(channel='root.action_push_noti').action_push_rating_noti(action_type, res_id, noti_res_id=noti_res_id, noti_model=noti_model)
