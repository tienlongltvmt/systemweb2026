from odoo import models, fields


class ResPartner(models.Model):
    _inherit = 'res.partner'

    service_agent_id = fields.Many2one('res.users', ondelete='restrict')
