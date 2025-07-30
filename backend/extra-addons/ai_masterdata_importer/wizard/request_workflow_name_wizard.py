from odoo import models, fields, api


class RequestWorkflowNameWizard(models.TransientModel):
    _name = 'request.workflow.name.wizard'
    _description = "Show Message"

    @api.model
    def button_compute_workflow_name(self, id):
        self.env['request.kind.line'].button_compute_name()

    @api.model
    def action_close(self, id):
        return {'type': 'ir.actions.act_window_close'}
