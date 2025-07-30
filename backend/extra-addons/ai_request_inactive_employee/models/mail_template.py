from odoo import models, fields, _


class MailTemplate(models.Model):
    _inherit = "mail.template"

    bas_type = fields.Selection(
        selection_add=[('inactive_employee_assigned', 'Công việc giao cho nhân viên không còn làm việc'),
                       ('manager_request', 'Công việc chưa hoàn thành của nhân sự nghỉ việc')])
