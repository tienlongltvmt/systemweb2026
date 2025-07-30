from odoo import models, fields


class RequestEvent(models.Model):
    _inherit = 'request.event'

    subrequest_id = fields.Many2one('request.request')
    subrequest_old_stage_id = fields.Many2one('request.stage', readonly=True)
    subrequest_new_stage_id = fields.Many2one('request.stage', readonly=True)

    parent_route_id = fields.Many2one('request.stage.route', readonly=True)
    parent_old_stage_id = fields.Many2one('request.stage', readonly=True)
    parent_new_stage_id = fields.Many2one('request.stage', readonly=True)

    parent_old_id = fields.Many2one('request.request', readonly=True)
    parent_new_id = fields.Many2one('request.request', readonly=True)
