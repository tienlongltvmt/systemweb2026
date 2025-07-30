# Created by trananhdung on 15/12/2022
# -*- coding: utf-8 -*-
from odoo import fields, models, api, _
import logging
import datetime
from odoo import models
from odoo.tools import DEFAULT_SERVER_DATETIME_FORMAT
from odoo.exceptions import AccessError
import base64
from ..aes import AESCipher
from ..grpc_client import GRCPClient

_logger = logging.getLogger(__name__)


class IrAttachment(models.Model):
    _inherit = 'ir.attachment'

    request_action = fields.Selection(
        selection_add=[
            ('action_approved_request_request', 'Approved Request'),
            ('action_refuse_request_request', 'Refuse Request'),
            ('action_save_request_request', 'Save Request'),
            ('action_refuse_after_approved_request_request', 'Refuse After Approved Request')])

    def _get_published_model_action(self):
        """

        @return:
        """
        actions = super()._get_published_model_action()
        actions.extend([
            'get_safe_preview_document'
        ])
        return actions

    def _get_model_action_permissions(self):
        published_action_permissions = super(IrAttachment, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_safe_preview_document': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions


    def get_sharepoint_preview_url(self):
        self.ensure_one()
        if self.request_id.id:
            self.request_id.check_detail_request_security()
        return super().get_sharepoint_preview_url()

    def get_safe_preview_document(self):
        """

        @return:
        """
        self.ensure_one()

        # Make sure user only can preview documents that belong to user's readable requests
        request = self.request_id
        if not request.id and self.res_model == 'mail.message':
            comment = self.env['mail.message'].browse(self.res_id)
            if comment.model == 'request.request':
                request = self.env['request.request'].browse(comment.res_id)

        try:
            request.check_detail_request_security()
        except ValueError as e:
            _logger.error(f'Attachment with ID {self.id} not belong to any request')
            raise AccessError('Bạn không có quyền xem tài liệu này')
        except AccessError as e:
            _logger.error(f'User {self.env.user.login} cannot view attachment with ID {self.id} in request {request.name}')
            raise AccessError('Bạn không có quyền xem tài liệu này')

        watermark = f'User {self.env.user.login} <{self.env.user.name}> ' \
                    f'Time: {datetime.datetime.now().strftime(DEFAULT_SERVER_DATETIME_FORMAT)} (UTC) '
        _logger.info(watermark)
        grpc_server = self.env['ir.config_parameter'].sudo().get_param('grpc_document_service.server', "localhost:5211")
        grpc_client = GRCPClient(grpc_server)
        data, error = grpc_client.set_watermark(self.name.replace(' ', '_'), self.raw, watermark, str(self.id))
        if error:
            raise ConnectionError('Document service is unavailable')

        # safe_key = self.env['ir.config_parameter'].sudo().get_param('aes_cipher.secret_key', None)
        # cipher = AESCipher(safe_key)
        # return cipher.encrypt(data).decode('utf-8')
        return base64.b64encode(data)
