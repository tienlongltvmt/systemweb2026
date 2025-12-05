from odoo import models, api


class RequestCategory(models.Model):
    _inherit = 'request.category'

    def _get_published_model_action(self):
        published_model_action = super(RequestCategory, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_for_kpi',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestCategory, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_for_kpi': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions


    @api.model
    def get_list_for_kpi(self, filter_conditions, sort='name asc'):
        # Lấy danh sách các Loại công việc được cấu hình trong Cấu hình tạo tờ trình
        category_ids = self.env['kpi.masterdata.create.request.rule'].search([]).category_id.ids
        domain = [('id', 'in', category_ids)]
        keyword = filter_conditions.get('keyword', False)
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('code', 'ilike', keyword.strip())])
        records = self.search(domain, order=sort)
        data = []
        for r in records:
            data.append({
                'id': r.id,
                'code': r.code,
                'name': r.name,
                'display_name': f'[{r.code}] {r.name}',
                'description': r.description,
                'from_active': r.from_active,
                'to_active': r.to_active
            })

        return data
