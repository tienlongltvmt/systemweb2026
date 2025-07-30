from odoo import models, fields, api, _


class MailMessage(models.Model):
    _inherit = "mail.message"

    type = fields.Selection(selection=[('hold', 'Hold'), ('hold_to_doing', 'Hold to doing'), ('continue_doing', 'Continue doing'), ('cancel', 'Cancel'), ('closed', 'Closed')])