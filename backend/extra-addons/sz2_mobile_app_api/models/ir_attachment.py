# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.
import base64

import logging

from odoo import fields, models, api, _
from odoo.tools import DEFAULT_SERVER_DATETIME_FORMAT
import magic
from ast import literal_eval
from odoo.tools.misc import get_lang

_logger = logging.getLogger(__name__)


REQUEST_ACTIONS = [
    ('original_cms', _('Hồ sơ gốc')),
    ('original_task', _('Giao việc')),
    ('original_service', _('Dịch vụ hỗ trợ')),
    ('action_done', _('Thực hiện công việc')),
    ('action_refuse', _('Từ chối/Trả lại công việc')),
    ('action_confirm_done', _('Xác nhận hoàn thành')),
    ('action_reject_done', _('Từ chối xác nhận hoàn thành')),
    ('action_cancel', _('Hủy hồ sơ')),
    ('discussion', _('Nội dung trao đổi')),
    ('additional_request', _('Công việc bổ sung')),
    ('action_wait_done', ('Chờ xác nhận hoàn thành'))
]


class Attachment(models.Model):
    _inherit = "ir.attachment"

    request_action = fields.Selection(selection=REQUEST_ACTIONS, string=_('Request Action'))
    request_id = fields.Many2one(comodel_name='request.request')
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Phòng ban upload'))

    def get_human_readable_size(self, decimal_places=2):
        """
        Convert file size in bytes to human-readable text
        :param decimal_places:
        :return:
        """
        size = self.file_size
        for unit in ['Bytes', 'KB', 'MB', 'GB', 'TB']:
            if size < 1024.0:
                break
            size /= 1024.0
        return f"{round(size, decimal_places)} {unit}"

    def _get_info(self):
        self.ensure_one()
        request_actions = dict(REQUEST_ACTIONS)
        return {
            'id': self.id,
            'type': self.mimetype,
            'name': self.name,
            'request_id': {
                'id': self.request_id.id,
                'name': self.request_id.name
            },
            'source': request_actions.get(self.request_action),
            'create_user': {
                'id': self.create_uid.id,
                'name': self.create_uid.name,
                'login': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url(),
            },
            'department': {
                'id': self.department_id.id,
                'name': self.department_id.name,
                'code': self.department_id.code,
            },
            'create_date': self.create_date.strftime(DEFAULT_SERVER_DATETIME_FORMAT),
            'size': self.get_human_readable_size()
        }

    def _get_short_info(self):
        self.ensure_one()
        lang = get_lang(self.env)
        return {
            'id': self.id,
            'name': self.name,
            'create_uid': {
                'id': self.create_uid.id or "",
                'name': self.create_uid.name or "",
                'login': self.create_uid.login or "",
                'email': self.create_uid.email or "",
            },
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            # 'url': attachment_url,
            'size': self.get_human_readable_size(),
        }

    def get_request_summary_info(self):
        original = []
        processing = []
        for r in self:
            info = r._get_info()
            if r.request_action in ('original_cms', 'original_task', 'original_service'):
                original.append(info)
            else:
                processing.append(info)
        return {
            'original': original,
            'processing': processing
        }

    @api.model
    def action_migrate_request_attachments(self):
        """
        Migrate old attachment data to new version
        @return:
        """
        requests = self.env['request.request'].search([])
        for request in requests:
            request_attachments = self.search([('res_model', '=', 'request.request'),
                                               ('res_id', '=', request.id),
                                               ('request_id', '=', False)])
            if not request.parent_id.id:
                if request.type == 'cms':
                    request_action = 'original_cms'
                elif request.type == 'service_desk':
                    request_action = 'original_service'
                else:
                    request_action = 'original_task'
            elif not request.wkf_request:
                request_action = 'additional_request'
            elif request.closed:
                request_action = 'action_done'
            elif request.flag_cancel and request.flag_reject:
                request_action = 'action_refuse'
            else:
                request_action = 'action_done'
            request_attachments.write({
                'request_action': request_action,
                'request_id': request.id
            })

        request_messages = self.env['mail.message'].search([('model', '=', 'request.request')])
        for message in request_messages:
            request_comment_attachments = self.search([('res_model', '=', 'mail.message'),
                                                       ('res_id', '=', message.id),
                                                       ('request_id', '=', False)])
            request_comment_attachments.write({'request_id': message.res_id,
                                               'request_action': 'discussion'})

    def _get_list_valid_file_types(self):
        s_valid_attachment_file_types = self.env['ir.config_parameter'].sudo().get_param('valid_attachment_file_types',
                                                                                         None)
        if not s_valid_attachment_file_types:
            raise Exception('Please config valid_attachment_file_types')
        s_valid_attachment_file_types = s_valid_attachment_file_types.replace('\n','')
        return literal_eval(s_valid_attachment_file_types)

    def _get_file_type(self, file_content):
        if isinstance(file_content, str):
            file_content = base64.b64decode(file_content.encode())
        raw_file_type = magic.from_buffer(file_content)
        file_type = raw_file_type.split(',')[0]
        return file_type

    def is_valid_file(self, file_content):
        file_type = self._get_file_type(file_content)
        valid_file_types = self._get_list_valid_file_types()
        return file_type in valid_file_types


class RequestAttachmentMigrationWizard(models.TransientModel):
    _inherit = 'wizard.db_migration'

    def button_migration_request_attachments(self):
        self.env['ir.attachment'].action_migrate_request_attachments()
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': 'System was migrated all request attachments successful',
                'title': 'Request Attachment Migration',
                'type': 'success',
                'next': {'type': 'ir.actions.act_window_close'}
            },
        }
