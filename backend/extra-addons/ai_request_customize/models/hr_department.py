from odoo import models, fields
from odoo.osv import expression


class HrDepartment(models.Model):
    _inherit = 'hr.department'

    approval_permission = fields.Boolean(string='Đơn vị phê duyệt', default=False)

    def _get_published_model_action(self):
        published_model_action = super(HrDepartment, self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
            'get_list_by_login_user',
            'get_list_all_level_by_login_user'
        ])
        return published_model_action

    def _get_val(self):
        return {
            'id': self.id,
            'code': self.code or '',
            'name': self.name or '',
            'name_parent': self.parent_id.name or '',
            'name_grand_parent': self.parent_id.parent_id.name or '',
        }

    def __get_domain_for_get_list(self, filter_conditions):
        department_domain = []

        request_type_id = filter_conditions.get('request_type_id', False)
        type_menu = filter_conditions.get('type_menu', False)
        service_ids = filter_conditions.get('service_ids', False)
        key_word = filter_conditions.get('key_word', False)
        approval_permission = filter_conditions.get('approval_permission', None)
        org_level = filter_conditions.get('org_level', False)

        if key_word:
            department_domain.extend(['|',
                                      '|',
                                      ('name_short', 'ilike', key_word),
                                      ('name', 'ilike', key_word),
                                      ('code', 'ilike', key_word)
                                      ])
        if request_type_id:
            request_type_obj = self.env['request.type'].sudo().search([('id', '=', request_type_id)])
            if type_menu == 'cms' and request_type_obj.undefined:
                department_domain.append(('org_level', '<', 7))
        if service_ids:
            department_domain.append(('service_ids', '=', service_ids))

        if org_level:
            department_domain.append(('org_level', '=', org_level))

        if approval_permission is not None:
            department_domain.append(('approval_permission', '=', bool(approval_permission)))
        return department_domain

    def get_list(self, filter_conditions, limit=20, page=1, sort='id desc'):
        domain = self.__get_domain_for_get_list(filter_conditions)

        offset = limit * (page - 1)
        records = self.search(domain, limit=limit, offset=offset, order=sort)
        data = [record._get_val() for record in records]

        total_record = self.search(domain, count=True)
        return {
            'records': data,
            'total_record': total_record
        }

    # def get_permission_departments_by_login_user_and_department(self):
    #     """
    #
    #     @return:
    #     """
    #     current_department = self.env.user.current_department_id
    #     leader_group = self.env.ref('sz2_servicedesk_customize.bas_group_leader')
    #     manager_group = self.env.ref('sz2_servicedesk_customize.bas_group_department_manager')
    #     expert_group = self.env.ref('sz2_servicedesk_customize.bas_group_expert')
    #
    #     departments = self.env['hr.department'].browse([])
    #     for group_department in self.env.user.group_department_ids.filtered(lambda r: r.department_id == current_department):
    #         if group_department.group_id._check_group_implied(leader_group):
    #             departments |= group_department.department_id + group_department.department_id.child_ids
    #         if group_department.group_id._check_group_implied(expert_group) \
    #                 or group_department.group_id._check_group_implied(manager_group):
    #             departments |= group_department.department_id
    #     return departments

    def get_permission_departments_by_login_user_and_department(self):
        """

        @return:
        """
        current_department = self.env.user.current_department_id
        permission_leader_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_access_child_department_request').id
        permission_manager_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_access_department_request').id
        permission_user_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id
        departments = self.env['hr.department'].browse([])

        for d_r in self.env.user.department_role_ids.filtered(lambda r: r.department_id == current_department):
            if permission_leader_id in d_r.role_id.permission_ids.ids:
                departments |= d_r.department_id + d_r.department_id.child_ids
            if permission_user_id in d_r.role_id.permission_ids.ids or permission_manager_id in d_r.role_id.permission_ids.ids:
                departments |= d_r.department_id
        return departments

    def get_list_by_login_user(self, filter_conditions, page=1, limit=None):
        departments = self.get_permission_departments_by_login_user_and_department()
        domain = [('id', 'in', departments.ids)]
        if filter_conditions:
            key_word = filter_conditions.get('keyword', False)
            if key_word:
                domain = expression.AND([domain, ['|', '|', ('name_short', 'ilike', key_word),
                                                  ('name', 'ilike', key_word),
                                                  ('code', 'ilike', key_word)]])
        offset = limit * (page - 1)
        records = self.search(domain, limit=limit, offset=offset)
        data = [record._get_val() for record in records]

        total_record = self.search(domain, count=True)
        return {
            'records': data,
            'total_record': total_record
        }

    # api for report 5 rating report
    # def get_permission_departments_all_level_by_login_user_and_department(self):
    #     """
    #
    #     @return:
    #     """
    #     current_department = self.env.user.user_department_id
    #     leader_group = self.env.ref('sz2_servicedesk_customize.bas_group_leader')
    #     manager_group = self.env.ref('sz2_servicedesk_customize.bas_group_department_manager')
    #     expert_group = self.env.ref('sz2_servicedesk_customize.bas_group_expert')
    #
    #     departments = self.env['hr.department'].browse([])
    #     for group_department in self.env.user.group_department_ids.filtered(lambda r: r.department_id == current_department):
    #         if group_department.group_id._check_group_implied(leader_group) or group_department.group_id._check_group_implied(manager_group):
    #             departments |= group_department.department_id._get_all_childs()
    #         if group_department.group_id._check_group_implied(expert_group):
    #             departments |= group_department.department_id
    #     return departments

    def get_permission_departments_all_level_by_login_user_and_department(self):
        """

        @return:
        """
        current_department = self.env.user.current_department_id
        permission_leader_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_access_child_department_request').id
        permission_manager_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_access_department_request').id
        permission_user_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id
        departments = self.env['hr.department'].browse([])
        for d_r in self.env.user.department_role_ids.filtered(lambda r: r.department_id == current_department):
            if permission_leader_id in d_r.role_id.permission_ids.ids or permission_manager_id in d_r.role_id.permission_ids.ids:
                departments |= d_r.department_id._get_all_childs()
            if permission_user_id in d_r.role_id.permission_ids.ids:
                departments |= d_r.department_id
        return departments

    def get_list_all_level_by_login_user(self, filter_conditions, page=1, limit=None):
        departments = self.get_permission_departments_all_level_by_login_user_and_department()
        domain = [('id', 'in', departments.ids)]
        if filter_conditions:
            key_word = filter_conditions.get('keyword', False)
            if key_word:
                domain = expression.AND([domain, ['|', '|', ('name_short', 'ilike', key_word),
                                                  ('name', 'ilike', key_word),
                                                  ('code', 'ilike', key_word)]])
        offset = limit * (page - 1)
        records = self.search(domain, limit=limit, offset=offset)
        data = [record._get_val() for record in records]

        total_record = self.search(domain, count=True)
        return {
            'records': data,
            'total_record': total_record
        }

    def _get_data_domain_dep_emp(self):
        departments = self.get_permission_departments_all_level_by_login_user_and_department()
        data = {}
        for dep in departments:
            data.update({
                dep.id: dep.get_user_in_dep(dep.id)
            })
        return data

    def get_user_in_dep(self, department_id):
        allowed_users = self.env['res.users']
        departments = self.env['hr.department'].sudo().search([
                ('id', '=', department_id)])
        permission_leader_id = self.env.ref(
            'sz2_servicedesk_customize.res_permissions_request_access_child_department_request').id
        permission_manager_id = self.env.ref(
            'sz2_servicedesk_customize.res_permissions_request_access_department_request').id
        permission_user_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id
        if permission_leader_id not in self.env.user.permission_ids.ids and permission_manager_id not in self.env.user.permission_ids.ids:
            if permission_user_id in self.env.user.permission_ids.ids:
                return [self.env.user.id]
        if departments:
            allowed_users |= self.env['res.user.department_roles'].search(
                [('department_id', 'in', departments.ids)]
            ).mapped('user_id')

        domain = [('active', '=', True), ('id', 'in', allowed_users.ids)]
        users = self.env['res.users'].search(domain)
        return users.ids
