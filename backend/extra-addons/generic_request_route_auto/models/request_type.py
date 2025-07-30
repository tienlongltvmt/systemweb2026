from odoo import models, fields, api


class RequestStageRouteTrigger(models.Model):
    _inherit = 'request.type'

    route_trigger_ids = fields.One2many(
        'request.stage.route.trigger', 'request_type_id', readonly=True)
    route_trigger_count = fields.Integer(
        compute='_compute_route_trigger_count', readonly=True)

    @api.depends('route_trigger_ids')
    def _compute_route_trigger_count(self):
        for record in self:
            record.route_trigger_count = len(record.route_trigger_ids)

    def action_view_route_triggers(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request_route_auto.action_request_stage_route_triggers',
            domain=[('request_type_id', '=', self.id)],
            context={'default_dummy_request_type_id': self.id})
