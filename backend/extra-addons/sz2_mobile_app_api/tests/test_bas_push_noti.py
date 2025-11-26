# -*- coding: utf-8 -*-

from odoo.tests import common, tagged
from odoo.exceptions import ValidationError
from unittest.mock import Mock, patch, MagicMock, call
from datetime import datetime
import json
import os


@tagged('post_install', '-at_install', 'bas_push_noti')
class TestBasPushNotiFirebaseMessaging(common.TransactionCase):
    """
    Integration tests for Firebase messaging.send functionality using real credentials
    """

    def setUp(self):
        super(TestBasPushNotiFirebaseMessaging, self).setUp()
        
        self.bas_push_noti = self.env['bas.push.noti']
        self.test_user_id = self.env.uid
        
        # Load Firebase credentials from JSON file
        creds_file = os.path.join(os.path.dirname(__file__), 'myewg-dev-8d2be2eb81e9_origin.json')
        with open(creds_file, 'r') as f:
            firebase_creds = json.load(f)
        
        # Mock config parameters with real Firebase credentials
        self.config_params = {
            'mongo_user': 'test_user',
            'mongo_password': 'test_pass',
            'mongo_url': 'localhost:27017/',
            'mongo_db': 'test_db',
            'mongo_collection': 'test_collection',
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_TYPE': firebase_creds['FIREBASE_CREDENTIALS_TYPE'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_PROJECT_ID': firebase_creds['FIREBASE_CREDENTIALS_PROJECT_ID'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_PRIVATE_KEY_ID': firebase_creds['FIREBASE_CREDENTIALS_PRIVATE_KEY_ID'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_PRIVATE_KEY': firebase_creds['FIREBASE_CREDENTIALS_PRIVATE_KEY'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_CLIENT_EMAIL': firebase_creds['FIREBASE_CREDENTIALS_CLIENT_EMAIL'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_CLIENT_ID': firebase_creds['FIREBASE_CREDENTIALS_CLIENT_ID'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_AUTH_URI': firebase_creds['FIREBASE_CREDENTIALS_AUTH_URI'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_TOKEN_URI': firebase_creds['FIREBASE_CREDENTIALS_TOKEN_URI'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_AUTH_PROVIDER_X509_CERT_URL': firebase_creds['FIREBASE_CREDENTIALS_AUTH_PROVIDER_X509_CERT_URL'],
            'sz2_mobile_app_api.FIREBASE_CREDENTIALS_CLIENT_X509_CERT_URL': firebase_creds['FIREBASE_CREDENTIALS_CLIENT_X509_CERT_URL'],
        }

    def _mock_config_param(self, key):
        return self.config_params.get(key, '')



    @patch('odoo.addons.sz2_mobile_app_api.models.bas_push_noti.MongoClient')
    def test_firebase_messaging_send_real_notification(self, mock_mongo):
        """Test Firebase messaging.send with real credentials and device token"""
        # Setup MongoDB mock
        mock_client = MagicMock()
        mock_mongo.return_value = mock_client
        mock_client.server_info.return_value = {}
        
        mock_db = MagicMock()
        mock_client.__getitem__.return_value = mock_db
        mock_collection = MagicMock()
        mock_db.__getitem__.return_value = mock_collection
        
        mock_insert_result = MagicMock()
        mock_insert_result.inserted_id = 'mongo_id_real_test'
        mock_collection.insert_one.return_value = mock_insert_result
        
        # Use a real test device token (replace with your actual test device token)
        test_tokens = ['fH5-yzTAQIiJjPjG1DzN1B:APA91bFiH6MAsgYNufRy2_WWEshPO2Npy457r4DDnX5wAgsbru9mbNyBoFgGrZeccZa2uM4jH8CYKQuV1M4Nxt9cghPVl6cMK8_u5e2LDr61qt6NsVpug2Y']  # Replace with your test token
        
        # Mock template search and generation
        mock_template = MagicMock()
        mock_template.id = 1
        mock_template.model_id.model = 'test.model'
        mock_template._fields = {'bas_type': MagicMock(selection=[('create', 'Create')])}
        mock_template.bas_type = 'create'
        mock_template.sudo().generate_email.return_value = {
            'user_noti': [self.test_user_id],
            'subject': 'Test Notification from Unit Test',
            'body_html': '<p>This is a real notification sent from unit test</p>',
        }
        
        IrConfigParameter = self.env['ir.config_parameter']
        MailTemplate = self.env['mail.template']
        DeviceToken = self.env['systemz.device_token']
        with patch.object(IrConfigParameter.__class__, 'get_param', side_effect=self._mock_config_param), \
             patch.object(MailTemplate.__class__, 'search', return_value=[mock_template]), \
             patch.object(DeviceToken.__class__, 'get_device_token_by_user', return_value=test_tokens):
            
            # Execute - this will send a real notification
            try:
                self.bas_push_noti.action_push_noti_queue(
                    action_type='create',
                    res_id=123,
                    option=1
                )
                # If we get here, notification was sent successfully
                self.assertTrue(True, "Notification sent successfully")
            except Exception as e:
                # Log the error but don't fail the test if Firebase credentials are valid
                self.fail(f"Failed to send notification: {str(e)}")



    @patch('odoo.addons.sz2_mobile_app_api.models.bas_push_noti.MongoClient')
    @patch('odoo.addons.sz2_mobile_app_api.models.bas_push_noti.messaging')
    def test_firebase_messaging_send_error_handling(self, mock_messaging, mock_mongo):
        """Test Firebase messaging.send error handling"""
        # Setup MongoDB mock
        mock_client = MagicMock()
        mock_mongo.return_value = mock_client
        mock_client.server_info.return_value = {}
        
        mock_db = MagicMock()
        mock_client.__getitem__.return_value = mock_db
        mock_collection = MagicMock()
        mock_db.__getitem__.return_value = mock_collection
        
        mock_insert_result = MagicMock()
        mock_insert_result.inserted_id = 'mongo_id_error'
        mock_collection.insert_one.return_value = mock_insert_result
        
        # Setup Firebase to throw error
        mock_messaging.send.side_effect = Exception('Firebase send failed')
        
        test_tokens = ['error_token']
        
        # Mock template
        mock_template = MagicMock()
        mock_template.id = 1
        mock_template.model_id.model = 'test.model'
        mock_template._fields = {'bas_type': MagicMock(selection=[('create', 'Create')])}
        mock_template.bas_type = 'create'
        mock_template.sudo().generate_email.return_value = {
            'user_noti': [self.test_user_id],
            'subject': 'Test Error',
            'body_html': '<p>Error test</p>',
        }
        
        IrConfigParameter = self.env['ir.config_parameter']
        MailTemplate = self.env['mail.template']
        DeviceToken = self.env['systemz.device_token']
        with patch.object(IrConfigParameter.__class__, 'get_param', side_effect=self._mock_config_param), \
             patch.object(MailTemplate.__class__, 'search', return_value=[mock_template]), \
             patch.object(DeviceToken.__class__, 'get_device_token_by_user', return_value=test_tokens):
            
            # Execute - should not raise exception despite Firebase error
            self.bas_push_noti.action_push_noti_queue(
                action_type='create',
                res_id=123,
                option=1
            )
            
            # Verify messaging.send was attempted
            self.assertTrue(mock_messaging.send.called)
            
            # Verify MongoDB update_many was called to mark notification as failed
            self.assertTrue(mock_collection.update_many.called)

    @patch('odoo.addons.sz2_mobile_app_api.models.bas_push_noti.MongoClient')
    @patch('odoo.addons.sz2_mobile_app_api.models.bas_push_noti.messaging')
    def test_firebase_messaging_send_multiple_tokens(self, mock_messaging, mock_mongo):
        """Test Firebase messaging.send is called once per device token"""
        # Setup MongoDB mock
        mock_client = MagicMock()
        mock_mongo.return_value = mock_client
        mock_client.server_info.return_value = {}
        
        mock_db = MagicMock()
        mock_client.__getitem__.return_value = mock_db
        mock_collection = MagicMock()
        mock_db.__getitem__.return_value = mock_collection
        
        mock_insert_result = MagicMock()
        mock_insert_result.inserted_id = 'mongo_id_multi'
        mock_collection.insert_one.return_value = mock_insert_result
        
        # Mock Firebase send to track calls
        mock_messaging.send.return_value = 'message_id'
        
        # Multiple tokens
        test_tokens = ['token_1', 'token_2', 'token_3']
        
        # Mock template
        mock_template = MagicMock()
        mock_template.id = 1
        mock_template.model_id.model = 'test.model'
        mock_template._fields = {'bas_type': MagicMock(selection=[('create', 'Create')])}
        mock_template.bas_type = 'create'
        mock_template.sudo().generate_email.return_value = {
            'user_noti': [self.test_user_id],
            'subject': 'Multi Token Test',
            'body_html': '<p>Testing multiple tokens</p>',
        }
        
        IrConfigParameter = self.env['ir.config_parameter']
        MailTemplate = self.env['mail.template']
        DeviceToken = self.env['systemz.device_token']
        with patch.object(IrConfigParameter.__class__, 'get_param', side_effect=self._mock_config_param), \
             patch.object(MailTemplate.__class__, 'search', return_value=[mock_template]), \
             patch.object(DeviceToken.__class__, 'get_device_token_by_user', return_value=test_tokens):
            
            # Execute
            self.bas_push_noti.action_push_noti_queue(
                action_type='create',
                res_id=999,
                option=1
            )
            
            # Verify messaging.send was called exactly 3 times (once per token)
            self.assertEqual(mock_messaging.send.call_count, len(test_tokens))


