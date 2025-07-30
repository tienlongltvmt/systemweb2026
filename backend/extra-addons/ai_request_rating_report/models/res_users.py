from odoo import models, fields, api


class ResUsers(models.Model):
    _inherit = 'res.users'

    rank_user_id = fields.Many2one('hr.employee.rank', related='employee_id.rank_id', store=True)

    def _get_published_model_action(self):
        published_model_action = super(ResUsers, self)._get_published_model_action()
        published_model_action.extend([
            'get_user_for_rating_report'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ResUsers, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_user_for_rating_report': ['ai_request_rating_report.res_permissions_report_rating_personal']
        })
        return published_action_permissions

    def get_user_for_rating_report(self, name=None, department_id=None, page=1, limit=20, sort='name'):
        """

        @param name:
        @param department_id:
        @param page:
        @param limit:
        @param sort:
        @return:
        """
        allowed_users = self.env['res.users']
        # Filter user by department
        if department_id:
            if isinstance(department_id, int):
                departments = self.env['hr.department'].sudo().search([
                    ('id', '=', department_id)])
            else:
                departments = department_id
            # roles = self.env.user.department_role_ids.filtered(lambda x: x.department_id.id == departments.id)
            permission_leader_id = self.env.ref(
                'sz2_servicedesk_customize.res_permissions_request_access_child_department_request').id
            permission_manager_id = self.env.ref(
                'sz2_servicedesk_customize.res_permissions_request_access_department_request').id
            permission_user_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id
            # for d_r in roles:
                # leader_group = self.env.ref('sz2_servicedesk_customize.bas_group_leader')
                # manager_group = self.env.ref('sz2_servicedesk_customize.bas_group_department_manager')
                # expert_group = self.env.ref('sz2_servicedesk_customize.bas_group_expert')
            if permission_leader_id not in self.env.user.permission_ids.ids and permission_manager_id not in self.env.user.permission_ids.ids:
                if permission_user_id in self.env.user.permission_ids.ids:
                    return {
                        'records': [{
                            'id': self.env.user.id,
                            'name': self.env.user.partner_id.name or '',
                            'department_id': self.env.user.department_id.id,
                            'department_name': self.env.user.department_id.name or '',
                            'department_code': self.env.user.department_id.code or '',
                            'work_email': self.env.user.employee_id.work_email or '',
                            'barcode': self.env.user.employee_id.barcode or ''
                        }],
                        'total_record': 1
                    }
                else:
                    raise PermissionError('Bạn chưa được phân quyền để xem báo cáo này! '
                                          'Cần tối thiểu quyền chuyên viên để xem báo cáo.')
                # if manager_group.id not in implied_groups.ids and leader_group.id not in implied_groups.ids:
                #     if expert_group.id in implied_groups.ids:
                #         return {
                #             'records': [{
                #                 'id': self.env.user.id,
                #                 'name': self.env.user.partner_id.name or '',
                #                 'department_id': self.env.user.department_id.id,
                #                 'department_name': self.env.user.department_id.name or '',
                #                 'department_code': self.env.user.department_id.code or '',
                #                 'work_email': self.env.user.employee_id.work_email or '',
                #                 'barcode': self.env.user.employee_id.barcode or ''
                #             }],
                #             'total_record': 1
                #         }
                #     else:
                #         raise PermissionError('Bạn chưa được phân quyền để xem báo cáo này! '
                #                               'Cần tối thiểu quyền chuyên viên để xem báo cáo.')
            # else:
            #     raise PermissionError(f'Bạn chưa được phần quyền cho [{departments.code}] {departments.name}'
            #                           f' trên hệ thống!')

        else:
            departments = self.env.user.get_user_departments_for_assignment()

        if departments:
            allowed_users |= self.env['res.user.department_roles'].search(
                [('department_id', 'in', departments.ids)]
            ).mapped('user_id')

        domain = [('active', '=', True), ('id', 'in', allowed_users.ids)]

        if name:
            domain.extend(['|', ('partner_id.name', 'ilike', name), '|', ('login', 'ilike', name),
                           ('partner_id.email', 'ilike', name)])

        users = self.env['res.users'].search(domain,
                                             offset=(limit and page) and ((page - 1) * limit) or None,
                                             limit=limit, order=sort)
        count = self.env['res.users'].search_count(domain)

        list_user = [{
            'id': u.id,
            'name': u.partner_id.name or '',
            'department_id': u.department_id.id,
            'department_name': u.department_id.name or '',
            'department_code': u.department_id.code or '',
            'work_email': u.employee_id.work_email or '',
            'barcode': u.employee_id.barcode or ''
        } for u in users]

        return_data = {
            'records': list_user,
            'total_record': count,
        }
        return return_data
