from odoo import models, fields, api, exceptions, _


class RequestStageRouteTriggerEvent(models.Model):
    _inherit = "request.stage.route.trigger.event"

    template_id = fields.Many2one(
        'request.template', ondelete='cascade')
