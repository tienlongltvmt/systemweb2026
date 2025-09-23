# -*- coding: utf-8 -*-

from odoo import fields, models, api, _

class AccessMenu(models.Model):
    _inherit = 'access.menu'

    def _get_menus_by_permissions(self, permissions, application=None):
        res = super(AccessMenu, self)._get_menus_by_permissions(permissions, application)
        #append các nhóm tin của tin tức
        # kind_of_news = self.env['kind.of.news'].search([], order='sequence')
        # for i in res:
        #     if i['key'] == 'NEWS':
        #         for k in kind_of_news:
        #             i['child'].append({
        #                 'name': k.name,
        #                 'key': 'NEWS_BLOCK',
        #                 'note': k.name,
        #                 'id': k.id
        #             })
        #     break
        return res
