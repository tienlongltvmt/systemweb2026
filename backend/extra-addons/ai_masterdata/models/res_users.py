from odoo import models, fields, api


class ResUsers(models.Model):
    _inherit = 'res.users'

    service_ids = fields.Many2many('generic.service', 'generic_service_res_users_relation', 'user_id',
                                   'service_id', string='Chức năng')