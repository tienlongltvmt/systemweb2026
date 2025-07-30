from odoo import models, fields, api


class BasProjectRole(models.Model):
    _name = "bas.project.role"
    _description = 'Bas Project Role'
    _inherit = [
        'mail.thread',
        'mail.activity.mixin',
    ]

    name = fields.Char(string='Role', required=True)
    parent_id = fields.Many2one('bas.project.role', string='Parent Role', index=True)
    active = fields.Boolean(string='Active', default=True)
    parent_domain_ids = fields.Many2many('bas.project.role', compute='get_parent_domain')
    child_ids = fields.One2many('bas.project.role', 'parent_id', string='Child Role')
    level = fields.Integer(string='Level', default=1)

    def _get_published_model_action(self):
        published_model_action = super(BasProjectRole, self)._get_published_model_action()
        published_model_action.extend([
            'list',
        ])
        return published_model_action

    def get_parent_domain(self):
        current_id = self.id
        if current_id:
            list_ids = self.search([('id', '!=', current_id)])
            self.parent_domain_ids = [(6, False, list_ids.ids)]
        else:
            list_ids = self.search([])
            self.parent_domain_ids = [(6, False, list_ids.ids)]

    @api.onchange('active')
    def onchange_active(self):
        current_id = self.id
        if current_id:
            list_ids = self.search([('id', '!=', current_id)])
            return {'domain': {'parent_id': [('id', 'in', list_ids.ids)]}}
        else:
            list_ids = self.search([])
            return {'domain': {'parent_id': [('id', 'in', list_ids.ids)]}}
