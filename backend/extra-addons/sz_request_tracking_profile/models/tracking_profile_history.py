from datetime import datetime, timedelta, date
from odoo import fields, api, models
from odoo.exceptions import MissingError
from odoo.tools.misc import get_lang


class TrackingProfileHistory(models.Model):
    _name = 'tracking.profile.history'
    _description = 'Tracking Profile History'
    _order = 'create_date desc'

    tracking_id = fields.Many2one('request.tracking.profile')
    create_date = fields.Datetime(string='Ngày tạo')
    create_uid = fields.Many2one('res.users', string='Người tạo')
    description = fields.Text(string='Nội dung')

    def _get_published_model_action(self):
        published_model_action = super(TrackingProfileHistory, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_tracking_history',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(TrackingProfileHistory, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_tracking_history': [
                'sz_request_tracking_profile.res_permissions_manage_list_request_tracking',
                'sz_user_roles.res_permissions_general_general',
                'sz2_servicedesk_customize.res_permissions_request_general',
            ],

        })
        return published_action_permissions

    def _get_info(self):
        self = self.with_context(lang='vi_VN')
        lang = get_lang(self.env)

        return {
            'id': self.id,
            'tracking_id': {
                'id': self.tracking_id.id,
                'name': self.tracking_id.name
            },
            'create_uid': {
                'id': self.create_uid.id,
                'name': self.create_uid.name,
                'login': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url()
            },
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            'description': self.description
        }

    def _get_domain_for_history(self, filter_conditions):
        domain = []
        if not 'tracking_id' in filter_conditions:
            raise MissingError(f"Chưa nhập mã yêu cầu kiểm tra hồ sơ!")
        search_tracking = self.env['request.tracking.profile'].search(
            [('id', '=', filter_conditions['tracking_id']), ('active', 'in', [True, False])], limit=1)
        if not search_tracking:
            raise MissingError(
                f"Không tồn tại lịch sử yêu cầu kiểm tra hồ sơ với ID {filter_conditions['tracking_id']}!")
        filter_by_tracking = ('tracking_id', '=', filter_conditions['tracking_id'])
        domain.append(filter_by_tracking)
        return domain

    def get_list_tracking_history(self, filter_conditions, limit=20, page=1, sort='create_date desc'):
        if not filter_conditions:
            filter_conditions = {}
        domain = self._get_domain_for_history(filter_conditions)
        # check thêm phân quyền logic
        # admin phân loại hồ sơ
        total_record = 0
        list_history = []
        if self.env.user.has_permission('sz_request_tracking_profile.res_permissions_manage_request_group'):
            histories = self.search(domain, limit=limit, order=sort, offset=limit*(page-1))
            total_record = self.search_count(domain)
            for history in histories:
                list_history.append(history._get_info())
        elif self.env.user.has_permission('sz_request_tracking_profile.res_permissions_approval_supervise_request'):
            histories = self.search(domain, limit=limit, order=sort, offset=limit*(page-1))
            for history in histories:
                if self.env.user.id in history.tracking_id.step_ids.mapped('approve_uid').ids:
                    list_history.append(history._get_info())
                    total_record += 1
        else:
            domain.append(('create_uid', '=', self.env.user.id))
            histories = self.search(domain, limit=limit, order=sort, offset=limit*(page-1))
            total_record = self.search_count(domain)
            for history in histories:
                list_history.append(history._get_info())
        return {
            'records': list_history,
            'total_record': total_record
        }

    def create_tracking_profile_history(self, tracking_id, description):
        create_log = self.env['tracking.profile.history'].create({
            'tracking_id': tracking_id,
            'description': description,
            'create_uid': self.env.user.id,
            'create_date': datetime.now()
        })
        return create_log.id

