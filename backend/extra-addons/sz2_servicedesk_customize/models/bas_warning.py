# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
# TODO: Deprecated - Need to remove -OK

# Đã cmt init
class BasWarning(models.Model):
    _name = 'bas.warning'
    _description = 'Bas Warning'
    _rec_name = 'department_id'

    department_id = fields.Many2one('hr.department', string="Department", required=True)
    rate = fields.Float(string="Rate (%)", required=True)

    @api.constrains('department_id')
    def _check_unique_department(self):
        for line in self:
            if line.department_id and len(self.env['bas.warning'].search([('department_id', '=', line.department_id.id)])) > 1:
                raise ValidationError(_("Department must be unique."))

    def action_button_ok(self):
        self.ensure_one()
        return {
            'name': _('Start'),
            'type': 'ir.actions.act_window',
            'view_mode': 'form',
            'res_model': 'request.wizard.start',
            'no_destroy': True,
            'target': 'new',
            'view_id': self.env.ref('sz2_servicedesk_customize.request_wizard_start_form_view') and self.env.ref(
                'sz2_servicedesk_customize.request_wizard_start_form_view').id or False,
            'context': self._context,
        }