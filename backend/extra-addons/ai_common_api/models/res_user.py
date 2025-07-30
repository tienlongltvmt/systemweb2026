# Created by trananhdung on 15/04/2022
# -*- coding: utf-8 -*-

from odoo import models, api


class ResUsers(models.Model):
    _inherit = 'res.users'

    def get_user_permissions(self):
        """
        Interface for getting user's permissions
        @return:
        """
        raise NotImplementedError('This function is not implemented yet! Please implement in inherited module')

    @api.model
    def get_avatar_url_by_id(self, uid):
        """

        @param uid: int - user id
        @return:
        """

        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        base_image_url = base_url + '/api/image/user_avatar/%s'
        return base_image_url % uid

    def get_avatar_url(self):
        """

        @return:
        """
        if not self.ids:
            return None
        self.ensure_one()
        return self.get_avatar_url_by_id(self.id)
