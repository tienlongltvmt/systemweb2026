# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-

from odoo import models


class ResUserRoles(models.Model):
    _inherit = 'res.roles'

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(ResUserRoles, self).write(vals)
        if 'permission_ids' in vals or 'active' in vals:
            changed_role_users = self.get_users_by_roles()
            changed_role_users.refresh_permission_cache()

        return res
