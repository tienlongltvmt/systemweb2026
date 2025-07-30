from odoo import models, fields, api


class HrDepartment(models.Model):
    _inherit = 'hr.department'

    code = fields.Char(string="Code", required=True)

    def _get_published_model_action(self):
        published_model_action = super(HrDepartment, self)._get_published_model_action()
        published_model_action.extend(['list'])
        return published_model_action
