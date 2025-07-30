# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError

class ResGroups(models.Model):
    _inherit = 'res.groups'

    is_systemz = fields.Boolean(string='IsSystemZ', default=False)

    def _get_implied_groups(self, browsed=None):
        """
        Get all implied groups
        @param browsed: list id of groups that browsed already
        @return:
        """
        if browsed is None:
            browsed = []
        implied_groups = self
        for g in self:
            if g.id in browsed:
                # Prevent infinite recursion
                continue
            browsed.append(g.id)
            implied_groups |= g.implied_ids._get_implied_groups(browsed)
        return implied_groups

    def _check_group_implied(self, group):
        """
        check a group whether implied in `self` or not
        @param group:
        @return:
        """
        return group.id in self._get_implied_groups().ids
