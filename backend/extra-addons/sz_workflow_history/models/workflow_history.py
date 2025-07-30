from odoo import fields, models, api
from odoo.exceptions import MissingError, ValidationError
from datetime import datetime


class SystemZWorkflowHistory(models.Model):
    _name = 'workflow.history'
    _description = 'Workflow History'
    _order = 'create_date desc'

    kind_line_id = fields.Many2one('request.kind.line', string='Workflow')
    description = fields.Text(string='Description')
    user_id = fields.Many2one('res.users', string='User')
    action_date = fields.Datetime(string='Action date')

    def _get_published_model_action(self):
        published_model_action = super(SystemZWorkflowHistory, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_wkf_history'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(SystemZWorkflowHistory, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_wkf_history': ['ai_masterdata_importer.res_permissions_masterdata_workflow',
                                     'ai_masterdata_importer.res_permissions_master_data_view',
                                     'ai_masterdata_importer.res_permissions_master_data_view_all']
        })
        return published_action_permissions

    def _get_info(self):
        return {
            'id': self.id,
            'kind_line_id': self.kind_line_id.id,
            'user_id': {
                'id': self.user_id.id,
                'name': self.user_id.name,
                'login': self.user_id.login,
                'avatar': self.user_id.get_avatar_url()
            },
            'action_date': self.action_date,
            'description': self.description
        }

    def _prepare_domain_for_wkf_history(self, filter_conditions):
        """

        @param filter_conditions:
        @return:
        """
        domain = []
        if 'kind_line_id' in filter_conditions:
            domain.append(('kind_line_id', '=', filter_conditions['kind_line_id']))
        if 'description' in filter_conditions:
            domain.append(('description', 'ilike', filter_conditions['description']))
        if 'user_id' in filter_conditions:
            domain.append(('user_id', '=', filter_conditions['user_id']))
        return domain

    def get_list_wkf_history(self, filter_conditions=None, limit=20, page=1, sort='create_date desc'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}
        domain = self._prepare_domain_for_wkf_history(filter_conditions)
        histories = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count_history = self.search_count(domain)
        records = []
        for history in histories:
            records.append(history._get_info())

        return {
            'records': records,
            'total_record': count_history
        }

    def create_history_wkf(self, wkf_id, description):
        return self.create({
            'kind_line_id': wkf_id,
            'user_id': self.env.user.id,
            'action_date': datetime.now(),
            'description': description
        })
