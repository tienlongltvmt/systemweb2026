from odoo import models, fields, _


class MailTemplate(models.Model):
    _inherit = "mail.template"

    rule_id = fields.Many2one('reminder.job.rule')
    bas_type = fields.Selection(
        selection_add=[('reminder_person', 'Nhắc việc cá nhân'), ('reminder_group', 'Nhắc việc qua người quản lý')])
    is_unactive = fields.Boolean()
