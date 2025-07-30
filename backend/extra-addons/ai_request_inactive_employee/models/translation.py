from odoo import models, fields


class Translations(models.Model):
    _inherit = "ir.translation"

    def init(self):
        mail_template_domain = [('src', '=', 'To'),
                                ('lang', '=', 'vi_VN'),
                                ('type', '=', 'model'),
                                ('module', '=', 'mail')]

        mail_template = self.search(mail_template_domain)
        if mail_template:
            mail_template.value = 'Đến'
