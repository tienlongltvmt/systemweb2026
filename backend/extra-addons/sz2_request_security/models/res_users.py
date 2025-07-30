# -*- coding:utf-8 -*-
from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression
from odoo.http import request
import requests
import json
import logging
from requests.auth import HTTPBasicAuth

_logger = logging.getLogger(__name__)


class IrRule(models.Model):
    _inherit = 'ir.rule'

    is_systemz = fields.Boolean(string='IsSystemZ', default=False)
    type = fields.Selection(
        [('function', 'Chức năng'), ('data', 'Dữ liệu')], string='Loại')

    @api.model
    def search_read(self, domain=None, fields=None, offset=0, limit=None, order=None):
        is_systemz = self._context.get('is_systemz', False)
        if is_systemz:
            domain = expression.AND([domain, [('is_systemz', '=', True)]])
        return super(IrRule, self).search_read(domain=domain, fields=fields, offset=offset, limit=limit, order=order)


class ResGroups(models.Model):
    _inherit = 'res.groups'

    application_id = fields.Char(string='Application Id')

    @api.onchange('is_systemz')
    def is_sun_change(self):
        for r in self:
            r.rule_groups = [(6, False, [])]


class ResUsers(models.Model):
    _inherit = 'res.users'

    def _get_published_model_action(self):
        published_model_action = super(
            ResUsers, self)._get_published_model_action()
        published_model_action.extend([
            'reset_sap_password'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(
            ResUsers, self)._get_model_action_permissions()
        published_action_permissions.update({
            'reset_sap_password': ['sz_user_roles.res_permissions_general_general']

        })
        return published_action_permissions

    @api.model
    def create(self, vals):
        res = super(ResUsers, self).create(vals)
        default_group_ids = self.env.ref('generic_service.group_generic_service_manager') | self.env.ref(
            'generic_assignment.group_generic_assignment_policy_manager') | self.env.ref('generic_request.group_request_manager') | self.env.ref('generic_request.group_request_manager_can_delete_request')
        for r in res:
            r.groups_id = [(4, group_id.id) for group_id in default_group_ids]
        return res

    def get_rule(self, department_id=False):
        self.ensure_one()
        user_department_id = department_id or self.user_department_id.id
        group_ids = self.group_department_ids.filtered(
            lambda l: l.department_id.id == user_department_id).mapped('group_id')
        rule_ids = self.env['ir.rule']
        for group_id in group_ids:
            rules = group_id.rule_groups.filtered(lambda l: l.type == 'data')
            rule_ids |= rules
            implied_ids = group_id.implied_ids
            while implied_ids:
                for r in implied_ids:
                    rule_ids |= r.rule_groups.filtered(
                        lambda l: l.type == 'data')
                implied_ids = implied_ids.mapped('implied_ids')
        return rule_ids

    def get_current_group(self):
        """

        @return:
        """
        current_group = self.env.user.department_role_ids.filtered(
            lambda x: x.department_id.id == self.env.user.current_department_id.id)
        return current_group.group_id

    def reset_sap_password(self, filter_conditions):
        if filter_conditions is None:
            raise TypeError(_("yêu cầu có tham số %s truyền vào!") %
                            (filter_conditions))
        # get request body
        sapid = filter_conditions.get('sapid', False)
        if sapid is None:
            raise TypeError(_("yêu cầu có tham số sapid truyền vào!"))
        # get current user token
        header_token = request.httprequest.headers.get(
            'authorization').replace('Bearer ', '')
        if not header_token:
            raise ValueError('Thông tin xác thực không hơp lệ!')
        # get current user email
        email = self.env.user.login
        # build model send request to SAP
        payload = {'SAPID': sapid, 'ACCOUNT': header_token, 'EMAIL': email}
        # return request from SAP to client side
        user_name = self.env['ir.config_parameter'].sudo(
        ).get_param('sz2_synchronize_sap.proxy_user')
        password = self.env['ir.config_parameter'].sudo(
        ).get_param('sz2_synchronize_sap.proxy_pass')
        auth = HTTPBasicAuth(username=user_name, password=password)
        headers = {
            'Content-Type': 'text/plain'
        }
        return_result = requests.post(self.env['ir.config_parameter'].sudo().get_param(
            'SAP_RESET_PASSWORD_URL'), auth=auth, headers=headers, data=json.dumps(payload), timeout=15)
        jsonvalues = return_result.json()
        # check status
        if jsonvalues['CODE'] == 'E' :
            _logger.error(jsonvalues['MESSAGE'])
            raise ValueError(jsonvalues['MESSAGE'])
        return 'Reset mật khẩu SAP thành công'

    # #thằng này ko còn dùng nên để lại
    # def get_list_menu(self):
    #     self.ensure_one()
    #     user_department_id = self.user_department_id.id
    #     group_ids = self.group_department_ids.filtered(lambda l: l.department_id.id == user_department_id).mapped('group_id')
    #     list_menu = list()
    #     for group_id in group_ids:
    #         rules = group_id.rule_groups.filtered(lambda l: l.type == 'function')
    #         for m in rules.mapped('name'):
    #             data_m = m.split('/')
    #             if len(data_m) == 2:
    #                 list_menu.append(data_m[1])
    #         implied_ids = group_id.implied_ids
    #         # TODO: dungta: prevent infinity loop due to circle implied
    #         while implied_ids:
    #             for r in implied_ids:
    #                 for m in r.rule_groups.filtered(lambda l: l.type == 'function').mapped('name'):
    #                     data_m1 = m.split('/')
    #                     if len(data_m1) == 2:
    #                         list_menu.append(data_m1[1])
    #             implied_ids = implied_ids.mapped('implied_ids')
    #     return list_menu
