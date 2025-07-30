# Created by trananhdung on 26/07/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestFollower(models.Model):
    _name = 'request.follower'
    _description = _('Request Followers')

    name = fields.Char(string=_('Follower'), related_sudo='user_id.partner_id.name')
    user_id = fields.Many2one(comodel_name='res.users', string=_('Following User'), required=True)
    request_id = fields.Many2one(comodel_name='request.request', string=_('Following Request'), required=True)
    assigner_id = fields.Many2one(comodel_name='res.users', string=_('Assigner'), required=True,
                                  default=lambda self: self.env.user.id)
    note = fields.Char(string=_('Notes'))

    _sql_constraints = [
        ('request_follower_unique', 'unique(user_id, request_id)', _('Follower for a Request must be unique!'))
    ]

    @api.model
    def create(self, vals):
        res = super(RequestFollower, self).create(vals)
        self.env['bas.push.noti'].action_push_noti('add_follower', res.id)
        return res

    def get_receipt_for_noti_add_follower(self):
        users = self.env['res.users']
        current_user = self.env.user
        users |= self.user_id
        users -= current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids
