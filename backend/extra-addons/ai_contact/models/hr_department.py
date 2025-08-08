from odoo import models, fields, api, _


class HrDepartment(models.Model):
    _inherit = "hr.department"
    _order = 'code'

    def _get_published_model_action(self):
        published_model_action = super(HrDepartment, self)._get_published_model_action()
        published_model_action.extend([
            'get_contact_department_list',
        ])
        return published_model_action

    def _build_department_hierarchy(self, departments):
        # build data thành dạng cha con
        dept_dict = {}
        for dept in departments:
            dept_dict[dept.id] = {
                'id': dept.id,
                'name': dept.name,
                'parent_id': dept.parent_id.id if dept.parent_id else None,
                'children': []
            }
        tree = []
        for dept in dept_dict.values():
            parent_id = dept['parent_id']
            if parent_id and parent_id in dept_dict:
                dept_dict[parent_id]['children'].append(dept)
            else:
                tree.append(dept)
        return tree

    def get_contact_department_list(self, filter_conditions, limit=20, page=1, sort=False, hierarchy=False):
        domain = []
        keyword = filter_conditions.get('keyword', False)
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('code', 'ilike', keyword.strip())])
        offset = limit * (page - 1)

        departments = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search(domain, count=True)

        data = []
        if not hierarchy:
            for department in departments:
                result = {}
                if department.parent_id:
                    if department.parent_id.parent_id:
                        result = {
                            "id": department.id or 0,
                            "name": department.name or '',
                            "code": department.code or '',
                            "parent_department": {
                                "id": department.parent_id.id or 0,
                                "name": department.parent_id.name or '',
                                "code": department.parent_id.code or ''
                            },
                            "grandparent_department": {
                                "id": department.parent_id.parent_id.id or 0,
                                "name": department.parent_id.parent_id.name or '',
                                "code": department.parent_id.parent_id.code or ''
                            }
                        }
                    else:
                        result = {
                            "id": department.id or 0,
                            "name": department.name or '',
                            "code": department.code or '',
                            "parent_department": {
                                "id": department.parent_id.id or 0,
                                "name": department.parent_id.name or '',
                                "code": department.parent_id.code or ''
                            },
                        }
                else:
                    result = {
                        "id": department.id or 0,
                        "name": department.name or '',
                        "code": department.code or ''
                    }
                data.append(result)
        else:
            data = self._build_department_hierarchy(departments)
        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
        }