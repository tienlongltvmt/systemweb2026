# Created by trananhdung on 03/11/2022
# -*- coding: utf-8 -*-

from odoo import models
from odoo.exceptions import ValidationError
from datetime import datetime, timedelta
from pyfcm import FCMNotification
from pyfcm.errors import AuthenticationError, InvalidDataError, InternalPackageError, FCMServerError
from pymongo import MongoClient
from pymongo.errors import ConfigurationError, ConnectionFailure
from google.oauth2 import service_account
from google.auth.transport.requests import Request
from bson import ObjectId
import logging
import traceback
import requests
import json

from odoo.release import description

_logger = logging.getLogger('[NOTIFICATION SERVICE]')


class SystemZDeviceToken(models.AbstractModel):
    _name = 'systemz.device_token'
    _description = 'SystemZ Device Token'

    def get_device_token_by_user(self, users):
        """

        @param users: res.users() or int or list of int
        @return:
        """
        pass


class NotificationService(models.AbstractModel):
    _name = 'systemz.notification.service'
    _description = 'SystemZ Notification Service'

    def _get_published_model_action(self):
        actions = super()._get_published_model_action()
        actions.extend([
            'get_count_unread_notifications',
            'get_list_notifications',
            'read_notification',
            'action_mark_notification_as_read'
        ])
        return actions

    def _get_mongo_config(self, cache={}):
        """

        @param cache: cache default is multable variable to caching previous result
        @return:
        """
        if cache:
            return cache.values()

        config_params = self.sudo().env['ir.config_parameter']
        mongo_user = config_params.get_param('mongo_user')
        mongo_password = config_params.get_param('mongo_password')
        mongo_url = config_params.get_param('mongo_url')
        mongo_db = config_params.get_param('mongo_db')
        mongo_collection = config_params.get_param('mongo_collection')
        cache.update(
            mongo_user=mongo_user,
            mongo_password=mongo_password,
            mongo_url=mongo_url,
            mongo_db=mongo_db,
            mongo_collection=mongo_collection
        )
        return cache.values()

    def _get_mongo_service(self):
        """

        @return:
        """

        mongo_user, mongo_password, mongo_url, mongo_db, mongo_collection = self._get_mongo_config()
        if not all([mongo_user, mongo_password, mongo_url, mongo_db, mongo_collection]):
            _logger.warning('Cannot store notification history since mongo config is not valid')
            return None, None

        connection = f'mongodb://{mongo_user}:{mongo_password}@{mongo_url}{mongo_db}'
        try:
            client = MongoClient(connection)
            client.server_info()
        except ConnectionFailure as e:
            _logger.error(f'Cannot reached to Mongo service')
            _logger.error(traceback.format_exc())
            _logger.error(e.args)
            return None, None
        except ConfigurationError as e:
            _logger.error(f'Mongo configuration')
            _logger.error(traceback.format_exc())
            _logger.error(e.args)
            return None, None

        collection = client[mongo_db][mongo_collection]
        _logger.info(f'Connected to Mongo DB {mongo_url}')
        return client, collection

    def _format_data(self, mongo_doc):
        """

        @param mongo_doc:
        @return:
        """
        item = mongo_doc.copy()
        item.update(_id=str(mongo_doc['_id']))
        return item

    def get_count_unread_notifications(self):
        """

        @return:
        """
        mongo_client, mongo_collection = self._get_mongo_service()
        if mongo_collection is None:
            raise ConnectionFailure("Cannot connect to MongoDB")
        query = {'user_id': self.env.user.id, 'type': 'noti', 'read_status': False}
        count = mongo_collection.count_documents(query)
        mongo_client.close()
        return count

    def get_list_notifications(self, filter_conditions=None, limit=20, page=1):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}
        mongo_client, mongo_collection = self._get_mongo_service()
        if mongo_client is None or mongo_collection is None:
            raise ConnectionFailure("Cannot connect to MongoDB")

        query = {"user_id": self.env.user.id, "type": "noti"}

        # Prevent NoSQL injection
        # Check param's type before query
        if 'application' in filter_conditions and filter_conditions['application'] is not None:
            if not isinstance(filter_conditions['application'], list):
                raise ValueError('Param `application` must be list of string!')
            for s in filter_conditions['application']:
                if not isinstance(s, str):
                    raise ValueError('Param `application` must be list of string!')
            query.update({"app_code": {"$in": filter_conditions['application']}})

        if 'unread' in filter_conditions and filter_conditions['unread'] is not None:
            if not isinstance(filter_conditions['unread'], bool):
                raise ValidationError('Param `unread` must be boolean!')
            query.update(read_status=not filter_conditions['unread'])

        count = mongo_collection.count_documents(query)
        cursor = mongo_collection.find(query).sort("_id", -1).skip((page - 1) * limit).limit(limit)

        data = []
        for doc in cursor:
            data.append(self._format_data(doc))

        mongo_client.close()
        return {
            "records": data,
            "total_records": count
        }

    def read_notification(self, notification_id):
        """

        @param notification_id:
        @return:
        """
        mongo_client, mongo_collection = self._get_mongo_service()
        if mongo_client is None or mongo_collection is None:
            raise ConnectionFailure("Cannot connect to MongoDB")
        query = {
            "_id": ObjectId(notification_id),
            "user_id": self.env.user.id
        }
        values = {"$set": {"read_status": True}}
        result = mongo_collection.update_many(query, values)
        return {
            'read': result.modified_count,
            'count_unread': self.get_count_unread_notifications()
        }

    def action_mark_notification_as_read(self, mongo_ids=[], all=False):
        """

        @param notification_id:
        @return:
        """
        mongo_client, mongo_collection = self._get_mongo_service()
        if mongo_client is None or mongo_collection is None:
            raise ConnectionFailure("Cannot connect to MongoDB")
        query = {"user_id": self.env.user.id, "type": "noti"}
        if not all:
            filter_noti = []
            for rec in mongo_ids:
                filter_noti.append(ObjectId(rec))
            query.update({"_id": {"$in": filter_noti}})
        values = {"$set": {"read_status": True}}
        result = mongo_collection.update_many(query, values)
        return {
            'read': result.modified_count,
            'count_unread': self.get_count_unread_notifications()
        }

    def _push_firebase_notification(self, message_title=None, message_body=None, user_ids=None, message_data=None):
        """

        @param message_title:
        @param message_body:
        @param user_ids:
        @param message_data:
        @return:
        """
        if not message_title:
            message_title = message_data.get('message_title')
        if not message_body:
            message_body = message_data.get('message_body')
        if not user_ids:
            user_ids = message_data.get('user_ids')

        list_device_token = self.env['systemz.device_token'].sudo().get_device_token_by_user(user_ids)

        if not list_device_token:
            return

        server_infor_str = self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.firebase_server_info')
        access_token = self.env['bas.push.noti'].get_access_token(server_infor_str)
        headers = {
            "Authorization": "Bearer {}".format(access_token),
            "Content-Type": "application/json; UTF-8",
        }
        project_id = self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.firebase_project_id')
        url = "https://fcm.googleapis.com/v1/projects/{}/messages:send".format(project_id)
        for token in list_device_token:
            result = requests.post(url, headers=headers, json={
                "message": {
                    "token": token,
                    "notification": {
                        "title": message_title,
                        "body": message_body
                    },
                    "data": message_data
                }
            })
            print(result)

    def _check_allow_push_notification(self, user_id, appcode):
        """

        @param user_id:
        @param appcode:
        @return:
        """
        config_model = self.env['systemz.user.settings']
        setting = self.env['systemz.settings'].search([('type', '=', 'notification'),
                                                     ('application_id.code', '=', appcode)],
                                                    limit=1)

        user_setting = config_model.search([('user_id', '=', user_id),
                                            ('setting_id', '=', setting.id)], limit=1)
        if user_setting.id:
            if user_setting.value == 'False':
                return False
        elif setting.default_value == 'False':
            return False

        return True

    def push_notify(self, message_title=None, message_body=None, user_ids=None, employee_ids=None, message_data=None):
        """

        @param message_title:
        @param message_body:
        @param user_ids:
        @param employee_ids:
        @param message_data:
        @return:
        """
        self.with_delay(
            channel='root.notification_service',
            description='systemz.notification.service.push_notify_queue',
        ).push_notify_queue(
            message_title, message_body, user_ids, employee_ids, message_data
        )
        return {
            'notify_status': True,
            'saving_status': True
        }

    def push_notify_queue(self, message_title=None, message_body=None,
                          user_ids=None, employee_ids=None, message_data=None):
        """

        @param message_title:
        @param message_body:
        @param user_ids:
        @param employee_ids:
        @param message_data:
                format: {
                    "actor": int,
                    "receivers": [int, ...],
                    "subject": string,
                    "content": string,
                    "actionType": string,
                    "detailLink": {
                        "toAppCode": string,
                        "pageID": string,
                        "parameters": {<free style>}
                    }
                }
        @return:
        """

        now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        if message_title is None:
            message_title = message_data.get('message_title') or message_data.get('subject', 'N/A')
        if message_body is None:
            message_body = message_data.get('message_body') or message_data.get('content', 'N/A')
        if user_ids is None:
            user_ids = message_data.get('user_ids') or message_data.get('receivers')
        if user_ids is None:
            employee_ids = employee_ids or message_data.get('employee_ids', [])
            user_ids = self.env['hr.employee'].search(['|', ('id', 'in', employee_ids),
                                                       ('barcode', 'in', employee_ids)]).mapped('user_id').ids
        app_code = message_data.get('from_app_code') or message_data.get('app_code')
        base_data = {
            'type': 'noti',
            'app_code': app_code,
            'res_id': False,
            'model': False,
            'action_type': 'custom',
            'template_id': False,
            'user_ids': user_ids,
            'title': message_title,
            'body': message_body,
            'create_uid': self.env.user.id or message_data.get('actor'),
            'status': True,
            'read_status': False,
            'date': now
        }
        base_data.update(**message_data)
        if 'app_code' not in base_data:
            app_code = base_data.get('detailLink', {}).get('toAppCode')
            base_data.update(app_code=app_code)

        notify_status = True
        saving_status = True
        notallowed_employee_ids = []

        mongo_client, mongo_collection = self._get_mongo_service()

        for uid in user_ids:
            if not isinstance(uid, int):
                uid = int(uid)

            data = {
                'type': 'noti',
                'app_code': app_code,
                'res_id': None,
                'model': None,
                'detailLink': json.dumps({'toAppCode': app_code}),
                'action_type': 'custom',
                'template_id': None,
                'user_ids': json.dumps([uid]),
                'user_id': str(uid),
                'message_title': message_title,
                'message_body': message_body,
                'create_uid': str(self.env.user.id),
                'status': 'true',
                'read_status': 'false',
                'date': now
            }
            mongo_data = dict(base_data, user_ids=[uid], user_id=uid)

            mongo_record = None
            if mongo_collection is not None:
                mongo_record = mongo_collection.insert_one(mongo_data)
                data.update({'_id': str(mongo_record.inserted_id)})
            else:
                saving_status = False

            try:
                # detail_link = data.get('detailLink', {}).get('toAppCode') or data.get('app_code')
                to_app_code = data.get('app_code')
                if to_app_code and 'user_ids' in data:
                    if self._check_allow_push_notification(uid, to_app_code):
                        self._push_firebase_notification(message_data=data, user_ids=[uid])
                        _logger.info('Notification message was pushed to Firebase successful!')
                    else:
                        notallowed_employee_ids.append(uid)
            except (AuthenticationError, FCMServerError,
                    InvalidDataError, InternalPackageError) as e:
                notify_status = False
                _logger.error('Fail on pushing message to Firebase')
                _logger.error(traceback.format_exc())
                _logger.error(e.args)

                if mongo_collection is not None and mongo_record is not None:
                    myquery = {
                        "_id": mongo_record.inserted_id,
                    }
                    new_values = {"$set": {"status": False}}
                    mongo_collection.update_many(myquery, new_values)
        if mongo_client is not None:

            mongo_client.close()

        return {
            'notify_status': notify_status,
            'saving_status': saving_status,
            'not_allowed_employee_ids': notallowed_employee_ids
        }
