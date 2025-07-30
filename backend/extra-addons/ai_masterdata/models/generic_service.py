from odoo import models, fields, api, _
from odoo.osv import expression
# from odoo.addons.ai_common_api.models.base import has_authorize
from odoo.addons.ai_common_api.models.base import has_role_permission


class GenericService(models.Model):
    _inherit = 'generic.service'

    user_ids = fields.Many2many('res.users', 'generic_service_res_users_relation', 'service_id', 'user_id',
                                string='Nhân viên')
    is_service_desk = fields.Boolean(string='Is service desk', default=False)

    def _get_published_model_action(self):
        published_model_action = super(GenericService, self)._get_published_model_action()
        published_model_action.extend([
            'get_config_service_master_data'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(GenericService, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_config_service_master_data': ['ai_masterdata_importer.res_permissions_master_data_view_all',
                                               'ai_masterdata_importer.res_permissions_master_data_view',
                                               'ai_masterdata_importer.res_permissions_masterdata_request_type']
        })
        return published_action_permissions

    def _prepare_domain_from_filter_conditions(self, filter_conditions):
        domain = []
        keyword = filter_conditions.get('keyword', False)
        if keyword:
            domain = expression.AND([
                domain,
                ['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)]
            ])
        return domain

    # @has_role_permission('ai_masterdata_importer.res_permissions_master_data_view_all')
    def get_config_service_master_data(self, filter_conditions, page, limit):
        domain = self._prepare_domain_from_filter_conditions(filter_conditions)
        permission_service_ids = self.env.user.service_ids
        domain = expression.AND([
            domain,
            [('id', 'in', permission_service_ids.ids)]
        ])

        offset = limit * (page - 1)
        service_ids = self.search(domain, limit=limit, offset=offset, order='code')
        total_record = self.search(domain, count=True)
        data = []
        for service in service_ids:
            val = {
                'id': service.id,
                'code': service.code,
                'name': service.name,
                'undefined': service.undefined
            }
            data.append(val)

        return {
            'records': data,
            'total_record': total_record
        }
