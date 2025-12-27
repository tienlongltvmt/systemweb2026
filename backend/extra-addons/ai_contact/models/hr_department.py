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

    def get_contact_department_list(self, filter_conditions, limit=20, page=1, sort="name ASC", hierarchy=False):
        domain = []
        keyword = filter_conditions.get('keyword', False)
        org_level = filter_conditions.get('org_level', False)
        has_child = filter_conditions.get('has_child', None)
        from_kpi_assign = filter_conditions.get('from_kpi_assign', False)
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('code', 'ilike', keyword.strip())])
        if org_level:
            domain.extend([('org_level', '=', org_level)])
        if has_child is not None:
            if not has_child:
                domain.extend([('child_ids', '=', False)])
            else:
                domain.extend([('child_ids', '!=', False)])
        if from_kpi_assign:
            # lọc data cho màn Phân bổ chỉ tiêu cá nhân và giao việc chi tiết
            domain.extend([('org_level', '>=', 3)])
        offset = limit * (page - 1)

        data = []
        if not hierarchy:
            departments = self.search(domain, offset=offset, limit=limit, order=sort)
            total_record = self.search(domain, count=True)
            for department in departments:
                result = {}
                if department.parent_id:
                    if department.parent_id.parent_id:
                        result = {
                            "id": department.id or 0,
                            "name": department.name or '',
                            "code": department.code or '',
                            "name_short": department.name_short or '',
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
            last_page = total_record <= offset + limit
        else:
            # trường hợp hiển thị phòng ban dạng cây thì bỏ limit/phân trang data
            departments = self.search(domain, order=sort)
            total_record = len(departments)
            data = self._build_department_hierarchy(departments)
            last_page = True

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
        }