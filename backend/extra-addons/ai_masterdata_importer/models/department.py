from odoo import models, fields, api


class HrDepartment(models.Model):
    _inherit = "hr.department"

    def _get_model_action_permissions(self):
        published_action_permissions = super(HrDepartment, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_data_for_api': ['sz_user_roles.res_permissions_general_general'],

        })
        return published_action_permissions

    @api.model
    def get_data_for_api(self, json_value):
        filter_condition = json_value.get('filter_condition', False)
        limit = json_value.get('limit', 100)
        page = json_value.get('page', 1)
        get_user_department = json_value.get('get_user_department', False)
        department_id = json_value.get('department_id', False)
        keyword = filter_condition.get('keyword', False)

        if limit > 100:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Limit không được lớn hơn 100!'
            }
            return res

        domain = []
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])

        if get_user_department:
            domain.extend([
                           ('parent_id', 'child_of', [self.env.user.current_department_id.id]),
                           ])
        if department_id:
            domain.extend([
                           ('parent_id', 'child_of', [department_id])
                           ])

        offset = limit * (page - 1)

        departments = self.search(domain, limit=limit, offset=offset)

        list_department = []
        for department in departments:
            department_info = {
                'id': department.id,
                'name': department.name,
                'code': department.code,
                'name_short': department.name_short,
                'name_parent': department.parent_id.name,
                'name_grand_parent': department.parent_id.parent_id.name,
            }
            list_department.append(department_info)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'department_list': list_department
        }
        return res

    def get_parent_department(self, department):
        if department.org_level == 4:
            data = department
        else:
            parent_department = department.parent_id
            result = self.get_parent_department(parent_department)
            data = result
        return data

    def get_evaluation_of_departments(self, request_id, department_ids):
        if not request_id:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu param request_id!'
            }

        if not department_ids:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu param departments!'
            }
        domain = ['|', ('parent_id', '=', request_id), ('id', '=', request_id)]
        requests = self.env['request.request'].search(domain)

        department_dict = {}
        for request in requests:
            department = request.assign_department
            if not department:
                continue
            if department.org_level > 4:
                department = self.get_parent_department(department)

            if department not in department_dict.keys():
                department_dict[department] = []
            department_dict[department].append(request)

        list_data = []
        for department in department_dict.keys():
            if department.id in department_ids:
                record = department_dict[department][0]
                vals = {
                    "department_id": department.id,
                    "quality_of_work": record.quality_of_work,
                    "comment": record.comment,
                    "personal_attitude": record.personal_attitude,
                    "comment_attitude": record.comment_attitude,
                    "progress_rate": record.progress_rate
                }
                list_data.append(vals)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'data_list': list_data
        }
        return res
