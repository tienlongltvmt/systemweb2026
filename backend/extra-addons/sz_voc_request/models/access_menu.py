# Created by trananhdung on 27/10/2022
# -*- coding: utf-8 -*-

from odoo import models


class AccessMenu(models.Model):
    _inherit = 'access.menu'

    # def _get_menus_by_permissions(self, group, application=None):
    #     """
    #
    #     @param group:
    #     @param application:
    #     @return:
    #     """
    #     if self.env.user.has_group('sz_voc.voc_group_admin'):
    #         group |= self.env.ref('sz_voc.voc_group_admin')
    #     elif self.env.user.has_group('sz_voc.voc_group_user'):
    #         group |= self.env.ref('sz_voc.voc_group_user')
    #     return super(AccessMenu, self)._get_menus_by_permissions(group, application)
