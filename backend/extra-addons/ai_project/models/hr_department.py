from odoo import models, fields, api, _
from odoo.osv import expression


class HrDepartment(models.Model):
    _inherit = "hr.department"

    def _get_published_model_action(self):
        published_model_action = super(HrDepartment, self)._get_published_model_action()
        published_model_action.extend([
            'get_department_list',
        ])
        return published_model_action

    def get_department_list(self, limit=20, page=1):
        domain = self.get_security_domain()
        offset = limit * (page - 1)
        departments = self.search(domain, limit=limit, offset=offset)
        total_record = self.search(domain, count=True)

        data = []
        for rec in departments:
            res = {
                'id': rec.id,
                'name': rec.name,
                'code': rec.code
            }
            data.append(res)

        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page
        }

    def get_security_domain(self):
        domain = [('id', 'in', self.env.user.department_role_ids.mapped('department_id.id'))]

        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            domain = expression.OR([domain, [
                ('id', 'in',
                 [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids)
            ]])

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request') or self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
            domain = expression.OR([domain, [
                ('id', '=', self.env.user.current_department_id.id)
            ]])

        return domain
