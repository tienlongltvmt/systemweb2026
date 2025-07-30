from odoo import models, api, fields, _
from odoo.osv import expression
from odoo.exceptions import ValidationError


class QueueJob(models.Model):
    _inherit = 'queue.job'

    def related_action_sync_config(self):
        self.ensure_one()
        model = self.model_name
        sync_log = self.records
        action = {
            'name': sync_log.id,
            'type': 'ir.actions.act_window',
            'res_model': model,
            'view_type': 'form',
            'view_mode': 'form',
            'target': 'new',
            'res_id': sync_log.id,
        }
        return action

    def write(self, vals):
        res = super().write(vals)
        self.update_sap_daily_log(vals)
        return res

    def update_sap_daily_log(self, vals):
        if vals.get('state', False) != 'failed':
            return

        for rec in self:
            for res_rec in rec.records:
                if res_rec._name != 'sap.update.queue':
                    continue

                if res_rec.log_id.state != 'failure':
                    res_rec.log_id.state = 'failure'

