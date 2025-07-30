# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class ResUserRoles(models.Model):
    _name = 'res.roles'
    _description = 'Res Roles'

    name = fields.Char(string=_('Name'))
    code = fields.Char(string=_('Code'))
    permission_ids = fields.Many2many(comodel_name='res.permissions', relation='res_role_permission_rel',
                                      column1='role_id', column2='permission_id', string=_('Permissions'))
    department_role_ids = fields.One2many(comodel_name='res.user.department_roles', inverse_name='role_id',
                                          string=_('Roles Departments'))
    active = fields.Boolean(default=True, string=_('Active'))
    # Cột này từ bên res.groups
    is_systemz = fields.Boolean(string='IsSystemZ', default=False)
    comment = fields.Text(translate=True)
    # implied_ids = fields.Many2many(comodel_name='res.roles', relation='res_roles_implied_rel',
    #                                column1='rid', column2='hid', string='Inherits',
    #                                help='Users of this permission automatically inherit those permissions')

    def get_users_by_roles(self):
        """
        Get all users who set the roles (self)
        @return:
        """
        self.env.cr.execute("""
        SELECT "user"."id" 
        FROM res_roles AS "role" 
            JOIN res_user_department_roles AS "department_role" ON "role"."id" = "department_role"."role_id"
            JOIN res_users AS "user" ON "department_role"."user_id" = "user"."id"
        WHERE "user"."current_department_id" = "department_role"."department_id" 
            AND "role"."id" IN %s
        """, (tuple(self.ids),))

        result = self.env.cr.fetchall()
        return self.env['res.users'].browse([row[0] for row in result])

    def get_direct_permissions(self):
        """

        @return:
        """
        return self.mapped('permission_ids')

    def get_permissions(self):
        """

        @return:
        """
        return self.get_direct_permissions()

    def has_permission(self, pid):
        """
        Can check multiple roles
        @param pid:
        @return:
        """
        if isinstance(pid, str):
            pid = self.env.ref(pid).id
        return pid in self.permission_ids.ids

    def _get_xml_roles_ids(self):
        """

        @return:
        """
        self.env.cr.execute("""
        SELECT res_id 
        FROM ir_model_data 
        WHERE model = 'res.roles'
        """)
        result = self.env.cr.fetchall()
        return [row[0] for row in result]
