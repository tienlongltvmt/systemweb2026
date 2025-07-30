from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression


class HrDepartment(models.Model):
    _inherit = "hr.department"

    def _get_published_model_action(self):
        published_model_action = super(HrDepartment, self)._get_published_model_action()
        published_model_action.extend([
            'get_permission_department_list',
        ])
        return published_model_action

    def get_permission_department_list(self, limit=20, page=1, filter_conditions={}):
        if filter_conditions is None:
            filter_conditions = {}
        domain = self.get_permission_department_domain()

        if not domain:
            raise ValidationError("Người dùng không có quyền xem công việc theo phòng ban!")

        if filter_conditions.get('keyword', False):
            domain = expression.AND([
                domain,
                ['|', ('name', 'ilike', filter_conditions['keyword']), ('code', 'ilike', filter_conditions['keyword'])]
            ])

        offset = limit * (page - 1)
        departments = self.search(domain, limit=limit, offset=offset)

        total_record = self.search(domain, count=True)

        data = []
        for department in departments:
            res = {
                'id': department.id,
                'name': department.name,
                'code': department.code,
                'name_short': department.name_short,
                'name_parent': department.parent_id.name,
                'name_grand_department': department.parent_id.parent_id.name,
            }
            data.append(res)

        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page
        }

    def get_permission_department_domain(self):
        domain = []

        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            department_ids = [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids
            domain = [('id', 'in', department_ids)]

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            domain = [('id', '=', self.env.user.current_department_id.id)]

        return domain
