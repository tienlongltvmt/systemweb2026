# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class MailTemplateInherit(models.Model):
    _inherit = 'mail.template'

    bas_type = fields.Selection(selection_add=[('send_tracking_request_group', 'Gửi duyệt yêu cầu'),
                                               ('approved_one_step_tracking_request', 'Phê duyệt 1 bước trong yêu cầu'),
                                               ('approved_all_step_tracking_request', 'Phê duyệt toàn bộ yêu cầu'),
                                               ('refuse_tracking_request_group', 'Từ chối yêu cầu xem loại hồ sơ'),
                                               ('send_check_request_cms', 'Gửi hồ sơ'),
                                               ])
