# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-

from odoo import models, api


class ResUserDepartmentRoles(models.Model):
    _inherit = 'res.user.department_roles'

    @api.model_create_multi
    @api.returns('self', lambda value: value.id)
    def create(self, vals_list):
        """
        Refresh user permissions cache after define new role in department
        @param vals_list:
        @return:
        """
        objects = super(ResUserDepartmentRoles, self).create(vals_list)
        changed_users = objects.filtered(lambda x: x.department_id.id == x.user_id.current_department_id.id).mapped('user_id')
        changed_users.refresh_permission_cache()
        return objects

    def unlink(self):
        """
        Refresh user permissions cache after delete department roles
        @return:
        """
        changed_role_users = self.filtered(lambda x: x.department_id.id == x.user_id.current_department_id.id).mapped('user_id')
        res = super(ResUserDepartmentRoles, self).unlink()
        changed_role_users.refresh_permission_cache()
        return res

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(ResUserDepartmentRoles, self).write(vals)
        if 'role_id' in vals:
            changed_users = self.filtered(lambda x: x.department_id.id == x.user_id.current_department_id.id).mapped('user_id')
            changed_users.refresh_permission_cache()
        return res

