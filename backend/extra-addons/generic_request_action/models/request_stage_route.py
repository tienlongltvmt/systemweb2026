from odoo import models, fields, api


class RequestStageRoute(models.Model):
    _inherit = "request.stage.route"

    action_ids = fields.One2many(
        'request.event.action', 'route_id', 'Actions')
    action_count = fields.Integer(
        compute='_compute_action_count', readonly=True)

    @api.depends('action_ids')
    def _compute_action_count(self):
        for record in self:
            record.action_count = len(record.action_ids)

    def action_show_request_actions(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request_action.action_request_event_actions',
            domain=[('route_id', '=', self.id)],
            context={
                'default_route_id': self.id,
                'default_request_type_id': self.request_type_id.id,
            })
