from odoo import models, fields, api

from odoo.addons.generic_mixin import pre_write


class RequestRequest(models.Model):
    _inherit = 'request.request'

    sla_log_ids = fields.One2many('request.sla.log', 'request_id', copy=False)
    # sla_log_count = fields.Integer(compute='_compute_sla_log_count')

    # @api.depends('sla_log_ids')
    # def _compute_sla_log_count(self):
    #     for request in self:
    #         request.sla_log_count = len(request.sla_log_ids)

    def _prepare_sla_log_vals(self):
        vals = {
            'stage_id': self.stage_id.id,
            # 'stage_type_id': self.stage_id.type_id.id,
            'assignee_id': self.user_id.id,
            'user_id': self.env.user.id,
            # 'kanban_state': self.kanban_state
            # 'calendar_id': self.type_id.sla_calendar_id.id,
        }
        return vals

    # Use pre_write, because we want to log state that was before write called.
    @pre_write(
        'stage_id',
        'user_id',
        # 'kanban_state'
    )
    def _generate_request_sla_log_line(self, changes):
        if self.sla_log_ids:
            date_prev = self.sla_log_ids.sorted()[0].date
        else:
            date_prev = self.date_created

        sla_log_vals = self._prepare_sla_log_vals()
        sla_log_vals.update({
            'date': fields.Datetime.now(),
            'date_prev': date_prev
        })

        return {
            'sla_log_ids': [(0, 0, sla_log_vals)],
        }
