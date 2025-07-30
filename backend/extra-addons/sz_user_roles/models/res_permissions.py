# Created by trananhdung on 01/12/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class ResPermissions(models.Model):
    _name = 'res.permissions'
    _description = 'Res Permissions'

    name = fields.Char(string=_('Name'))
    code = fields.Char(string=_('Code'))
    # Cột này từ bên res.groups
    applicationid = fields.Char("Application Code")
    type = fields.Char("Type")
    description = fields.Text("Description")

    # Quản ly tài nguyên
    resource_code = fields.Char("Resource code")

    _sql_constraints = [('code_unique', 'unique(code)', 'Code must be unique.')]

    @api.constrains('resource_code')
    def _check_resource_code(self):
        for record in self:
            if record.resource_code:
                res = self.env['res.resources'].search([('code', 'ilike', record.resource_code)])
                if not res:
                    raise ValidationError("Resource code '%s' doesn't exist." % record.resource_code)

    @api.model
    def create(self, vals):
        if not vals.get('code', ''):
            vals['code'] = "{}_{}_{}".format(
                vals.get('applicationid', ''),
                vals.get('type', ''),
                vals.get('resource_code', '')
            )
        pers = super(ResPermissions, self).create(vals)
        return pers

    def write(self, vals):
        res = super(ResPermissions, self).write(vals)
        for d in self:
            if not d.code:
                d.write({
                    'code': "{}_{}_{}".format(
                        d.applicationid or '',
                        d.type or '',
                        d.resource_code or ''
                    )
                })
        return res


class ResResources(models.Model):
    _name = 'res.resources'

    name = fields.Char(string=_('Name'))
    code = fields.Char(string=_('Code'))
    description = fields.Text("Description")

    _sql_constraints = [('code_unique', 'unique(code)', 'Code must be unique.')]
