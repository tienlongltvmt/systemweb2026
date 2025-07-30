import logging
import traceback
from odoo import models, fields, api, _
from odoo.tools import ustr
from odoo.exceptions import (ValidationError,
                             AccessError)

_logger = logging.getLogger(__name__)


class RequestStageRoute(models.Model):
    _inherit = "request.stage.route"

    trigger_ids = fields.One2many(
        'request.stage.route.trigger', 'route_id', string='Triggers')
    trigger_count = fields.Integer(
        compute='_compute_trigger_count', readonly=True)

    auto_only = fields.Boolean(
        help="Auto-only route. "
             "Requests could be moved by this route only by triggers",
        tracking=True)

    @api.depends('trigger_ids')
    def _compute_trigger_count(self):
        for rec in self:
            rec.trigger_count = len(rec.trigger_ids)

    def _ensure_can_move(self, request):
        if self.auto_only and not self.env.context.get('_trigger_move', False):
            raise AccessError(
                _("This route (%s) is auto-only, "
                  "thus could not be triggered manually."
                  "") % self.display_name)
        return super(RequestStageRoute, self)._ensure_can_move(request)

    def trigger_route(self, req, trigger, event):
        """ Try to move specified request via route 'self'.

            :return: True if request moved,
                     False if if is not possible to move via this route
        """
        try:
            with self.env.cr.savepoint():
                req.with_context(_trigger_move=True).write({
                    'stage_id': self.stage_to_id.id,
                })
        except (ValidationError, AccessError) as exc:
            event.write({
                'message': ustr(exc),
                'error': "<pre>%s</pre>" % traceback.format_exc(),
            })
            return False

        return True

    def action_request_stage_route_trigger_actions(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request_route_auto.action_request_stage_route_triggers',
            context={'default_route_id': self.id},
            domain=[('route_id', '=', self.id)])
