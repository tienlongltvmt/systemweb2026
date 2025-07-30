# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError


class ActionChangeStatusRequest(models.Model):
    _name = 'action.change.status.request'
    _description = _('Action Change Status Request')
    _order = "create_date desc"

    executor_id = fields.Many2one('res.users', string='Người thao tác')
    action_type = fields.Selection([
        ('action_approved_request_request', 'Duyệt hồ sơ'),
        ('action_refuse_request_request', 'Không duyệt hồ sơ'),
        ('action_save_request_request', 'Lưu hồ sơ'),
        ('action_refuse_after_approved_request_request', 'Hủy hồ sơ sau duyệt'),
    ])
    reason = fields.Html(string='Ý kiến')
    action_request_id = fields.Many2one(comodel_name='request.request', string='Mã công việc')
    # attachment_ids = fields.Many2many('ir.attachment', string="Tệp tin")
