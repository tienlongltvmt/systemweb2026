# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
import logging

_logger = logging.getLogger(__name__ + ' [MAPPING USER ROLES]')


class ConvertRoles(models.Model):
    _name = 'convert.roles'
    _description = 'Convert Roles'

    name = fields.Char(string=_('Name'))
    config_ids = fields.One2many('convert.roles.config', 'convert_role_id', string=_('Convert Roles'))
    state = fields.Selection([('draft', 'Nháp'), ('done', 'Hoàn thành')], string='State', default='draft')

    def convert_data(self):
        if self.state != 'draft':
            return

        mapped_roles = {}
        for i in self.config_ids:
            mapped_roles.update({
                i.group_id.id: i.role_ids.ids
            })
        users = self.env['res.users'].search([])
        department_role = self.env['res.user.department_roles']
        i = 0
        for user in users:
            for g_d in user.group_department_ids:
                # if not g_d.group_id.is_systemz:
                #     continue
                # if g_d.group_id.id not in mapped_roles:
                #     raise ValidationError(_('Group `%s` in user `%s` have not config for mapping user roles yet')
                #                           % (g_d.group_id.name, f'{user.name} <{user.login}>'))
                corresponding_roles = mapped_roles[g_d.group_id.id] if g_d.group_id.id in mapped_roles else []
                for role in corresponding_roles:
                    department_role.create({
                        'user_id': user.id,
                        'department_id': g_d.department_id.id,
                        'role_id': role,
                        'job_id': g_d.job_id.id,
                        'is_main_department': g_d.is_main_department
                    })

                if not user.current_department_id:
                    user.current_department_id = g_d.department_id.id
            i += 1
            _logger.info(f"Converted user's roles for `{f'{user.name} <{user.login}>'}`")
            _logger.info(f"{i} users have converted roles")

        _logger.info(f"Done! {i} users have converted roles")
        self.state = 'done'


class ConvertRolesConfig(models.Model):
    _name = 'convert.roles.config'
    _description = 'Convert Roles Config'

    name = fields.Char(string=_('Name'))
    convert_role_id = fields.Many2one('convert.roles')
    group_id = fields.Many2one('res.groups', string='Groups')
    role_ids = fields.Many2many('res.roles', relation='convert_config_role',
                                column1='config_id', column2='role_id', string=_('Roles'))
