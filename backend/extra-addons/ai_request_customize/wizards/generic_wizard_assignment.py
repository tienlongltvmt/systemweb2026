from odoo import models, fields, _, api


class GenericWizardAssign(models.TransientModel):
    _inherit = 'generic.wizard.assign'

    def _default_user_id(self):
        return self.env.user

    def _default_department_id(self):
        return self.env.user.current_department_id

    @api.onchange('assign_department_id')
    def _onchange_assign_department(self):
        if self.assign_department_id:
            domain = [('current_department_id', '=', self.assign_department_id.id)]
        else:
            domain = []
        return {"domain": {"assign_user_id": domain}}

    @api.onchange('assign_user_id')
    def _onchange_assign_user(self):
        if self.assign_user_id:
            self.assign_department_id = self.assign_user_id.current_department_id

    assign_department_id = fields.Many2one(string=_("Department"), comodel_name="hr.department",
                                           default=_default_department_id)
    assign_user_id = fields.Many2one(comodel_name='res.users', string='User',
                                     default=_default_user_id, domain=_onchange_assign_department)
