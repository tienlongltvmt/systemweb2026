from odoo import models, fields


class RequestStageRoute(models.Model):
    _inherit = 'request.stage.route'

    reopen_as_type_ids = fields.Many2many(
        'request.type', 'request_type_request_stage_route_rel',
        string='Reopen request type')
