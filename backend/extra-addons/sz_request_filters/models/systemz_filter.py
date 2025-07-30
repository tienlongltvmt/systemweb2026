# Created by trananhdung on 26/09/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import MissingError
import json


FRONTEND_SCREENS = [
    ('request_lookup', 'Tra cứu công việc')
]


class SystemZFilter(models.Model):
    _name = 'systemz.filter'
    _description = 'SystemZ Filter'

    name = fields.Char(string=_('Filter Name'), required=True)
    screen = fields.Selection(selection=FRONTEND_SCREENS, string=_('Screen'), required=True)
    data = fields.Text(string='Saved Data', required=True)
    default = fields.Boolean(string='Default', default=False)
    user_id = fields.Many2one(comodel_name='res.users', default=lambda self: self.env.user, required=True)

    _sql_constraints = [
        ('check_data_unique', 'unique(name, screen, user_id)', 'Tên bộ lọc đã tồn tại!')
    ]

    def _get_published_model_action(self):
        published_model_action = super(SystemZFilter, self)._get_published_model_action()
        published_model_action.extend([
            'save_filter',
            'get_filters',
            'delete_filters'
        ])
        return published_model_action

    def _update_default(self):
        """
        Remove default for other filters on same user and screen
        @return:
        """
        self.ensure_one()
        if self.default:
            other_default = self.search([('default', '=', True),
                                         ('user_id', '=', self.user_id.id),
                                         ('screen', '=', self.screen),
                                         ('id', '!=', self.id)])
            if other_default.ids:
                other_default.write({'default': False})

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(SystemZFilter, self).write(vals)
        for r in self:
            r._update_default()
        return res

    @api.model
    def create(self, vals):
        """

        @param vals:
        @return:
        """
        obj = super(SystemZFilter, self).create(vals)
        obj._update_default()
        return obj

    def _prepare_vals(self, name, data, screen, default):
        """

        @param name, data, screen, default:
        @return:
        """
        vals = []
        if not name:
            raise MissingError('Chưa nhập tên bộ lọc!')
        check_filter = self.search([('name', '=', name)])
        if check_filter:
            raise MissingError('Tên bộ lọc đã tồn tại!')
        if data:
            vals.append({
                'name': name,
                'screen': screen,
                'default': default,
                'data': data
            })
        return vals

    def save_filter(self, name, data, screen, default):
        """

        @param name:
        @param data:
        @param screen:
        @param default:
        @return: dict - values of created filter
        """
        vals = self._prepare_vals(name, data, screen, default)
        obj = self.create(vals)
        return {
            'id': obj.id,
            'data': obj.data,
            'default': obj.default,
            'name': obj.name,
            'screen': obj.screen
        }

    def _get_info(self):
        return {
            'id': self.id,
            'name': self.name,
            'data': self.data,
            'default': self.default,
            'screen': self.screen
        }

    def get_filters(self, keyword=None, screen='request_lookup', limit=20, page=1, sort='name asc'):
        """

        @param keyword:
        @param screen:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        domain = [('screen', '=', screen), ('user_id', '=', self.env.user.id)]
        if keyword:
            domain.append(('name', 'ilike', keyword))

        filters = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)

        return {
            'records': [f._get_info() for f in filters],
            'total_records': count
        }

    def delete_filters(self, filter_ids):
        """

        @param filter_ids: int or list of int - id of filter
        @return:
        """
        if isinstance(filter_ids, int):
            filter_ids = [filter_ids]

        filters = self.search([('id', 'in', filter_ids)])
        missing_filter_ids = list(set(filter_ids) - set(filters.ids))
        if missing_filter_ids:
            raise MissingError(f'Bộ lọc với ID(s) {missing_filter_ids} không tồn tại trong hệ thống!')
        filters.unlink()
        return True
