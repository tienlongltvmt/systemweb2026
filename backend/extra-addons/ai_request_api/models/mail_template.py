# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class MailTemplateInherit(models.Model):
    _inherit = 'mail.template'

    bas_type = fields.Selection(selection_add=[('approved_request_request', 'Duyệt hồ sơ'),
                                               ('refuse_request_request', 'Không duyệt hồ sơ'),
                                               ('save_request_request', 'Lưu hồ sơ'),
                                               ('refuse_after_approved_request_request', 'Hủy hồ sơ sau duyệt'),
                                               ])
