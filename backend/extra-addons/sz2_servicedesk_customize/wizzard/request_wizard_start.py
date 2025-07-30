from odoo import models, fields, api, exceptions, _
import collections
from odoo.exceptions import ValidationError


class RequestWizardStart(models.TransientModel):
    _name = 'request.wizard.start'
    _description = 'Request Wizard: Start'

    request_id = fields.Many2one('request.request', 'Request', required=True)
    start_route_id = fields.Many2one(
        'request.stage.route', 'Start as', required=True)
    require_response = fields.Boolean(
        related="start_route_id.require_response", readonly=True)
    response_text = fields.Html('Response')

    def _get_next_route_domain(self):
        self.ensure_one()
        return [
            ('start', '=', True),
            ('stage_from_id', '=', self.request_id.stage_id.id),
        ]

    @api.onchange('request_id')
    def onchange_request_id(self):
        if self.request_id:
            self.response_text = self.request_id.response_text
            self.start_route_id = self.request_id.type_id.sub_stage_line_ids.mapped('sub_route_ids').filtered(
                lambda r: r.stage_from_id == self.request_id.stage_id and not r.close and r.start)
            return {'domain': {'start_route_id': [('id', 'in', self.request_id.type_id.sub_stage_line_ids.mapped(
                'sub_route_ids').filtered(lambda x: x.start).ids)]}}
        return {}

    @api.onchange('start_route_id')
    def onchange_start_route_id(self):
        for rec in self:
            rec.response_text = rec.start_route_id.default_response_text

    def action_start_request(self):
        self.ensure_one()
        self.request_id.action_start()

        if self.response_text == '<p><br></p>':
            self.response_text = False

        if self.require_response and not self.response_text:
            raise exceptions.UserError(_("Response text is required!"))

        # Set response_text here, because it may be used in conditions
        # that checks if it is allowed to move request by specified route
        self.request_id.response_text = self.response_text

    def action_api_start_request(self):
        """
        Just call back to action_start_request is enough for this case @.@
        @return:
        """
        return self.action_start_request()
