import logging
from datetime import datetime
from odoo import models, fields, api, tools, _, exceptions, SUPERUSER_ID
from odoo.exceptions import MissingError, ValidationError
from odoo.http import request
import json
import base64


_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    action_reason_ids = fields.One2many('request.action.reason', 'request_id')

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'add_action_reason',
            'get_request_action_reason'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'add_action_reason': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_action_reason': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    def _create_attachment_for_reason(self, request_action, **kwargs):
        attachment = []
        filedatas = request.httprequest.files.getlist('files')
        for att in filedatas:
            self.env['bas.token'].validate_file_extension(att.filename)
            attm = self.create_attachment_request(att.filename, base64.b64encode(att.stream.read()), request_action)
            attm.write({
                "public": True,
                "is_approval": True
            })
            attachment.extend(attm.ids)
        return attachment

    def add_action_reason(self, request_id, reason, files=None, **kwargs):
        if not request_id:
            raise MissingError('Chưa nhập mã công việc!')
        if not reason:
            raise MissingError('Chưa nhập nội dung ý kiến!')
        request_obj = self.search([('id', '=', request_id)])
        if not request_obj:
            raise MissingError(f"Mã công việc với ID {request_id} không tồn tại trong hệ thống!")
        request_action = ''
        if request_obj.closed:
            request_action = 'action_done'
            request_obj.done_reason = reason
        if request_obj.waiting_done:
            request_action = 'action_wait_done'
            request_obj.wait_done_reason = reason
        if request_obj.flag_reject:
            request_action = 'action_refuse'
            request_obj.reason_reject = reason
        if request_obj.root_request_id.flag_closed_change_status != 'closed':
            request_action = 'action_' + str(request_obj.root_request_id.flag_closed_change_status)
        if files is not None:
            attachment = request_obj._create_attachment_for_reason(request_action=request_action, **kwargs)
        else:
            attachment = []
        if request_action == 'action_refuse':
            request_action = 'action_reject'
        request_obj.check_detail_request_security()
        action_reason = self.env['request.action.reason'].create({
            'request_id': request_id,
            'reason': reason,
            'user_id': self.env.user.id,
            'department_id': self.env.user.current_department_id.id,
            'action_type': request_action,
            'action_date': fields.datetime.now(),
            'attachment_ids': attachment
        })
        if action_reason:
            self.env['bas.push.noti'].action_push_noti(action_type='add_action_reason',
                                                       res_id=request_obj.id,
                                                       )
            print("----------------------------------")
            print("###Da push noti - email")
            return True
        return False

    def _get_reason_info(self, reason=None):
        """

        @return:
        """
        self.ensure_one()
        if reason is not None:
            return reason._get_info()

        return {
                "id": None,
                "reason": self.get_reason_by_status(),
                "action_date": self._get_date_modified(),
                "action_type": None,
                "user": {
                    'id': self.user_id.id,
                    'name': self.user_id.name,
                    'email': self.user_id.login,
                    'avatar': self.user_id.get_avatar_url() if self.user_id.id else ''
                },
                "department": {
                    'id': self.assign_department.id,
                    'name': self.assign_department.name,
                    'code': self.assign_department.code,
                    'parent': {
                        'id': self.assign_department.parent_id.id,
                        'name': self.assign_department.parent_id.name,
                        'code': self.assign_department.parent_id.code
                    }
                },
                "attachments": self._get_subrequest_attachments_info()
            }

    def get_request_action_reason(self, keyword, limit=None, page=None, sort=None):
        domain = []
        self.ensure_one()
        domain.append(('request_id', '=', self.id))
        if keyword:
            domain.extend(['|', '|',
                           ('reason', 'ilike', keyword.strip()),
                           ('user_id.login', 'ilike', keyword.strip()),
                           ('user_id.name', 'ilike', keyword.strip())])
        offset = limit * (page - 1) if (limit and page) else None
        action_reasons = self.env['request.action.reason'].search(domain, limit=limit, order=sort, offset=offset)
        total_record = self.env['request.action.reason'].search(domain, count=True)
        action_reason_list = []
        if action_reasons.ids:
            for ar in action_reasons:
                action_reason_list.append(self._get_reason_info(ar))
        elif self.closed or self.flag_reject or self.flag_cancel:
            action_reason_list.append(self._get_reason_info())
            total_record = 1
        return {
            'records': action_reason_list,
            'total_record': total_record
        }

    def _prepare_request_action_reason_vals(self, reason, action_type, attachment_ids=None):
        if attachment_ids is None:
            attachment_ids = []
        list_attachment_ids = self.done_approve_attachment_ids.ids
        if attachment_ids:
            list_attachment_ids = attachment_ids
        data = {
                'reason': reason,
                'user_id': self.env.user.id,
                'request_id': self.id,
                'action_type': action_type,
                'action_date': fields.datetime.now(),
                'attachment_ids': [(6, 0, list_attachment_ids)]
            }
        return data

    def _action_reject(self, reason):
        reject = super(RequestRequest, self)._action_reject(reason)
        if reason:
            self.env['request.action.reason'].create(
                self._prepare_request_action_reason_vals(reason, 'action_reject', []))
        return reject

    def action_waiting_done(self, wait_done_reason, attachment_ids=None, **kwargs):
        if attachment_ids is None:
            attachment_ids = []
        wait_done = super(RequestRequest, self).action_waiting_done(wait_done_reason, attachment_ids=attachment_ids, **kwargs)
        if wait_done_reason:
            self.env['request.action.reason'].create(
                self._prepare_request_action_reason_vals(wait_done_reason, 'action_wait_done', attachment_ids))
        return wait_done

    def _action_close(self, reason):
        done = super(RequestRequest, self)._action_close(reason)
        check_change_status_request = self.env.context.get('action_change_status_request', False)
        if check_change_status_request:
            return done
        waiting_done = self.stage_id.waiting_done
        if reason and not waiting_done:
            self.env['request.action.reason'].create(
                self._prepare_request_action_reason_vals(reason, 'action_done', []))
        return done

    def add_file_write_reason_private_request(self, request_obj, files, request_action, public_reason):
        res = super(RequestRequest, self).add_file_write_reason_private_request(
            request_obj, files, request_action, public_reason
        )
        self.env['request.action.reason'].create(
            request_obj._prepare_request_action_reason_vals(public_reason, 'action_done', []))
        return res

    def get_child_request_detail_for_sublist(self, get_children=False, limit_recs=False, get_additional_request=True, get_attachment_list=True, verify_protected_reason=True):
        child_request_detail_for_sublist = super(RequestRequest, self).get_child_request_detail_for_sublist(
            get_children, limit_recs, get_additional_request, get_attachment_list, verify_protected_reason)

        action_reason = self.env['request.action.reason'].search([
            ('request_id', '=', self.id),
            ('user_id', '=', self.user_id.id)
        ], order='action_date desc', limit=1)

        is_action_reason = False
        if self.user_id.id == self.env.user.id:
            if self.closed or self.flag_reject or self.waiting_done:
                is_action_reason = True

        if child_request_detail_for_sublist and action_reason:
            child_request_detail_for_sublist.update({
                'action_date': action_reason.action_date if action_reason else None,
                'is_action_reason': is_action_reason
            })
        return child_request_detail_for_sublist

    def get_data_additional_request(self):
        data_additional_request = super(RequestRequest, self).get_data_additional_request()
        if not data_additional_request:
            data_additional_request = {}
        if data_additional_request:
            for additional in data_additional_request:
                request_additional = self.search([('id', '=', additional['id'])])
                action_reason = self.env['request.action.reason'].search([('request_id', '=', request_additional.id)], order='action_date desc', limit=1)
                is_action_reason = False
                if request_additional.user_id.id == self.env.user.id:
                    if request_additional.closed or request_additional.flag_reject or request_additional.waiting_done:
                        is_action_reason = True
                additional.update({
                    'action_date': action_reason.action_date,
                    'is_action_reason': is_action_reason
                })
        return data_additional_request

    def get_receiver_for_add_action_reason_request_mail(self):
        users = self.env['res.users']
        current_user = self.env.user
        child_ids = self.env['request.request'].search([('root_request_id', '=', self.root_request_id.id)])
        for child in child_ids:
            users |= child.user_id
        users |= (self.s_user_id | self.created_by_id | self.create_uid) - current_user
        emails = ''
        if users:
            emails = ','.join([user.partner_id.email_formatted or '' for user in users])
        return emails

    def get_receiver_for_add_action_reason_request_notify(self):
        users = self.env['res.users']
        current_user = self.env.user
        child_ids = self.env['request.request'].search([('root_request_id', '=', self.root_request_id.id)])
        for child in child_ids:
            users |= child.user_id
        users |= (self.s_user_id | self.created_by_id | self.create_uid) - current_user
        return ','.join([str(uid) for uid in users.ids])
