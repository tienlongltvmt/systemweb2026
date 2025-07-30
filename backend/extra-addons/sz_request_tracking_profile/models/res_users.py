from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError


class ResUsers(models.Model):
    _inherit = 'res.users'

    def _get_published_model_action(self):
        published_model_action = super(ResUsers, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_approve_uid_for_tracking_profile'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ResUsers, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_approve_uid_for_tracking_profile': [
                'sz_request_tracking_profile.res_permissions_manage_list_request_tracking',
                'sz_user_roles.res_permissions_general_general',
                'sz2_servicedesk_customize.res_permissions_request_general',
            ],
        })
        return published_action_permissions

    def get_inspecting_requests(self, cached={}, refresh=False):
        """

        @type cached: dict - caching by mutable datatype
        @param cached:
        @param refresh:
        @return:
        """
        self.ensure_one()
        if refresh:
            cached.clear()
            return

        if self.id in cached:
            return cached[self.id]
        request_model = self.env['request.request']
        return request_model.search(request_model._prepare_domain_list_request_for_inspector())

    def get_list_approve_uid_for_tracking_profile(self, filter_conditions, limit=20, page=1, sort='name'):
        domain = [('active', '=', True), ('share', '=', False)]
        if 'keyword' in filter_conditions:
            domain.extend(['|', ('partner_id.name', 'ilike', filter_conditions['keyword'].strip()), '|', ('login', 'ilike', filter_conditions['keyword'].strip()),
                           ('partner_id.email', 'ilike', filter_conditions['keyword'].strip())])
            user_permissions = self.get_list_user_has_permission(
                ext_id_str='sz_request_tracking_profile.res_permissions_approval_supervise_request')
        users = self.search(domain).filtered(lambda x: x in user_permissions)
        records = []
        for user in users:
            main_department = user.department_role_ids.filtered(lambda x: x.is_main_department)[:1].department_id
            records.append({
                'id': user.id,
                'name': user.partner_id.name,
                'login': user.login,
                'email': user.partner_id.email,
                'work_email': user.employee_id.work_email,
                'main_department_id': {
                    'id': main_department.id,
                    'name': main_department.name,
                    'code': main_department.code
                }
            })
        return {
            'records': records,
            'total_records': len(records)
        }
