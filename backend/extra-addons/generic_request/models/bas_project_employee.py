from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class BasProjectEmployee(models.Model):
    _name = "bas.project.employee"
    _description = 'Bas Project Employee'
    _inherit = [
        'mail.thread',
        'mail.activity.mixin',
    ]

    project_management_id = fields.Many2one('bas.project.management', string='Project')
    name = fields.Char(string='Employee Name')
    company_id = fields.Many2one('res.company', string='Company', index=True, default=lambda self: self.env.company)
    date_active_from = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    date_active_to = fields.Date(string="To active", default="9998-12-31")
    active = fields.Boolean(string='Active', default=True)
    employee_id = fields.Many2one('hr.employee', string='Employee')
    employee_role = fields.Many2one('bas.project.role', string='Role', required=True)

    @api.onchange('project_id')
    def onchange_project_id(self):
        if self.project_id:
            if self.project_id.active_date_from:
                self.date_active_from = self.project_id.active_date_from
            if self.project_id.active_date_to:
                self.date_active_to = self.project_id.active_date_to

    @api.onchange('employee_id')
    def onchange_employee_id(self):
        if self.employee_id:
            self.name = self.employee_id.name

    @api.constrains('date_active_from', 'date_active_to')
    def check_valid_active_date(self):
        for r in self:
            date_active_from = r.date_active_from
            date_active_to = r.date_active_to
            if date_active_from and date_active_to and date_active_from > date_active_to:
                raise ValidationError(_('Active start date must be less than Active end date!'))


