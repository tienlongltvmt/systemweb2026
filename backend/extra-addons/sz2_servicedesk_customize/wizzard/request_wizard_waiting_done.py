from odoo import models, fields, api, exceptions, _
import collections
from odoo.exceptions import ValidationError
import datetime


class RequestWizardWaitingDone(models.TransientModel):
    _name = 'request.wizard.waiting.done'
    _description = 'Mời người đánh giá'

    request_id = fields.Many2one('request.request', 'Request', required=True)
    hr_rate_id = fields.Many2one('res.users', 'Employee rate', required=True)

    def action_confirm(self):
        self.ensure_one()
        # msg_id = self.env['request.request'].browse(self.request_id.id).message_post(
        #     body=_("%s đã mời bạn đánh giá công việc: %s" % (self.env.user.name, self.request_id.name)),
        #     message_type='notification'
        # )
        # notif_create_values = [{
        #     'mail_message_id': msg_id.id,
        #     'res_partner_id': self.hr_rate_id.partner_id.id,
        #     'notification_type': 'inbox',
        #     'notification_status': 'sent',
        # }]
        # self.env['mail.notification'].sudo().create(notif_create_values)
        # state_waiting = self.env['request.stage'].search([('waiting_done', '=', True)], limit=1)
        # if not state_waiting:
        #     raise ValidationError(_('You have to configure 1 Stage Waiting confirm done'))
        self.request_id.write({'hr_rate_id': self.hr_rate_id.id})
        return {'type': 'ir.actions.act_window_close'}