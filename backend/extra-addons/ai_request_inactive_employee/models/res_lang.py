from odoo import models, fields


class ResLang(models.Model):
    _inherit = "res.lang"

    datetime_for_mail_template = fields.Char()