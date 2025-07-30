# Created by trananhdung on 16/02/2022
# -*- coding: utf-8 -*-

from odoo import models, api, SUPERUSER_ID, _
from odoo.exceptions import MissingError, AccessError, UserError


# def has_authorize(*args):
#     def has_authorize_inner(func):
#         def wrapper(*args_f, **kwargs_f):
#             user = args_f[0].env.user
#             if not _has_authorize(args, user):
#                 raise AccessError(_("Access to unauthorized"))
#
#             return func(*args_f, **kwargs_f)
#
#         return wrapper
#
#     return has_authorize_inner
#
#
# def _has_authorize(authorize_names, user):
#     for authorize_name in authorize_names:
#         if user.has_group(authorize_name):
#             return True
#     return False


def has_role_permission(*args):
    def has_role_permission_inner(func):
        def wrapper(*args_f, **kwargs_f):
            user = args_f[0].env.user
            if not _has_role_permission(args, user):
                raise AccessError(_("Truy cập trái phép! \n Bạn cần có quyền: " + str(args)))

            return func(*args_f, **kwargs_f)

        return wrapper

    return has_role_permission_inner


def _has_role_permission(permission_names, user):
    for permission_name in permission_names:
        if user.has_permission(permission_name):
            return True
    return False


class BaseExtend(models.AbstractModel):
    _inherit = 'base'

    _response_fields = ['id', 'name']

    def _get_published_model_action(self) -> list:
        return ['get_selection_field_info']

    def _get_model_action_permissions(self):
        """
        action_permission.update({
            'action_function': ['permission_xml_id', ...]
        })
        return action_permission
        @return:
        """
        return {'get_selection_field_info': ['sz_user_roles.res_permissions_general_general']}

    def _check_action_permission(self, model_action):
        """

        @param model_action:
        @return:
        """
        action_permissions = [
            self.env.ref(permission_xml_id).id
            for permission_xml_id in self._get_model_action_permissions().get(model_action, [])
        ]
        user_permission_ids = self.env.user.get_user_permissions()
        return any([pid in action_permissions for pid in user_permission_ids]) or not action_permissions

    @api.model
    def get_selection_field_info(self, field):
        """
        Get value-label in selection field
        This function can be called in Frontend through common API.
        Ex:
         - url: /api/v2/common/request.request/get_selection_field_info
         - with body: {
            "login": "admin",
            "params": {
                "field": "status"
            }
         }

        @param field: string - field name by string
        @return: list of tuple
        """

        if field not in self._fields:
            raise MissingError(_('Field `%s` is not defined in model `%s`') % (field, self._name))

        if self._fields[field].type != 'selection':
            raise AccessError(_('Field `%s` is not selection field in model `%s`') % (field, self._name))

        fields = self._fields[field]._description_selection(self.env)
        return [{'value': item[0], 'string': item[1]} for item in fields]

    def _get_response_details(self):
        """

        @return:
        """
        if not self:
            return False
        self.ensure_one()
        response_fields = self._response_fields.copy()
        if 'id' not in response_fields:
            response_fields.insert(0, 'id')
        data = {}
        for f in response_fields:
            if self._fields[f].type in ('many2one', 'one2many', 'many2many'):
                exclude_models = self.env.context.get('exclude_models', [])
                if self._fields[f].comodel_name in exclude_models:
                    continue
                exclude_models.append(self._name)
                if self._fields[f].type == 'many2one':
                    data[f] = getattr(self.with_context(exclude_models=exclude_models), f)._get_response_details()
                else:
                    data[f] = getattr(self.with_context(exclude_models=exclude_models), f)._get_response_info()
            else:
                data[f] = getattr(self, f)
        return data

    def _get_response_info(self):
        """

        @return:
        """
        res = []
        for r in self:
            res.append(r._get_response_details())
        return res

    @api.model
    def list(self, args, offset=0, limit=None, order=None, count=False):
        """

        @param args:
        @param offset:
        @param limit:
        @param order:
        @param count:
        @return:
        """
        records = self.search(args, offset, limit, order, count)
        res = {
            'records': records._get_response_info()
        }
        if limit:
            total_records = self.search_count(args)
            res.update(total_records=total_records)
        return res

    def _show_report(self, report_type, report_ref, report_filename, data=None):
        """
        For download report of model
        @param report_type:
        @param report_ref:
        @param report_filename:
        @param data: dict
        @return:
        """
        if data is None:
            data = {}
        ctx = self.env.context.copy()
        if report_type not in ('html', 'pdf', 'text'):
            raise UserError(_("Invalid report type: %s", report_type))

        # Keeping passed context from object model when rendering the report
        report_sudo = self.env.ref(report_ref).with_context(**ctx)

        if not isinstance(report_sudo, type(self.env['ir.actions.report'])):
            raise UserError(_("%s is not the reference of a report", report_ref))

        if hasattr(self, 'company_id'):
            report_sudo = report_sudo.with_company(self.company_id)

        method_name = '_render_qweb_%s' % report_type
        report = getattr(report_sudo, method_name)([self.id], data=dict({'report_type': report_type}, **data))[0]
        return report, report_filename

    def _get_selection_field_string(self, field, value, cache={}, refresh=False):
        """

        @param field:
        @param cache:
        @param refresh:
        @return:
        """
        key = (self._name, field)
        if key in cache:
            return cache[key].get(value)

        selection_description = dict(self._fields[field]._description_selection(self.with_context(lang='vi_VN').env))
        cache.update({key: selection_description})
        return selection_description.get(value)
