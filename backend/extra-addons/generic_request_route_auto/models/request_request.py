import logging

from odoo import models, fields, api
from odoo.osv import expression

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = "request.request"

    trigger_event_ids = fields.One2many(
        'request.stage.route.trigger.event', 'request_id', readonly=True)
    trigger_event_count = fields.Integer(
        string='Trigger Events', readonly=True,
        compute='_compute_trigger_event_count',
        compute_sudo=True)

    @api.depends('trigger_event_ids')
    def _compute_trigger_event_count(self):
        for record in self:
            record.trigger_event_count = len(record.sudo().trigger_event_ids)

    def _get_next_stage_route_domain(self):
        return expression.AND([
            super(RequestRequest, self)._get_next_stage_route_domain(),
            [('auto_only', '=', False)],
        ])

    def write(self, vals):
        res = super(RequestRequest, self).write(vals)

        # find requests that have routes that could be triggered automaticaly
        requests = self.search([
            ('id', 'in', self.ids),
            ('stage_id.route_out_ids.trigger_ids.trigger', '=',
             'auto_on_write')])

        # Trigger routes for requests found
        for request in requests:
            for trg in request.mapped('stage_id.route_out_ids.trigger_ids'):
                if trg.trigger != 'auto_on_write':
                    continue
                trg_fields = trg.sudo().trigger_on_write_field_ids
                trg_field_names = trg_fields.mapped('name')
                if not trg_field_names and trg._trigger(request):
                    break
                if set(trg_field_names) & set(vals) and trg._trigger(request):
                    break
        return res

    def handle_request_event(self, event):
        trigger_domain = [
            ('trigger', '=', 'event'),
            ('event_type_ids', '=', event.event_type_id.id),
            ('route_id.stage_from_id', '=', self.stage_id.id),
            ('request_type_id', '=', self.type_id.id),
        ]

        triggers = self.env['request.stage.route.trigger'].search(
            trigger_domain)
        for trigger in triggers:
            if trigger._trigger(self, event):
                # After first trigger have success, there is no sens
                # to check others
                break
        return super(RequestRequest, self).handle_request_event(event)

    def action_show_trigger_events(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request_route_auto'
            '.action_request_stage_route_trigger_events',
            domain=[('request_id', '=', self.id)],
            context={'search_default_filter_errors': True}
        )
