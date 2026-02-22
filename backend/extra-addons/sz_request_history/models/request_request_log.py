# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestRequestLog(models.Model):
    _name = 'request.request.log'
    _description = _('Request Request Log')
    _order = 'timelog desc'

    name = fields.Char(string='Nội dung Log')
    request_id = fields.Many2one(comodel_name='request.request', string='Bản yêu cầu', required=True)
    action_type = fields.Selection([
        ('action_create', 'Action Create'),
        ('action_create_subrequest', 'Action Create Sub-request'),
        ('action_start', 'Action Start'),
        ('action_refuse', 'Action Refuse'),
        ('action_reject', 'Action Reject'),
        ('action_done', 'Action Done'),
        ('action_wait_done', 'Action Wait Done'),
        ('action_confirm_done', 'Action Confirm Done'),
        ('action_refuse_done', 'Action Refuse Done'),
        ('action_cancel', 'Action Cancel'),
        ('action_offer_change_sla', 'Action Offer Change Sla'),
        ('action_confirm_change_sla', 'Action Confirm Offer Change Sla'),
        ('action_reject_change_sla', 'Action Reject Offer Change Sla'),
        ('action_change_sla', 'Action Change Sla'),
        ('action_update', 'Action Update'),
        ('action_bypass_rejection', 'Action Bypass Rejection'),
        ('action_reassign', 'Action Reassign'),
        ('action_add_reason', 'Action Add Reason'),
        ('action_approved_request_request', 'Approved Root Request'),
        ('action_refuse_request_request', 'Refuse Root Request'),
        ('action_save_request_request', 'Save Root Request'),
        ('action_refuse_after_approved_request_request', 'Refuse After Approved Root Request'),
        ('action_upload_file_attachment', 'Action Upload Attachment'),
        ('action_update_request_progress', 'Action Update Request Progress'),
    ], string='Type of Action')
    timelog = fields.Datetime(string=_('Time'))
    user_id = fields.Many2one(comodel_name='res.users', string=_('Actor'), default=lambda self: self.env.user)
    user = fields.Char(string=_('Actor'), compute='_compute_user_name', store=True, readonly=True)
    attachment_ids = fields.Many2many('ir.attachment', string='Attachments')
    old_progress = fields.Float(string='Tiến độ cũ (%)', default=0)
    new_progress = fields.Float(string='Tiến độ mới (%)', default=0)

    @api.depends('user_id', 'user_id.partner_id.name')
    def _compute_user_name(self):
        for r in self:
            r.user = r.user_id.partner_id.name

    def get_info(self):
        # Xác định old_progress và new_progress trước khi return
        if (self.old_progress != 0 or self.new_progress != 0) and self.old_progress != self.new_progress:
            old_prog = self.old_progress
            new_prog = self.new_progress
        else:
            old_prog = None
            new_prog = None
        
        return {
            'user': {
                'id': self.create_uid.id,
                'name': self.create_uid.name,
                'login': self.create_uid.login,
                'email': self.create_uid.email,
                'avatar': self.create_uid.get_avatar_url()
            },
            'request': {
                'id': self.request_id.id,
                'name': self.request_id.name
            },
            'note': self.name,
            'create_date': self.env['res.lang'].get_format_datetime_for_api(self.timelog, type='datetime_format'),
            'action': self.action_type,
            'files': [{
                'id': item.id,
                'name': item.name,
                'mimetype': item.mimetype,
                'file_size': item.file_size,
            } for item in self.attachment_ids],
            'old_progress': old_prog,
            'new_progress': new_prog,
        }
