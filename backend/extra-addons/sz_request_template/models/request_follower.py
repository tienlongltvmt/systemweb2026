
from odoo import models, fields, api, _


class RequestFollower(models.Model):
    _inherit = 'request.follower'

    template_id = fields.Many2one(comodel_name='request.template', string=_('Following Request'))
