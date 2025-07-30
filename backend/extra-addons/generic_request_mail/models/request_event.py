from odoo import models, fields


class RequestEvent(models.Model):
    _inherit = "request.event"

    message_id = fields.Many2one('mail.message', readonly=True)
    mail_activity_id = fields.Many2one('mail.activity', readonly=True)

    def get_context(self):
        self.ensure_one()
        context = super(RequestEvent, self).get_context()
        context.update({
            'message_id': self.message_id,
        })
        return context
