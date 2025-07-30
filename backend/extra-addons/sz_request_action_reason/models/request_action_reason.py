import logging
from datetime import datetime
from odoo import models, fields, api, tools, _, exceptions, SUPERUSER_ID

_logger = logging.getLogger(__name__)


class RequestActionReason(models.Model):
    _name = "request.action.reason"
    _description = 'Request action reason'
    _order = 'action_date desc'

    request_id = fields.Many2one('request.request', string='Mã công việc')
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Đơn vị'))
    user_id = fields.Many2one('res.users', string='Người nhập')
    action_type = fields.Selection([
        ('action_done', 'Done'),
        ('action_reject', 'Reject'),
        ('action_wait_done', 'Waiting done'),
        ('action_approved_request_request', 'Approved Request'),
        ('action_refuse_request_request', 'Refuse Request'),
        ('action_save_request_request', 'Save Request'),
        ('action_refuse_after_approved_request_request', 'Refuse After Approved Request')
    ])
    action_date = fields.Datetime(string='thời gian thực hiện')
    reason = fields.Html(string='Ý kiến')
    attachment_ids = fields.Many2many('ir.attachment', 'reason_action_attachment', 'reason_id', 'attachment_id')
    is_done_reason = fields.Boolean(string='Is Done Reason', compute='_compute_is_done_reason')

    @api.depends('action_type')
    def _compute_is_done_reason(self):
        for rec in self:
            if rec.action_type in ['action_done', 'action_approved_request_request']:
                rec.is_done_reason = True
            else:
                rec.is_done_reason = False

    def _get_info(self):
        """

        @return:
        """
        self.ensure_one()
        return {
            "id": self.id,
            "reason": self.reason,
            "action_date": self.action_date,
            "action_type": self.action_type,
            "is_done_reason": self.is_done_reason,
            "user": {
                'id': self.user_id.id,
                'name': self.user_id.name,
                'email': self.user_id.login,
                'avatar': self.user_id.get_avatar_url() if self.user_id.id else ''
            },
            "department": {
                'id': self.department_id.id,
                'name': self.department_id.name,
                'code': self.department_id.code,
                'parent': {
                    'id': self.department_id.parent_id.id,
                    'name': self.department_id.parent_id.name,
                    'code': self.department_id.parent_id.code
                }
            },
            "attachments": [attachment._get_short_info() for attachment in self.attachment_ids]
        }

    def action_migrate_request_action_reason(self):
        requests = self.env['request.request'].search([
            ('status', 'in', ('closed', 'flag_reject', 'flag_cancel'))
        ])
        vals = []
        for request in requests:
            reason = request.get_reason_by_status()
            action_date = request._get_date_modified()
            attachments = request.done_approve_attachment_ids
            if reason and action_date and request.user_id.id:
                vals.append({
                    'request_id': request.id,
                    'user_id': request.user_id.id,
                    'department_id': request.assign_department.id,
                    'reason': reason,
                    'action_date': action_date,
                    'attachment_ids': [(6, 0, attachments.ids)],
                    'action_type': False
                })
        self.create(vals)
        return True
