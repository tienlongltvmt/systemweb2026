# Created by trananhdung on 03/11/2022
# -*- coding: utf-8 -*-

import traceback
from odoo import _
from odoo.http import Controller, route, request, Response, JsonRequest
import werkzeug.exceptions
import os
import json


_base_json_response = JsonRequest._json_response
_handle_exception_base = JsonRequest._handle_exception


class CustomJsonRequest(JsonRequest):
    _request_type = "custom-json"
    
    def _json_response(self, result=None, error=None):
        if isinstance(result, Response):
            return result
        return _base_json_response(self, result, error)

    def _handle_exception(self, exception):
        """Called within an except block to allow converting exceptions
           to arbitrary responses. Anything returned (except None) will
           be used as response."""
        if isinstance(exception, werkzeug.exceptions.NotFound):
            response_data = {
                "jsonrpc": "2.0",
                "id": None,
                "error": {
                    "code": 404,
                    "message": "API Not Found",
                    "data": {
                        "message": "The requested API endpoint does not exist.",
                    }
                },
                "http_status": 404,
            }
            return Response(json.dumps(response_data), status=404, content_type="application/json")

        return _handle_exception_base(self, exception)

JsonRequest._json_response = CustomJsonRequest._json_response
JsonRequest._handle_exception = CustomJsonRequest._handle_exception


class NotificationController(Controller):

    @route(route='/api/v2/action_push_notification', auth='none',
           type='json', save_session=False, methods=["POST"])
    def dispatch_action_notify(self):
        request_key = request.httprequest.headers.get('Access-Token')
        secret_key = os.environ.get('ACCESS_KEY')
        if not secret_key:
            secret_key = request.env['ir.config_parameter'].sudo().get_param('notification_service.access_key')

        error_message = None
        if not secret_key:
            error_message = _('Push notification fail since server cannot verify client\'s access token!')
        if request_key != secret_key:
            error_message = _('Push notification fail since client don\'t have permission!')
        if error_message:
            return Response(json.dumps({
                'STATUS': 'ERROR',
                'MESSAGE': error_message,
            }), headers=[('Content-Type', 'application/json')], status=401)

        json_request = request.jsonrequest
        try:
            data = request.env['systemz.notification.service'].push_notify(message_data=json_request)
            if data['notify_status'] and data['saving_status']:
                return Response(json.dumps({
                    'STATUS': 'SUCCESS',
                    'MESSAGE': _('Push notify successful'),
                    'DATA': data
                }), headers=[('Content-Type', 'application/json')], status=200)
            elif data['notify_status']:

                return Response(json.dumps({
                    'STATUS': 'WARNING',
                    'MESSAGE': _('Message has been notify to client, but it\'s not save in history'),
                    'DATA': data
                }), headers=[('Content-Type', 'application/json')], status=200)
            elif data['saving_status']:

                return Response(json.dumps({
                    'STATUS': 'WARNING',
                    'MESSAGE': _('Message has been saved in history, but it\'s not push notify in client'),
                    'DATA': data
                }), headers=[('Content-Type', 'application/json')], status=200)
            else:
                return Response(json.dumps({
                    'STATUS': 'ERROR',
                    'MESSAGE': _('Service Unavailable'),
                    'DATA': data
                }), headers=[('Content-Type', 'application/json')], status=503)
        except Exception as e:

            return Response(json.dumps({
                'STATUS': 'SUCCESS',
                'MESSAGE': e.args,
                'DATA': traceback.format_exc()
            }), headers=[('Content-Type', 'application/json')], status=500)
