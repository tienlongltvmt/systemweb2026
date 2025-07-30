from odoo import models, fields, api


class GenericSerivce(models.Model):
    _name = 'generic.service'
    _inherit = [
        'mail.thread',
        'generic.mixin.name_with_code',
        'generic.mixin.uniq_name_code',
        'generic.mixin.get.action',
    ]
    _description = 'Generic Service'
    _order = 'sequence, name'

    name = fields.Char(tracking=True)
    active = fields.Boolean(
        default=True, index=True, tracking=True)
    description = fields.Text(translate=True)
    sequence = fields.Integer(index=True, default=5)
    change_manager_id = fields.Many2one('res.users', ondelete='restrict')

    @api.model
    def name_search(self, name='', args=None, operator='ilike', limit=100):
        names1 = super(GenericSerivce, self).name_search(name=name, args=args, operator=operator, limit=limit)
        names2 = []
        if name:
            domain = [('code', '=ilike', '%' + name + '%')]
            names2 = self.search(domain, limit=limit).name_get()
        return list(set(names1) | set(names2))[:limit]

    def _get_published_model_action(self):
        published_model_action = super(GenericSerivce, self)._get_published_model_action()
        published_model_action.extend([
            'list',
        ])
        return published_model_action