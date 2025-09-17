# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import MissingError, ValidationError


class Application(models.Model):
    _name = 'systemz.application'
    _description = 'SystemZ Application'

    name = fields.Char(string=_('Application'), required=True)
    code = fields.Char(string=_('Code'), required=True)
    path = fields.Char(string=_('Application Path'), required=True)
    default_menu_id = fields.Many2one(comodel_name='access.menu', string='Default Menu for Application')
    default_menu_path = fields.Char(string=_('Default Menu Path'), compute='_compute_default_menu_path')
    default_menu_key = fields.Char(string=_('Default Menu Key'), compute='_compute_default_menu_path')
    default = fields.Boolean(string=_('Default Application'))
    external = fields.Boolean(string=_('External Application'))
    target = fields.Selection(selection=[('new', 'New'), ('current', 'Current')],
                              default='current', string='Target Page')
    group_ids = fields.Many2many(comodel_name='res.groups', relation='application_res_groups_rel',
                                 column1='application_id', column2='group_id',
                                 string='Nhóm quyền')
    permission_ids = fields.Many2many(comodel_name='res.permissions', relation='application_permission_rel',
                                      column1='application_id', column2='permission_id', string=_('Permissions'))
    sequence = fields.Integer(string='Sequence')
    is_active = fields.Boolean(string='Active', default=True)

    @api.depends('default_menu_id', 'default_menu_id.path', 'path')
    def _compute_default_menu_path(self):
        for r in self:
            if r.default_menu_id.path:
                r.default_menu_path = f'/{r.path}/{r.default_menu_id.path}'.replace('//', '/')
            else:
                r.default_menu_path = f'/{r.path}'.replace('//', '/')
            r.default_menu_key = r.default_menu_id.url

    @api.model
    def create(self, vals):
        """
        Set default application for first times
        @param vals:
        @return:
        """
        default_applications = self.search([('default', '=', True)])
        if not default_applications:
            vals.update(default=True)
        return super(Application, self).create(vals)

    def write(self, vals):
        """
        Un-default others
        @param vals:
        @return:
        """
        if vals.get('default'):
            default_applications = self.search([('default', '=', True)])
            default_applications.write({'default': False})
        return super(Application, self).write(vals)


class AccessMenu(models.Model):
    _name = 'access.menu'
    _description = 'Access menu'
    _parent_name = 'parent_id'
    _order = 'full_sequence asc'

    name = fields.Char(string='Name', required=True)
    application_id = fields.Many2one(comodel_name='systemz.application', string=_('Application'))
    parent_id = fields.Many2one(comodel_name='access.menu', string=_('Parent'))
    child_ids = fields.One2many(comodel_name='access.menu', inverse_name='parent_id', string=_('Child'))
    url = fields.Char(string='URL Key')
    path = fields.Char(string=_('Menu Path'))
    full_path = fields.Char(string=_('Menu URL'), compute='_compute_full_path')
    group_ids = fields.Many2many('res.groups', 'access_menu_res_groups_rel', 'access_menu_id', 'group_id',
                                 string='Nhóm quyền')

    permission_ids = fields.Many2many(comodel_name='res.permissions', relation='menu_permission_rel',
                                      column1='menu_id', column2='permission_id', string=_('Permissions'))
    note = fields.Text(string='Note')
    is_active = fields.Boolean(string='Active', default=True)
    sequence = fields.Integer(string=_('Sequence'))
    full_sequence = fields.Char(string=_('Sequence'), compute='_compute_full_sequence', store=True)

    @api.depends('parent_id', 'parent_id.sequence', 'sequence')
    def _compute_full_sequence(self):
        for r in self:
            if r.parent_id.id:
                r.full_sequence = f'{r.parent_id.full_sequence}.{str(r.sequence).zfill(3)}'
            else:
                r.full_sequence = f'{str(r.sequence).zfill(3)}'

    @api.depends('path', 'application_id', 'application_id.path')
    def _compute_full_path(self):
        for r in self:
            if r.path:
                if r.application_id:
                    r.full_path = f'/{r.application_id.path}/{r.path}'.replace('//', '/')
                else:
                    r.full_path = f'/{r.path}'.replace('//', '/')
            else:
                r.full_path = f'/{r.application_id.path}'.replace('//', '/')

    def _get_published_model_action(self):
        published_model_action = super(AccessMenu, self)._get_published_model_action()
        published_model_action.extend([
            'get_user_menus',
                'get_menu_applications'])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(AccessMenu, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_user_menus': ['sz2_servicedesk_customize.res_permissions_request_general','sz2_servicedesk_customize.res_permissions_common_get_user_menu'],
            'get_menu_applications': ['sz2_servicedesk_customize.res_permissions_request_general','sz2_servicedesk_customize.res_permissions_common_get_menu_application']
        })
        return published_action_permissions

    def get_menu_applications(self, from_app=None):
        """

        @return:
        """
        user = self.env.user
        user_permissions = user.get_user_permissions()

        return self._get_applications_by_permissions(user_permissions, from_app)

    def _get_applications_by_permissions(self, permissions=None, from_app=None):
        if permissions is None:
            permissions = []
        applications = self.env['systemz.application'].search([('is_active', '=', True)], order='sequence')
        app_arr = []
        for app in applications:
            if any([pid in app.permission_ids.ids for pid in permissions]) or not app.permission_ids.ids:
                default_menu_key = app.default_menu_key
                default = app.default
                external = app.external
                newtab = app.target == 'new'
                if from_app == 'employeeInfo':
                    default_menu_key = False
                    default = False
                    external = True
                    newtab = False
                    if app.code == 'employeeInfo':
                        default = True
                        external = False
                        default_menu_key = app.default_menu_key
                if app.code == 'homePage':
                    default_menu_key = 'HOME_PAGE'
                app_arr.append({
                    'name': app.name,
                    'code': app.code,
                    'application_path': app.path,
                    'default_menu_path': app.default_menu_path,
                    'default_menu_key': default_menu_key,
                    'default': default,
                    'external': external,
                    'newtab': newtab
                })
        return app_arr

    def _get_menu_info(self):
        """

        @return:
        """
        self.ensure_one()
        return {
            'name': self.name,
            'key': self.url,
            'path': self.full_path,
            'note': self.note,
            'child': []
        }

    def _get_menus_by_permissions(self, permissions=None, application=None):
        """
        Get all permitted menu for given group
        @param group: res.groups()
        @param application: string - Application code
        @return:
        """
        if permissions is None:
            permissions = []
        domain = [('is_active', '=', True)]

        if application:
            domain.extend(['|', ('application_id.code', '=', application), ('application_id', '=', False)])
        all_menus = self.search(domain, order='full_sequence')
        # child_group_ids = group._get_implied_groups().ids
        menu_dict = {}
        for menu in all_menus:
            if not (any([pid in menu.permission_ids.ids for pid in permissions]) or not menu.permission_ids.ids):
                # Do not show menu not permitted for user
                continue
            if menu.id in menu_dict:
                # Menu already appended
                continue
            if menu.parent_id.id:
                parent = menu.parent_id
                if parent.id not in all_menus.ids:
                    # Do not show child menu that it's parent not permitted for user
                    continue
                if parent.id not in menu_dict:
                    menu_dict[parent.id] = parent._get_menu_info()

                menu_dict[parent.id]['child'].append(menu._get_menu_info())
            else:
                menu_dict[menu.id] = menu._get_menu_info()

        menu_list = list(menu_dict.values())
        return menu_list

    def get_user_menus(self, application=None):
        """
        Get all permitted menus for current user
        @param application: string - application code
        @return: list of dict
        """
        user = self.env.user
        user_permissions = user.get_user_permissions()
        return self.sudo()._get_menus_by_permissions(user_permissions, application)
