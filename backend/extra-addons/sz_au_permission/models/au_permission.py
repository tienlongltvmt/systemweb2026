# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import MissingError, ValidationError


class AuPermission(models.Model):
    _name = 'au.permission'

    name = fields.Char(string=_('Au permission'))
    code = fields.Char(string=_('Code'), compute='_get_code', store=True)
    group_ids = fields.Many2many('res.groups', 'au_role_permission', 'permission_id', 'role_permission_id', string='Permission roles', domain="[('is_systemz', '=', True)]")
    description = fields.Text(string='Description')
    type = fields.Char(string='Type')
    applicationid = fields.Char(string='ApplicationId')

    @api.depends('applicationid', 'type')
    def _get_code(self):
        for r in self:
            if r.type and r.applicationid:
                r.code = r.applicationid + '_' + r.type + '_' + str(r.id)
