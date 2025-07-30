from odoo import models, fields, api, exceptions, _
import collections
from odoo.exceptions import ValidationError


class RequestWizardRefuse(models.TransientModel):
    _name = 'request.wizard.refuse'
    _description = 'Request Wizard: Refuse'

    request_id = fields.Many2one('request.request', 'Request', required=True)
    reason = fields.Text(string='Reason for refusal', required=True)

    def action_confirm(self):
        """

        @return:
        """
        return self.request_id.action_refuse(self.reason)
