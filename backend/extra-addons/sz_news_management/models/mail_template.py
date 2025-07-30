from odoo import models, fields, _


class MailTemplate(models.Model):
    _inherit = "mail.template"

    bas_type = fields.Selection(
        selection_add=[('request_approval_post', 'Yêu cầu phê duyệt bài đăng'), ('approved_post', 'Đã phê duyệt'),
                       ('refuse_post', 'Đã phê duyệt')])
