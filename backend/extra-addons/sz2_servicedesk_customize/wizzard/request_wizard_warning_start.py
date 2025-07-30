# -*- coding:utf-8 -*-

from odoo import fields, models, api, _


class RequestWizardWarningStart(models.Model):
    _name = 'request.wizard.warning.start'
    _description = 'Cảnh báo khi bắt đầu request'

    request_id = fields.Many2one(string="Request", required=True)

    def action_button_ok(self):
        self.ensure_one()
        ctx = {'ctx_warning_start': True}
        ctx.update(self._context)
        self.request_id.with_context(ctx).action_start_request()