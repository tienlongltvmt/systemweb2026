import logging
from datetime import date

from odoo import models, fields

_logger = logging.getLogger(__name__)


class GenericAssignPolicyRuleCronJob(models.Model):
    _name = 'generic.assign.policy.rule.cron.job'
    _description = 'Generic Assign Policy Rule Cron Job'

    def update_active_field(self):
        expired_date = fields.Date.context_today(self)
        need_update_active_records = self.env['generic.assign.policy.rule'].search([
            ('active_to', '<', expired_date),
            ('active', '=', True)
        ])
        _logger.debug("update_active_field ids %s", need_update_active_records.ids)
        need_update_active_records.write({'active': False})
