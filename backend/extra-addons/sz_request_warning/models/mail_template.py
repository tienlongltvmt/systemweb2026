from odoo import models, fields, _


class MailTemplate(models.Model):
    _inherit = "mail.template"

    # TODO: override function _get_app_codes_by_type

    bas_type = fields.Selection(
        selection_add=[('warning_request_before_deadline', 'Cảnh báo công việc sắp đến hạn'),
                       ('warning_request_over_deadline', 'Thông báo công việc quá hạn')])
