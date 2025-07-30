# Created by trananhdung on 12/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.osv import expression


class HrDepartment(models.Model):
    _inherit = 'hr.department'

    complete_name_org_4 = fields.Char(store=True, compute='_get_complete_name_org_4', string='Complete name org 4')

    def action_get_complete_name_org_4(self):
        departments = self.env['hr.department'].search(['|', ('active', '=', True), ('active', '=', False)], order='org_level')
        for department in departments:
            if department.parent_id and department.org_level > 4:
                department.complete_name_org_4 = '%s / %s' % (department.parent_id.complete_name_org_4, department.name)
            else:
                department.complete_name_org_4 = department.name


    @api.depends('name', 'parent_id.complete_name')
    def _get_complete_name_org_4(self):
        for department in self:
            if department.parent_id and department.org_level > 4:
                department.complete_name_org_4 = '%s / %s' % (department.parent_id.complete_name_org_4, department.name)
            else:
                department.complete_name_org_4 = department.name

    def _get_published_model_action(self):
        published_model_action = super(HrDepartment, self)._get_published_model_action()
        published_model_action.extend([
            'get_internal_request_types',
            'get_parent_departments_by_category'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(HrDepartment, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_internal_request_types': ['sz_voc.res_permissions_voc_assess_assessment'],
            'get_parent_departments_by_category': ['sz_voc.res_permissions_voc_assess_assessment']
        })
        return published_action_permissions

    # def get_internal_request_types(self, keyword=None, limit=20, page=1, sort='code asc'):
    #     """
    #     API function:
    #     /api/v2/common/hr.department/get_internal_request_types
    #     @param keyword:
    #     @param limit:
    #     @param page:
    #     @param sort:
    #     @return:
    #     """
    #     self.ensure_one()
    #     service_ids = self.service_ids
    #     #[BE] Lọc dịch vụ nội bộ ở cấp nhỏ nhất.
    #     domain = [('id', 'in', service_ids.mapped('request_type_ids').ids), ('child_ids', '=', False), ('is_service_desk', '=', True)]
    #     if keyword is not None:
    #         if not isinstance(keyword, str):
    #             raise ValueError(_('Keyword for searching request type must be string!'))
    #         domain = expression.AND([domain, ['|', '|', '|', ('name', 'ilike', keyword), ('code', 'ilike', keyword), ('name_service', 'ilike', keyword), ('code_service', 'ilike', keyword)]])
    #
    #     types = self.env['request.type'].search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
    #     count = self.env['request.type'].search_count(domain)
    #     return {
    #         'records': [t._get_general_info() for t in types],
    #         'total_records': count
    #     }

    def get_internal_request_types(self, keyword=None, limit=20, page=1, sort='code asc'):
        """
        API function:
        /api/v2/common/hr.department/get_internal_request_types
        @param keyword:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        self.ensure_one()
        service_ids = self.service_ids
        #[BE] Lọc dịch vụ nội bộ ở cấp nhỏ nhất.
        domain = [
            ('department_id', '=', self.id)
        ]
        if keyword is not None:
            if not isinstance(keyword, str):
                raise ValueError(_('Keyword for searching request type must be string!'))
            domain = expression.AND([domain, ['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)]])

        types = self.env['hr.department.service'].search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.env['hr.department.service'].search_count(domain)
        return {
            'records': [t._get_general_info() for t in types],
            'total_records': count
        }

    def get_parent_departments_by_category(self, category, keyword=None, limit=20, page=1, sort='name'):
        """

        @param category:
        @param keyword:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        domain = []
        if category == '1':
            domain = [('org_level', '=', 3)]

        if keyword:
            if not isinstance(keyword, str):
                raise ValueError(_('Keyword for searching department must be string'))
            domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])

        departments = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)
        return {
            'records': [d._get_general_info() for d in departments],
            'total_records': count
        }

    def _get_general_info(self):
        """

        @return:
        """
        self.ensure_one()
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'parent_id': {
                'id': self.parent_id.id,
                'name': self.parent_id.name,
                'code': self.parent_id.code,
            }
        }
