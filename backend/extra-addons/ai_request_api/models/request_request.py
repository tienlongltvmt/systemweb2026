import math

from odoo.osv import expression
from odoo.exceptions import AccessError, ValidationError, MissingError
import base64
import json
from odoo import fields, models, api, _
from odoo.tools.mail import is_html_empty
from odoo.http import request

from datetime import datetime, timedelta, date
import calendar
from collections import OrderedDict
from odoo.tools.misc import get_lang
from dateutil.relativedelta import relativedelta
from odoo.tools import ormcache
import logging
import time

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = ['request.request', 'request.report']
    _name = 'request.request'

    action_change_status_ids = fields.One2many(comodel_name='action.change.status.request',
                                               inverse_name='action_request_id',
                                               ondelete='cascade')

    flag_closed_change_status = fields.Selection([
        ('approved_request_request', 'Approved Request'),
        ('refuse_request_request', 'Refuse Request'),
        ('save_request_request', 'Save Request'),
        ('refuse_after_approved_request_request', 'Refuse After Approved Request'),
        ('closed', 'Closed')],
        default="closed")

    def _allow_fields_update(self):
        res = super(RequestRequest, self)._allow_fields_update()
        allow_fields_update = ['type_id', 'category_id', 'attribute_ids', 'attribute_value_ids', 'default_impact',
                               'default_urgency', 'short_name', 'name_request', 'request_text', 'partner_name',
                               'contract_department_sign', 'fund_reason', 'fund_reason_id', 'note', 'type_undefined',
                               'user_id', 'deadline_date', 'assign_department', 'request_password']
        res.extend(allow_fields_update)
        return res

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'get_data_for_list_api',
            'get_data_for_homepage',
            'get_data_for_parent_request',
            'get_data_for_detail_api',
            'reset_request_password',
            'check_request_creator',
            'has_workflow',
            'preview_request_workflow_steps',
            'get_returned_requests',
            'get_request_short_detail',
            'export_request_processing_info',
            'export_request_report',
            'action_make_private',
            'action_un_private',
            'get_list_users_hashtag',
            'pin_request_request',
            'action_change_status_request_request',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_data_for_list_api': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_data_for_homepage': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_data_for_parent_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'update_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_data_for_detail_api': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'reset_request_password': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'check_request_creator': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_returned_requests': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'has_workflow': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'preview_request_workflow_steps': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_short_detail': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'export_request_processing_info': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'export_request_report': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_make_private': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_un_private': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'pin_request_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_change_status_request_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    def get_data_for_homepage(self):
        # tổng SL công việc
        all_request_domain = [('user_id', '=', self.env.user.id)]
        all_request = self.env['request.request'].search_count(all_request_domain)

        # tổng SL công việc quá hạn => chưa đóng, ko phải hủy và deadline < hiện tại
        now = fields.datetime.now()
        overdue_task_domain = [('user_id', '=', self.env.user.id), ('closed', '=', False),
                               ('flag_cancel', '=', False), ('deadline_date', '<', datetime.utcnow())]
        overdue_task_count = self.env['request.request'].search_count(overdue_task_domain)

        # tổng SL công việc đến hạn: chưa đóng, ko phải hủy và deadline trong ngày hôm nay và deadline > hiện tại
        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        to_date = now.replace(hour=0, minute=0, second=0, microsecond=0) + relativedelta(days=1) - diff_tz
        due_task_domain = [('user_id', '=', self.env.user.id), ('closed', '=', False), ('flag_cancel', '=', False),
                           ('deadline_date', '<', to_date), ('deadline_date', '>', datetime.utcnow())]
        due_task_count = self.env['request.request'].search_count(due_task_domain)

        return {
            'data': {
                'all_request': all_request,
                'due_task_count': due_task_count,
                'overdue_task_count': overdue_task_count,
            }
        }

    def action_make_private(self):
        self.ensure_one()
        self._check_request_security('action_make_private')
        return self.write({'is_private': True})

    def action_un_private(self):
        self.ensure_one()
        self._check_request_security('action_un_private')
        return self.write({'is_private': False})

    def _check_reject_root(self):
        """
        To check whether need to reject root request or not
        """
        root_request = self.root_request_id
        last_approval_request = root_request.get_last_approval_request()
        return last_approval_request.id == self.id

    def _check_closable(self):
        """
        Check parent can be closed if all child is closed except fund advance request
        @return:
        """
        last_approval_request = self.root_request_id.get_last_approval_request()
        if last_approval_request.status == 'closed':
            return True

        return not self.child_ids.ids or all(self.child_ids.filtered(
            lambda x: not (
                        not x.wkf_request and x.flag_cancel) and not x.category_id.fund_advance_approval and not x.bypass_rejection
        ).mapped('stage_id').mapped('closed'))

    def _get_domain_for_private_request(self):
        return [
            '|', '&',
            ('is_private', '=', False),
            '|', ('parent_id', '=', False),
            '|', ('parent_id.is_private', '=', False), ('parent_id.user_id', '=', self.env.user.id),
            ('user_id', '=', self.env.user.id)
        ]

    def is_protected_action_reason(self):
        """

        @return:
        """
        return False

    def _get_common_domain(self, active_request=True):
        """

        @return:
        """
        user_id = self.env.uid
        if 'active_request' in self.env.context:
            active_request = self.env.context.get('active_request')
        common_domain = [
            '|',
            ('create_uid', '=', user_id),
            ('s_user_id', '=', user_id)]
        if active_request:
            common_domain = expression.OR([
                common_domain,
                ['&', ('user_id', '=', user_id), ('active_to_noti', '=', True)]
            ])
        else:
            common_domain = expression.OR([
                common_domain,
                [('user_id', '=', user_id)]
            ])

        #   Comment tam thoi de phuc vu production do lam giam hieu nang ma khong ai dung 05/05/2023
        # common_domain = expression.AND([
        #     common_domain,
        #     self._get_domain_for_private_request()
        # ])

        return common_domain

    def _add_public_rule(self, request_domain):
        domain = [('active_to_noti', '=', True), '|', ('public', '=', True), ('user_id', '=', False)]

        user = self.env.user
        department_ids = [user.current_department_id.id]
        # current_group = current_user.get_current_group()
        # all_implied_group_ids = current_group._get_implied_groups().ids
        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
        # if self.env.ref('sz2_servicedesk_customize.bas_group_leader').id in all_implied_group_ids:
            _logger.info('add_department_rule user_id: %s has permission REQUEST_ACCESS_DEPARTMENT_REQUEST', user.id)
            # department_ids += self.env.user.current_department_id.child_ids.ids
            department_ids += self.env.user.current_department_id.child_ids.ids
        domain = expression.AND([domain, [('assign_department', 'in', department_ids)]])

        #   Tam thoi comment de danh gia xem xet lai yeu cau
        # domain = expression.OR([domain, [('user_id', '=', user.id)]])
        _logger.info('_add_public_rule department_ids: %s', department_ids)
        domain_employee_parent = self.get_domain_user_employee_parent_to_current_user(user.id)
        if domain_employee_parent:
            domain = expression.OR([domain, domain_employee_parent])

        return expression.AND([request_domain, domain])

    @api.model
    def add_department_rule(self, request_domain):
        """

        @param request_domain:
        @return:
        """
        domain = self._get_common_domain()
        # current_group = self.env.user.get_current_group()
        # all_implied_group_ids = current_group._get_implied_groups().ids
        user_id = self.env.uid

        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
        # if self.env.ref('sz2_servicedesk_customize.bas_group_leader').id in all_implied_group_ids:
            _logger.info('add_department_rule user_id: %s has permission REQUEST_ACCESS_CHILD_DEPARTMENT_REQUEST', user_id)
            department_ids = [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids
            domain = expression.OR([domain, [('assign_department', 'in', department_ids)]])

            project_domain = ['|', '|', '|', '|',
                              ('department_id', 'in', department_ids),
                              ('member_user_ids', 'in', user_id),
                              ('create_uid', '=', user_id),
                              ('manager_id', '=', user_id),
                              ('director_id', '=', user_id),
                              ]
            project_ids = self.env['bas.project.management'].search(project_domain).ids
        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            # elif self.env.ref('sz2_servicedesk_customize.bas_group_department_manager').id in all_implied_group_ids:
            _logger.info('add_department_rule user_id: %s has permission REQUEST_ACCESS_DEPARTMENT_REQUEST', user_id)
            domain = expression.OR([domain, [('assign_department', '=', self.env.user.current_department_id.id)]])
            project_domain = ['|', '|', '|', '|',
                              ('department_id', '=', self.env.user.current_department_id.id),
                              ('member_user_ids', 'in', user_id),
                              ('create_uid', '=', user_id),
                              ('manager_id', '=', user_id),
                              ('director_id', '=', user_id),
                              ]
            project_ids = self.env['bas.project.management'].search(project_domain).ids

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
            # elif self.env.ref('sz2_servicedesk_customize.bas_group_expert').id in all_implied_group_ids:
            _logger.info('add_department_rule user_id: %s has permission REQUEST_GENERAL', user_id)
            project_domain = ['|', '|', '|',
                              ('member_user_ids', 'in', user_id),
                              ('create_uid', '=', user_id),
                              ('manager_id', '=', user_id),
                              ('director_id', '=', user_id),
                              ]
            project_ids = self.env['bas.project.management'].search(project_domain).ids

        else:
            _logger.info('add_department_rule user_id: %s does not have authorize', user_id)
            domain = [('id', '=', False)]
            project_ids = []

        domain = expression.OR([
            domain, [('project_management_id', 'in', project_ids)]])

        _logger.info('add_department_rule user_id: %s, request_domain: %s, domain: %s', user_id, request_domain, domain)

        #   lấy ra danh sách các user nhân viên có parent_id là current_user_id
        domain_employee_parent = self.get_domain_user_employee_parent_to_current_user(user_id)
        if domain_employee_parent:
            domain = expression.OR([domain, domain_employee_parent])

        return expression.AND([request_domain, domain])

    def _validate_params_for_list(self, filter_conditions):
        """

        @param filter_conditions:
        @return:
        """
        # Check type params
        int_params = ['user_id', 'create_uid', 'category_id', 'project_id', 'schedule_id', 'request_type_id',
                      'request_category_id']
        str_params = ['type', 'default_impact', 'default_urgency', 'over_deadline', 'keyword', 'task_type']
        array_params = ['create_date', 'deadline_date', 'assign_department_ids', 'author_department_ids',
                        'attribute_ids', 'status']
        bool_params = ['group_parent', 'public']
        for a in int_params:
            if a in filter_conditions:
                param_value = filter_conditions[a]
                if isinstance(param_value, list):  # Handle list specifically
                    converted_list = []
                    for item in param_value:
                        try:
                            converted_list.append(int(item))
                        except ValueError:
                            raise ValueError(
                                _("Mỗi phần tử của tham số {0} trong danh sách phải là số nguyên có thể chuyển đổi, nhận được '{1}'.").format(
                                    a, item))
                    filter_conditions[a] = converted_list
                else:
                    try:
                        filter_conditions[a] = int(param_value)
                    except ValueError:
                        raise ValueError(
                            _("Tham số {0} phải là kiểu int hoặc string có thể chuyển đổi thành int, nhận được: {1}").format(
                                a, param_value))

        for b in str_params:
            if b in filter_conditions:
                if not isinstance(filter_conditions[b], str):
                    raise TypeError(_("Tham số %s truyền vào phải là kiểu str!") % (b))
        for c in array_params:
            if c in filter_conditions:
                if not isinstance(filter_conditions[c], list):
                    raise TypeError(_("Tham số %s truyền vào phải là kiểu Array!") % (c))
        for d in bool_params:
            if d in filter_conditions:
                if not isinstance(filter_conditions[d], bool):
                    raise TypeError(_("Tham số %s truyền vào phải là kiểu Boolean!") % (d))

    def _prepare_domain_for_list_request(self, domain=None, filter_conditions=None):
        """

        @param domain:
        @param filter_conditions:
        @return:
        """
        if domain is None:
            domain = []
        if filter_conditions is None:
            filter_conditions = {}
        # redirect_summary = filter_conditions.get('redirectSummary', False)
        # if redirect_summary:
        #     return [('id', 'in', filter_conditions.get('request_ids', []))]

            #   lấy ra danh sách các user nhân viên có parent_id là current_user_id
            domain_employee_parent = self.get_domain_user_employee_parent_to_current_user(self.env.user.id)
            if domain_employee_parent:
                domain = expression.AND([domain, domain_employee_parent])

        category_id = filter_conditions.get('category_id', False)
        if category_id and category_id != 0:
            domain = expression.AND([domain, [('category_id', '=', category_id)]])
        category_ids = filter_conditions.get('category_ids', [])
        if category_ids:
            domain = expression.AND([domain, [('category_id', 'in', category_ids)]])

        user_id = filter_conditions.get('user_id', False)
        if user_id and user_id != 0:
            domain = expression.AND([domain, [('user_id', '=', user_id)]])

        if 'request_ids' in filter_conditions.keys():
            request_ids = filter_conditions.get('request_ids', [])
            domain = expression.AND([domain, [('id', 'in', request_ids)]])
        if 'service_ids' in filter_conditions.keys():
            service_ids = filter_conditions.get('service_ids', [])
            domain = expression.AND([domain, [('service_id', 'in', service_ids)]])

        r_type = filter_conditions.get('type', False)
        if r_type:
            # Lọc theo display_type (SUAP-1201)
            domain = expression.AND([domain, [('display_type', '=', r_type)]])

        task_type = filter_conditions.get('task_type', False)
        # Giao task: Người thực hiện ko phải mình và (Là người tạo + ko phải trình hộ hoặc công việc do mình là người chủ trì)
        # Nhận task: Người thực hiện là mình
        # Khác: Không phải giao + ko phải nhận
        if task_type:
            if task_type == 'created':
                domain = expression.AND([domain, [('user_id', '!=', self.env.user.id)]])
                domain = expression.AND([domain, ['|',
                                                  '&', ('s_user_id', '=', self.env.user.id), ('s_user_id', '!=', False),
                                                  '&', ('create_uid', '=', self.env.user.id),
                                                  ('s_user_id', '=', False)]])
            elif task_type == 'received':
                domain = expression.AND([domain, [('user_id', '=', self.env.user.id)]])
            elif task_type == 'other':
                domain = expression.AND([domain, [
                    '!',
                    '|',
                    '&', ('s_user_id', '=', self.env.user.id),
                    ('s_user_id', '!=', False),
                    '&', ('create_uid', '=', self.env.user.id),
                    ('s_user_id', '=', False)
                ]])
                domain = expression.AND(
                    [domain, ['!', ('user_id', '=', self.env.user.id)]])

        over_deadline = filter_conditions.get('over_deadline', False)
        if over_deadline:
            now = fields.datetime.now()
            if over_deadline == 'all':
                pass
            elif over_deadline == '1':
                domain = expression.AND([domain, [('deadline_date', '<=', now)]])
            elif over_deadline == '0':
                domain = expression.AND([domain, [('deadline_date', '>', now)]])

        create_uid = filter_conditions.get('create_uid', False)
        if create_uid:
            domain = expression.AND([domain, ['|',
                                              '&', ('s_user_id', '=', create_uid), ('s_user_id', '!=', False),
                                              '&', ('create_uid', '=', create_uid), ('s_user_id', '=', False)]])

        assign_department_ids = filter_conditions.get('assign_department_ids', False)
        if assign_department_ids:
            if isinstance(assign_department_ids, int):
                assign_department_ids = [assign_department_ids]
            domain = expression.AND([domain, ['&', ('assign_department', 'in', assign_department_ids),
                                              '|', ('is_leaf', '=', True), ('parent_id', '=', False)]])

        author_department_ids = filter_conditions.get('author_department_ids', False)
        if author_department_ids:
            if isinstance(author_department_ids, int):
                author_department_ids = [author_department_ids]
            domain = expression.AND([domain, ['&',
                                              '|',
                                              ('partner_department_id', 'in', author_department_ids),
                                              '&',
                                              ('author_department_id', 'in', author_department_ids),
                                              ('partner_department_id', '=', False),
                                              '|', ('is_leaf', '=', True), ('parent_id', '=', False)]])

        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        create_date = filter_conditions.get('create_date', False)
        if create_date:
            if len(create_date) == 1:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                domain = expression.AND([domain, [('create_date', '>=', from_date)]])
            elif len(create_date) >= 2:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(create_date[1], '%Y-%m-%d') + relativedelta(days=1) - diff_tz
                domain = expression.AND(
                    [domain, ['&', ('create_date', '>=', from_date), ('create_date', '<', to_date)]])

        deadline_date = filter_conditions.get('deadline_date', False)
        if deadline_date:
            if len(deadline_date) == 1:
                from_date = datetime.strptime(deadline_date[0], '%Y-%m-%d') - diff_tz
                domain = expression.AND([domain, [('deadline_date', '>=', from_date)]])
            elif len(deadline_date) >= 2:
                from_date = datetime.strptime(deadline_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(deadline_date[1], '%Y-%m-%d') + relativedelta(days=1) - diff_tz
                domain = expression.AND([domain, ['&',
                                                  ('deadline_date', '>=', from_date),
                                                  ('deadline_date', '<', to_date)]])

        default_impact = filter_conditions.get('default_impact', False)
        if default_impact and default_impact.strip() != '':
            domain = expression.AND([domain, [('default_impact', '=', default_impact.strip())]])

        default_urgency = filter_conditions.get('default_urgency', False)
        if default_urgency and default_urgency.strip() != '':
            domain = expression.AND([domain, [('default_urgency', '=', default_urgency.strip())]])

        status = filter_conditions.get('status', [])
        domain_status = []
        for s in status:
            if s == 'draft':
                if len(domain_status) == 0:
                    domain_status = ['&', '&', '&',
                                     ('status', '=', 'started'),
                                     ('parent_id', '=', False),
                                     ('create_uid', '=', self.env.user.id),
                                     ('type', '=', 'cms')]
                else:
                    domain_status = expression.OR([domain_status, ['&', '&', '&',
                                                                   ('status', '=', 'started'),
                                                                   ('parent_id', '=', False),
                                                                   ('create_uid', '=', self.env.user.id),
                                                                   ('type', '=', 'cms')]])
            elif s == 'need_receive':
                if len(domain_status) == 0:
                    domain_status = ['&', '&',
                                     ('status', '=', 'started'),
                                     ('user_id', '=', self.env.user.id),
                                     ('active_to_noti', '=', True),
                                     ('is_leaf', '=', True)]
                else:
                    domain_status = expression.OR([domain_status, ['&', '&',
                                                                   ('status', '=', 'started'),
                                                                   ('user_id', '=', self.env.user.id),
                                                                   ('active_to_noti', '=', True),
                                                                   ('is_leaf', '=', True)]])
            elif s == 'started':
                if len(domain_status) == 0:
                    domain_status = ['&', '&',
                                     ('status', '=', 'started'),
                                     ('user_id', '!=', self.env.user.id),
                                     '|',
                                     ('parent_id', '!=', False),
                                     ('type', '!=', 'cms')]
                else:
                    domain_status = expression.OR([domain_status, ['&', '&',
                                                                   ('status', '=', 'started'),
                                                                   ('user_id', '!=', self.env.user.id),
                                                                   '|',
                                                                   ('parent_id', '!=', False),
                                                                   ('type', '!=', 'cms')]])
            elif s == 'approved_request_request':
                domain_status = expression.OR(
                    [domain_status, [('flag_closed_change_status', '=', 'approved_request_request')]])
            elif s == 'refuse_request_request':
                domain_status = expression.OR(
                    [domain_status, [('flag_closed_change_status', '=', 'refuse_request_request')]])
            elif s == 'save_request_request':
                domain_status = expression.OR(
                    [domain_status, [('flag_closed_change_status', '=', 'save_request_request')]])
            elif s == 'refuse_after_approved_request_request':
                domain_status = expression.OR(
                    [domain_status, [('flag_closed_change_status', '=', 'refuse_after_approved_request_request')]])
            else:
                if len(domain_status) == 0:
                    domain_status = [('status', '=', s)]
                else:
                    domain_status = expression.OR([domain_status, [('status', '=', s)]])

        domain = expression.AND([domain, domain_status])

        project_id = filter_conditions.get('project_id', False)
        if project_id:
            domain = expression.AND([domain, [('project_id', 'in', project_id)]])

        project_management_id = filter_conditions.get('project_management_id', False)
        if project_management_id and project_management_id != 0:
            domain = expression.AND([domain, [('project_management_id', '=', project_management_id)]])

        request_schedule_id = filter_conditions.get('schedule_id', False)
        if request_schedule_id:
            domain = expression.AND([domain, [('schedule_id', '=', request_schedule_id)]])

        request_type_id = filter_conditions.get('request_type_id', False)
        if request_type_id:
            domain = expression.AND([domain, [('type_id', '=', request_type_id)]])

        request_category_id = filter_conditions.get('request_category_id', False)
        if request_category_id:
            domain = expression.AND([domain, [('category_id', '=', request_category_id)]])

        attribute_value_ids = filter_conditions.get('attribute_value_ids', False)
        if attribute_value_ids:
            attribute_ids = filter_conditions.get('attribute_ids', False)
            # Filter request has at least one attribute value id in list attribute_value_ids
            if len(attribute_ids) > 1:
                for i in range(0, len(attribute_ids) - 1):
                    domain.append('&')
            for i in range(0, len(attribute_ids)):
                domain.append('&')
                domain.append(('attribute_ids', 'in', [attribute_ids[i]]))
                domain.append(('attribute_value_ids', 'in', [attribute_value_ids[i]]))

        is_leader_direction = filter_conditions.get('is_leader_direction', None)
        if is_leader_direction is not None:
            domain = expression.AND([domain, [('is_leader_direction', '=', is_leader_direction)]])

        unassign = filter_conditions.get('unassign', None)
        if unassign is not None:
            if unassign:
                domain = expression.AND([domain, [('user_id', '=', False)]])
            else:
                domain = expression.AND([domain, [('user_id', '!=', False)]])
        kpi_record_type = filter_conditions.get('kpi_record_type', [])
        kpi_record_search_text = filter_conditions.get('kpi_record_search_text', None)
        yearly_period_id = filter_conditions.get('yearly_period_id', False)
        monthly_period_ids = filter_conditions.get('monthly_period_ids', [])
        if len(kpi_record_type) > 0:
            kpi_record_domain = []
            if 'objective' in kpi_record_type:
                kpi_record_domain = expression.OR([kpi_record_domain, [('kpi_objective_year_main_id', '!=', False)]])
            if 'plan' in kpi_record_type:
                kpi_record_domain = expression.OR([kpi_record_domain, [('kpi_plan_id', '!=', False)]])
            if 'assign' in kpi_record_type:
                kpi_record_domain = expression.OR([kpi_record_domain, [('kpi_assign_id', '!=', False)]])
            if len(kpi_record_domain) > 0:
                domain = expression.AND([domain, kpi_record_domain])
        if monthly_period_ids:
            domain = expression.AND([domain, ['|',
                                              ('kpi_plan_id.monthly_period_id',
                                               'in', monthly_period_ids),
                                              ('kpi_assign_id.monthly_period_id',
                                               'in', monthly_period_ids)]])
        if yearly_period_id:
            domain = expression.AND([domain, ['|', '|',
                                              ('kpi_plan_id.monthly_period_id.yearly_period_id',
                                               '=', yearly_period_id),
                                              ('kpi_objective_year_main_id.yearly_period_id',
                                               '=', yearly_period_id),
                                              ('kpi_assign_id.monthly_period_id.yearly_period_id',
                                               '=', yearly_period_id)]])
        if kpi_record_search_text:
            domain = expression.AND([domain, ['|', '|', '|', '|', '|', '|', '|', '|',
                                              ('root_request_id.kpi_objective_year_main_id.name',
                                               'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_objective_year_main_id.code',
                                               'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_objective_year_main_id.version',
                                               'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_plan_id.name', 'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_plan_id.code', 'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_plan_id.version', 'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_assign_id.version', 'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_assign_id.code', 'ilike',
                                               kpi_record_search_text.strip()),
                                              ('root_request_id.kpi_assign_id.name', 'ilike',
                                               kpi_record_search_text.strip())]])

        return domain

    def get_domain_user_employee_parent_to_current_user(self, user_id):
        #   get ra ds cac user cua nhan vien co quan ly truc tiep la user dang login
        domain = []
        obj_employee = self.env['hr.employee']
        emp_user = obj_employee.search([('user_id', '=', user_id)])
        if emp_user:
            list_user = obj_employee.search([('parent_id', '=', emp_user.id)]).mapped('user_id')
            if list_user:
                #   tìm tất cả các record của user tạo or trực tiếp tham gia
                domain = ['|', '|', '|',
                          '&', ('s_user_id', 'in', list_user.ids), ('s_user_id', '!=', False),
                          '&', ('create_uid', 'in', list_user.ids), ('s_user_id', '=', False),
                          ('user_id', 'in', list_user.ids),
                          ('personal_responsible_id', 'in', list_user.ids),
                          ]
        return domain

    def get_data_for_list_api(self, filter_conditions=None, filter_statistic=None, page=1, limit=20, sort='id desc',
                              sort_by='id desc', received_over_due=False, rq_not_done_urgency=False,
                              rq_not_done_not_urgency=False,
                              view_type='web'):
        """
        ex:
            filter_conditions: {
                "task_type": string #Tính chất, (Nhận việc, giao việc) ('received', 'created')
                "type": string #Loại công việc,
                "default_impact": string #Mức độ quan trọng,
                "default_urgency": string #Mức độ ưu tiên,
                "status": [string, string, ...]  #Trạng thái,
                "over_deadline": string #Tình trạng, (all, quá hạn, chưa đến hạn) ('all', '1', '0')
                "create_uid": int #Người giao (created_by_id or create_uid),
                "user_id": int #Người thực hiện,
                "create_date": [] array #Ngày tạo từ ngày đến ngày, ['2022-02-01', '2022-02-20']
                "deadline_date": [] array #deadline từ ngày đến ngày, ['2022-02-01', '2022-02-20']
                "keyword": string #name or name_request,
                "group_parent": Boolean, (trả về danh sách có cha: true, nếu không có thì truyên về False hoặc trong truyền)
                "assign_department_ids": [] array (id phòng ban)
                "project_id": int #Dự án
            }

        """

        # default_domain = [('status', '!=', 'flag_cancel')]
        if not filter_conditions:
            filter_conditions = {}
        if not filter_statistic:
            filter_statistic = {}

        self._validate_params_for_list(filter_conditions)

        domain = self._prepare_domain_for_list_request(filter_conditions=filter_conditions)
        # domain = expression.AND([default_domain, domain])
        keyword = filter_conditions.get('keyword', False)
        if keyword and keyword.strip() != '':
            keyword = keyword.strip()
            domain = expression.AND([domain, ['|', ('name', 'ilike', keyword), ('name_request', 'ilike', keyword)]])

        public = filter_conditions.get('public', False)
        if public:
            domain = self._add_public_rule(domain)
        else:
            domain = self.add_department_rule(domain)

        offset = limit * (page - 1) if (limit and page) else None

        # additional_domain = [('closed', '=', False)]
        count_rq_not_done_urgency = False
        count_rq_not_done_not_urgency = False
        count_received_over_due = False
        if rq_not_done_urgency:
            domain_not_done_urgency = expression.AND([domain, [('default_urgency', '=', '2')]])
            count_rq_not_done_urgency = self.search(domain_not_done_urgency, count=True)
        if rq_not_done_not_urgency:
            domain_not_done_not_urgency = expression.AND([domain, [('default_urgency', '=', '1')]])
            count_rq_not_done_not_urgency = self.search(domain_not_done_not_urgency, count=True)
        if received_over_due:
            domain_over_due = expression.AND([domain, [('deadline_date', '<', datetime.now())]])
            count_received_over_due = self.search(domain_over_due, count=True)

        self.with_context(refresh_cache=True).get_style_by_status()
        # TODO: Tuning
        if filter_conditions.get('group_parent', False):
            _logger.info('get_data_for_list_api with group_parent: True has domain: %s', domain)
            result, rec_all_count = self.get_request_list_group_by_parent(
                domain, keyword=keyword, offset=offset, limit=limit, sort=sort, sort_by=sort_by)
        elif filter_conditions.get('root_task', False):
            result, rec_all_count = self.get_root_request_list(
                domain, keyword=keyword, offset=offset, limit=limit, sort=sort, sort_by=sort_by)
        else:
            _logger.info('get_data_for_list_api with group_parent: False has domain: %s', domain)
            result, rec_all_count = self.get_request_not_group_by(domain, offset=offset, limit=limit, sort=sort,
                                                                  sort_by=sort_by)

        res = {
            'data': result,
        }

        #   Separating to increase performance when exporting excel files
        if not self.env.context.get('export_excel', False):
            res.update({
                'fields': self.get_list_view_elements(view_type),
                'total_record': rec_all_count,
                'total_over_due': count_received_over_due,
                'total_urgency': count_rq_not_done_urgency,
                'total_not_urgency': count_rq_not_done_not_urgency
            })

        return res

    def get_data_for_parent_request(self, filter_conditions=None, filter_statistic=None, page=1, limit=20,
                                    sort='id desc',
                                    sort_by='id desc', received_over_due=False, rq_not_done_urgency=False,
                                    rq_not_done_not_urgency=False,
                                    view_type='web'):
        """
        ex:
            filter_conditions: {}
        """

        if not filter_conditions:
            filter_conditions = {}

        self._validate_params_for_list(filter_conditions)
        # Bắt buộc phải có tham số parent_id
        parent_id = filter_conditions.get('parent_id', False)
        if not parent_id:
            raise TypeError(_("Thiếu tham số truyền vào %s!") % ('parent_id'))
        elif not isinstance(parent_id, int):
            raise TypeError(_("Tham số %s truyền vào phải là kiểu int!") % ('parent_id'))

        domain = self._prepare_domain_for_list_request(filter_conditions=filter_conditions)
        keyword = filter_conditions.get('keyword', False)
        if keyword and keyword.strip() != '':
            keyword = keyword.strip()
            domain = expression.AND([domain, ['|', ('name', 'ilike', keyword), ('name_request', 'ilike', keyword)]])

        public = filter_conditions.get('public', False)
        if public:
            domain = self._add_public_rule(domain)
        else:
            domain = self.add_department_rule(domain)

        offset = limit * (page - 1) if (limit and page) else None

        self.with_context(refresh_cache=True).get_style_by_status()

        result, rec_all_count = self.get_directly_child_request_list(
            domain, keyword=keyword, offset=offset, limit=limit, sort=sort, sort_by=sort_by, parent_id=parent_id)

        res = {
            'data': result,
            'total_record': rec_all_count
        }

        return res

    def get_request_short_detail(self):
        """

        @return:
        """
        self.ensure_one()
        self.check_detail_request_security()

        create_uid = self.s_user_id if self.s_user_id else self.create_uid

        attribute_value = []
        for attr_val in self.attribute_value_ids:
            attr_line = self.env['bas.attribute.line'].search([('attribute_value_id', '=', attr_val.id)], limit=1)
            attribute_value.append({
                "id": attr_val.id,
                "code": attr_val.code,
                "name": attr_val.name,
                "attribute": {
                    "id": attr_line.attribute_id.id,
                    "code": attr_line.attribute_id.code,
                    "name": attr_line.attribute_id.name
                }
            })

        if self.partner_department_id:
            author_department_id = {
                "id": self.partner_department_id.id or 0,
                "name": self.partner_department_id.name or '',
                "code": self.partner_department_id.code or '',
            }
        else:
            author_department_id = {
                "id": self.author_department_id.id or 0,
                "name": self.author_department_id.name or '',
                "code": self.author_department_id.code or '',
            }

        return {
            "service_id": {
                "id": self.service_id.id,
                "name": self.service_id.name,
                "code": self.service_id.code
            },
            'request_type_id': {
                'id': self.type_id.id or 0,
                'name': self.type_id.name or '',
                'undefined': self.type_id.undefined
            },
            "category_id": {
                "id": self.category_id.id,
                "name": self.category_id.name,
                "code": self.category_id.code
            },
            "attribute_value_ids": attribute_value,
            "create_uid": {
                "id": create_uid.id,
                "name": create_uid.name,
                "email": create_uid.work_email,
                "login": create_uid.login,
                "avatar": create_uid.get_avatar_url()
            },
            "author_department_id": author_department_id,
        }

    def get_request_not_group_by(self, domain,
                                 offset=0, limit=20, sort='id desc', sort_by='id desc'):
        """
        Final version for best performance on the request list with group by root request
        @param domain:
        @param offset:
        @param limit:
        @param sort:
        @return:
        """
        query = self.env['request.request']._where_calc(domain)
        tables, where_clause, where_params = query.get_sql()

        # Verify order statements - Prevent SQL injection on `sort` parameter
        # These fields name in `sort` will be verified by system to make sure it do not contain any malicious sql
        order_elements = self._generate_order_by_inner(self._table, sort, query)
        if sort_by == 'id desc':  # => default => vẫn lọc theo priority
            qualified_order_statement = 'ipr.id, ' + ', '.join(order_elements)
        else:  # => phải order theo điều kiện thay vì priority
            qualified_order_statement = ', '.join(order_elements)

        query = f'''
            WITH list_request AS (
                SELECT request_request.id AS request_id, ipr.id
                FROM request_request
                LEFT JOIN information_pin_record ipr
                ON request_request.id = ipr.pin_record_id AND ipr.user_id = %s AND ipr.res_model = 'request.request'
                WHERE {where_clause}
                    AND request_request.is_leaf = TRUE
                ORDER BY {qualified_order_statement}
            )
            SELECT 
                (SELECT COUNT(1) FROM list_request)                   AS total_records,
                (
                    SELECT ARRAY_AGG(rq.request_id) 
                    FROM (
                        SELECT list_request.request_id FROM list_request
                        LIMIT %s
                        OFFSET %s
                    ) rq
                )                                                    AS request_ids;
        '''

        params = [self.env.uid] + where_params + [limit, offset]
        self._cr.execute(query, params)
        data = self._cr.fetchone()
        total_records, requests_ids = 0, []
        if data:
            total_records = data[0]
            requests_ids = data[1]

        results = []
        for row in (requests_ids or []):
            request = self.browse(row)
            results.append(request.get_request_data_for_list(get_children=False, limit_recs=False))

        return results, total_records

    def _get_roots(self):
        roots = self.browse([])
        for r in self:
            if r.parent_id:
                roots |= r.parent_id._get_roots()
            else:
                roots |= r
        return roots

    def _get_leafs_with_domain(self, domain, keyword=None, order=None):
        """
        Get leafs task with for root request with given domain
        @param domain:
        @param keyword:
        @param order:
        @return:
        """
        domain = expression.AND([domain, ['&', '&',
                                          ('root_request_id', 'in', self.ids),
                                          ('is_leaf', '=', True),
                                          ('parent_id', '!=', False)]])
        if keyword:
            domain = expression.AND([domain, ['|', '|', '|',
                                              ('root_request_id.name', 'ilike', keyword),
                                              ('root_request_id.name_request', 'ilike', keyword),
                                              ('name', 'ilike', keyword),
                                              ('name_request', 'ilike', keyword)]])
        return self.search(domain, order=order)

    @api.model
    def get_request_list_group_by_parent(self, domain, keyword=None,
                                         offset=0, limit=20, sort='id desc', sort_by='id desc'):
        """
        Final version for best performance on the request list with group by root request
        @param domain:
        @param keyword:
        @param offset:
        @param limit:
        @param sort:
        @return:
        """
        query = self.env['request.request']._where_calc(domain)
        tables, where_clause, where_params = query.get_sql()

        # Verify order statements - Prevent SQL injection on `sort` parameter
        # These fields name in `sort` will be verified by system to make sure it do not contain any malicious sql
        if sort_by in ['category_id', 'create_uid', 'user_id']:
            order_elements = ''
        else:
            order_elements = self._generate_order_by_inner(self._table, sort, query)
        if sort_by == 'id desc':  # => default => vẫn lọc theo priority
            qualified_order_statement = 'ipr.id, request_request.root_request_id, ' + ', '.join(order_elements)
            qualified_order_statement1 = 'ipr.id, ' + ', '.join(order_elements) # bỏ root_request_id để order cho chuẩn
        elif sort_by in ['category_id', 'create_uid', 'user_id']:
            qualified_order_statement = sort
            qualified_order_statement1 = sort
        else:  # => phải order theo điều kiện thay vì priority
            qualified_order_statement = ', '.join(order_elements)
            qualified_order_statement1 = qualified_order_statement
        # qualified_order_statement = ', '.join(order_elements)

        # Get data of requests
        query = f'''
            WITH list_request AS (
                SELECT request_request.id, request_request.name, request_request.parent_id, 
                    request_request.name_request, request_request.root_request_id, request_request.deadline_date, 
                    request_request.create_date, request_request.is_leaf, request_request.actual_completion_date, 
                    request_request.date_closed,
                    ipr.id AS priority_id, (CASE WHEN ipr.id NOTNULL THEN TRUE ELSE FALSE END) AS priority,
                    ROW_NUMBER () OVER  (
                        PARTITION BY request_request.root_request_id
                        ORDER BY {qualified_order_statement}
                    )                                       AS rnk
                FROM request_request
                LEFT JOIN information_pin_record ipr ON request_request.id = ipr.pin_record_id AND ipr.user_id = %s AND ipr.res_model = 'request.request'
                LEFT JOIN request_category rc ON rc.id = request_request.category_id
                LEFT JOIN res_users ru1 ON ru1.id = request_request.user_id
                LEFT JOIN res_users ru2 ON ru2.id = request_request.create_uid
                LEFT JOIN res_partner rp1 ON rp1.id = ru1.partner_id
                LEFT JOIN res_partner rp2 ON rp2.id = ru2.partner_id
                WHERE {where_clause}
                ORDER BY {qualified_order_statement1}
            ),
            roots AS (
                SELECT root_request_id 
                FROM list_request
                WHERE rnk = 1
                LIMIT %s
                OFFSET %s
            ),
            leaf_by_roots AS (
                SELECT json_build_object(
                        roots.root_request_id, ARRAY_AGG(rr.id)
                    ) leaf_ids
                FROM roots
                JOIN list_request rr ON rr.root_request_id=roots.root_request_id
                WHERE rr.parent_id IS NOT NULL
                    AND rr.is_leaf = TRUE
                GROUP BY roots.root_request_id
            )
            SELECT 
                (SELECT COUNT(1) FROM list_request WHERE rnk = 1)         AS total_records,
                (SELECT ARRAY_AGG(root_request_id) FROM roots)            AS root_ids,
                (SELECT ARRAY_AGG(leaf_ids) FROM leaf_by_roots)           AS leaf_ids;
            '''
        params = [self.env.uid] + where_params + [limit, offset]
        self._cr.execute(query, params)
        data = self._cr.fetchone()
        total_records, parent_ids, leaf_ids = 0, [], {}
        if data:
            total_records = data[0]
            parent_ids = data[1]
            for d in (data[2] or {}):
                leaf_ids.update(d)

        is_show_leaf = bool(self.env['ir.config_parameter'].get_param('systemz_frontend.request_list_show_leaf', True))

        result = []
        if is_show_leaf:
            parents = self.browse(parent_ids)
            for rec in parents:
                # leaf_requests = rec._get_leafs_with_domain(domain, keyword=keyword, order=sort)
                leaf_requests = self.browse(leaf_ids.get(str(rec.id), 0))
                request_detail = rec.get_request_data_for_list()
                request_detail.update(children=[child.get_request_data_for_list() for child in leaf_requests])
                result.append(request_detail)
        else:
            rec_ids = []
            parents = self.browse(parent_ids)
            rec_ids.extend(parents._get_leafs_with_domain(domain, keyword=keyword, order=sort).ids)
            for rec in parents:
                rec_detail = rec.get_request_data_for_list(get_children=bool(rec.child_ids.ids), limit_recs=rec_ids)
                result.append(rec_detail)

        return result, total_records

    @api.model
    def get_root_request_list(self, domain, keyword=None,
                              offset=0, limit=20, sort='id desc', sort_by='id desc'):
        """
        Final version for best performance on the request list with group by root request
        @param domain:
        @param keyword:
        @param offset:
        @param limit:
        @param sort:
        @return:
        """
        query = self.env['request.request']._where_calc(domain)
        tables, where_clause, where_params = query.get_sql()

        # Verify order statements - Prevent SQL injection on `sort` parameter
        # These fields name in `sort` will be verified by system to make sure it do not contain any malicious sql
        order_elements = self._generate_order_by_inner(self._table, sort, query)
        if sort_by == 'id desc':  # => default => vẫn lọc theo priority
            qualified_order_statement = 'ipr.id, request_request.root_request_id, ' + ', '.join(order_elements)
            qualified_order_statement1 = 'ipr.id, ' + ', '.join(order_elements) # bỏ root_request_id để order cho chuẩn
        else:  # => phải order theo điều kiện thay vì priority
            qualified_order_statement = ', '.join(order_elements)
            qualified_order_statement1 = qualified_order_statement

        # Get data of requests
        query = f'''
            WITH list_request AS (
                SELECT request_request.id, request_request.name, request_request.parent_id, 
                    request_request.name_request, request_request.root_request_id, request_request.deadline_date, 
                    request_request.create_date, request_request.is_leaf, request_request.actual_completion_date, 
                    request_request.date_closed,
                    ipr.id AS priority_id, (CASE WHEN ipr.id NOTNULL THEN TRUE ELSE FALSE END) AS priority,
                    ROW_NUMBER () OVER  (
                        PARTITION BY request_request.root_request_id
                        ORDER BY {qualified_order_statement}
                    )                                       AS rnk
                FROM request_request
                LEFT JOIN information_pin_record ipr
                ON request_request.id = ipr.pin_record_id AND ipr.user_id = %s AND ipr.res_model = 'request.request'
                WHERE {where_clause}
                ORDER BY {qualified_order_statement1}
            ),
            -- Danh sach các yêu cầu root
            roots AS (
                SELECT root_request_id
                FROM list_request
                WHERE rnk = 1
                LIMIT %s
                OFFSET %s
            ),
            -- Chi tiết yêu cầu root: 'id': id root, num_child: số lương con
            num_child_of_roots AS (
                SELECT json_build_object(
                        'id', roots.root_request_id,
                        'num_child', COUNT(*)
                    ) child_ids
                FROM roots
                LEFT JOIN (
                        SELECT * FROM get_parent_request_lv1(ARRAY(SELECT id FROM list_request))
                    ) request_lv1 ON request_lv1.root_id=roots.root_request_id
                GROUP BY roots.root_request_id
            )
            SELECT 
                (SELECT COUNT(1) FROM list_request WHERE rnk = 1)         AS total_records,
                (SELECT ARRAY_AGG(root_request_id) FROM roots)            AS root_ids, -- To keep order 
                (SELECT ARRAY_AGG(child_ids) FROM num_child_of_roots)     AS num_child_root;
            '''
        params = [self.env.uid] + where_params + [limit, offset]
        self._cr.execute(query, params)
        data = self._cr.fetchone()
        total_records, parent_ids, child_ids = 0, [], {}
        if data:
            total_records = data[0]
            parent_ids = data[1]
            for d in (data[2] or {}):
                child_ids[d['id']] = d['num_child']

        result = []
        parents = self.browse(parent_ids)
        for rec in parents:
            request_detail = rec.get_request_data_for_list()
            request_detail['num_child'] = child_ids.get(rec.id, 0)
            result.append(request_detail)

        return result, total_records

    @api.model
    def get_directly_child_request_list(self, domain, keyword=None,
                                        offset=0, limit=20, sort='id desc', sort_by='id desc', parent_id=False):
        """
            To get list of directly child requests by parent request
        @param domain:
        @param keyword:
        @param offset:
        @param limit:
        @param sort:
        @return:
        """
        query = self.env['request.request']._where_calc(domain)
        tables, where_clause, where_params = query.get_sql()

        # Verify order statements - Prevent SQL injection on `sort` parameter
        # These fields name in `sort` will be verified by system to make sure it do not contain any malicious sql
        order_elements = self._generate_order_by_inner(self._table, sort, query)
        if sort_by == 'id desc':  # => default => vẫn lọc theo priority
            qualified_order_statement = 'ipr.id, request_request.root_request_id, ' + ', '.join(order_elements)
        else:  # => Phải order theo điều kiện thay vì priority
            qualified_order_statement = ', '.join(order_elements)

        # Get data of requests
        query = f'''
            WITH list_request AS (
                SELECT request_request.id, request_request.name, request_request.parent_id, 
                    request_request.name_request, request_request.root_request_id, request_request.deadline_date, 
                    request_request.create_date, request_request.is_leaf, request_request.actual_completion_date, 
                    request_request.date_closed,
                    ipr.id AS priority_id, (CASE WHEN ipr.id NOTNULL THEN TRUE ELSE FALSE END) AS priority
                FROM request_request
                LEFT JOIN information_pin_record ipr
                ON request_request.id = ipr.pin_record_id AND ipr.user_id = %s AND ipr.res_model = 'request.request'
                WHERE {where_clause}
                ORDER BY {qualified_order_statement}
            ),
            -- Danh sách yêu cầu cha của các yêu cầu
            parent_request_by_request AS (
                SELECT distinct id, parent_id 
                FROM get_parent_request_for_leafs(ARRAY(SELECT id FROM list_request))
            ),
            -- Danh sách yêu cầu con của yêu cầu cha
            child_requests AS (
                SELECT distinct id 
                FROM parent_request_by_request
                WHERE parent_id=%s
            ),
            requests AS (
                SELECT id
                FROM child_requests
                LIMIT %s
                OFFSET %s
            ),
            -- Chi tiết yêu cầu con: 'id': id yêu cầu con, num_child: số lương con
            num_child_of_childs AS (
                SELECT json_build_object(
                        'id', requests.id,
                        'num_child', COUNT(*)
                    ) child_ids
                FROM requests
                LEFT JOIN parent_request_by_request pr ON requests.id=pr.parent_id
                GROUP BY requests.id
            )
            SELECT 
                (SELECT COUNT(1) FROM child_requests)                     AS total_records,
                (SELECT ARRAY_AGG(child_ids) FROM num_child_of_childs)   AS child_ids;
            '''
        params = [self.env.uid] + where_params + [parent_id or 0, limit, offset]
        self._cr.execute(query, params)
        data = self._cr.fetchone()
        total_records, child_ids = 0, {}
        if data:
            total_records = data[0]
            for d in (data[1] or {}):
                child_ids[d['id']] = d['num_child']
        result = []
        parents = self.browse(list(child_ids.keys()))
        for rec in parents:
            request_detail = rec.get_request_data_for_list()
            request_detail['num_child'] = child_ids.get(rec.id, 0)
            result.append(request_detail)

        return result, total_records

    def _employee_status_info(self, employee_status, default={}):
        if not employee_status:
            return {}
        if not default:
            employee_status_dict = dict(self.env['hr.employee']._fields['employee_status']._description_selection(self.env))
            default.update(**employee_status_dict)
        status_label = default.get(employee_status, '') or ''

        return {
            'code': employee_status,
            'name': status_label,
        }

    def _statistic_personal_works(self, filter_statistic):
        """
        Get list requests for statistic personal works.
        :param filter_statistic:
        :return: list requests.
        """

        is_over_due = filter_statistic.get('is_over_due', False)
        is_urgent = filter_statistic.get('is_urgent', False)
        date_type = filter_statistic.get('date_type', False)
        user_statistic_id = int(filter_statistic.get('user_statistic_id', False))

        date1, date2 = self._get_compare_date(date_type)

        user_id = user_statistic_id if user_statistic_id else self.env.user.id

        domain_not_done = [('closed', '=', False), ('user_id', '=', user_id), ('parent_id', '!=', False)]
        domain_done = [('closed', '=', True), ('user_id', '=', user_id), ('parent_id', '!=', False)]

        if date1:
            domain_not_done.append(('date_created', '>=', date1))
            domain_done.append(('actual_completion_date', '>=', date1))
        if date2:
            domain_done.append(('actual_completion_date', '<=', date2))

        # Thống kê các công việc quá hạn.
        if is_over_due:
            domain_not_done.append(('deadline_date', '<', date1))
            domain_done.extend([('actual_completion_date', '>=', date1), ('actual_completion_date', '<=', date2)])

            # Danh sách các công việc quá hạn không khẩn cấp.
            if not is_urgent:
                domain_not_done.append(('default_urgency', '=', '1'))
                domain_done.append(('default_urgency', '=', '1'))

            # Thống kê các công việc quá hạn khẩn cấp.
            else:
                domain_not_done.append(('default_urgency', '=', '2'))
                domain_done.append(('default_urgency', '=', '2'))

            request_not_done = self.env['request.request'].search(domain_not_done, order='id desc')
            request_done = self.env['request.request'].search(domain_done, order='id desc').filtered(
                lambda x: x.deadline_date < x.actual_completion_date)

        # Thống kê các công việc chưa quá hạn.
        else:
            domain_not_done.append(('deadline_date', '>=', date1))
            domain_done.extend([('actual_completion_date', '>=', date1), ('actual_completion_date', '<=', date2)])

            # Danh sách các công việc chưa quá hạn không khẩn cấp.
            if not is_urgent:
                domain_not_done.append(('default_urgency', '=', '1'))
                domain_done.append(('default_urgency', '=', '1'))

            # Thống kê các công việc chưa quá hạn khẩn cấp.
            else:
                domain_not_done.append(('default_urgency', '=', '2'))
                domain_done.append(('default_urgency', '=', '2'))

            request_not_done = self.search(domain_not_done, order='id desc')
            request_done = self.search(domain_done, order='id desc').filtered(
                lambda x: x.deadline_date >= x.actual_completion_date)

        return request_not_done + request_done

    def _statistic_department_works(self, filter_statistic):
        """
        Get list requests for statistic department works.
        :param filter_statistic:
        :return: list requests.
        """

        is_over_due = filter_statistic.get('is_over_due', False)
        is_urgent = filter_statistic.get('is_urgent', False)
        date_type = filter_statistic.get('date_type', False)
        very_important = filter_statistic.get('very_important', False)
        department_statistic_id = int(filter_statistic.get('department_statistic_id', False))

        date1, date2 = self._get_compare_date(date_type)

        now = fields.datetime.now()
        current_department_id = department_statistic_id if department_statistic_id else self.env.user.current_department_id.id

        domain_not_done = [('assign_department', '=', current_department_id), ('parent_id', '!=', False)]

        domain_done = [('closed', '=', True), ('assign_department', '=', current_department_id),
                       ('parent_id', '!=', False)]

        if date1:
            domain_not_done.append(('date_created', '>=', date1))
            domain_done.append(('actual_completion_date', '>=', date1))
        if date2:
            domain_done.append(('actual_completion_date', '<=', date2))

        # Thống kê các công việc quá hạn.
        if is_over_due:
            domain_not_done.extend([('deadline_date', '<', date1), ('closed', '=', False)])

            request_not_done = self.env['request.request'].search(domain_not_done, order='id desc')
            request_done = self.env['request.request'].search(domain_done, order='id desc').filtered(
                lambda x: x.deadline_date < x.actual_completion_date)

            return request_not_done + request_done

        # Thống kê các công việc khẩn cấp.
        if is_urgent:
            request_done = self.env['request.request'].search(domain_done, order='id desc').filtered(
                lambda x: x.deadline_date > x.actual_completion_date)

            return request_done

        # Thống kê các công việc quan trọng.
        if not very_important:
            request_done = self.env['request.request'].search(domain_done, order='id desc')

            return request_done

        # Thống kê các công việc rất quan trọng.
        else:
            domain_not_done.extend([('default_urgency', '=', '2'), ('closed', '=', False)])
            domain_done.append(('default_urgency', '=', '2'))
            request_not_done = self.env['request.request'].search(domain_not_done, order='id desc')
            request_done = self.env['request.request'].search(domain_done, order='id desc')

            return request_not_done + request_done

    def _get_compare_date(self, date_type):
        """
        Get date type.
        :param date_type:
        """
        date1 = False
        date2 = False
        if date_type == 'current_week':
            dt = datetime.strptime(str(date.today()), '%Y-%m-%d')
            date1 = dt - timedelta(days=dt.weekday())
            date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_week':
            dt = datetime.strptime(str(date.today() - timedelta(days=7)), '%Y-%m-%d')
            date1 = dt - timedelta(days=dt.weekday())
            date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'current_month':
            date1 = datetime.strptime(str(date.today().replace(day=1)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, date1.month)
            date2 = datetime(date1.year, date1.month, rng[1]) + timedelta(hours=23, minutes=59, seconds=59,
                                                                          microseconds=999999)

        if date_type == 'last_month':
            date2 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=1)), '%Y-%m-%d') + timedelta(
                hours=23, minutes=59, seconds=59, microseconds=999999)
            date1 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=date2.day)), '%Y-%m-%d')

        if date_type == 'current_quarter':
            current_date = datetime.now()
            currQuarter = (current_date.month - 1) / 3 + 1
            date1 = datetime(current_date.year, 3 * int(currQuarter) - 2, 1)
            date2 = datetime(current_date.year, 3 * int(currQuarter) + 1, 1) + timedelta(days=-1, hours=23, minutes=59,
                                                                                         seconds=59,
                                                                                         microseconds=999999)

        if date_type == 'last_quarter':
            current_date = datetime.now()
            currQuarter = (current_date.month - 1) / 3 + 1
            date1 = datetime(current_date.year, 3 * int(currQuarter - 1) - 2, 1)
            date2 = datetime(current_date.year, 3 * int(currQuarter - 1) + 1, 1) + timedelta(days=-1, hours=23,
                                                                                             minutes=59, seconds=59,
                                                                                             microseconds=999999)
        if date_type == 'first_six_month':
            date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, 6)
            date2 = datetime(date1.year, 6, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_six_month':
            date1 = datetime.strptime(str(date.today().replace(day=1, month=7)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, 12)
            date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'year':
            date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, 12)
            date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        return date1, date2

    def get_sla_status(self):
        """

        @return: string
            - `false`: request don't have SLA
            - `wait_approve`: request don't have SLA but there is offer change is waiting for approve
            - `ok`: request have valid SLA
        """
        if not self.wkf_request and self.type == "cms" and not self.parent_id.id:
            # SLA status will not be applied for root cms
            return "ok"

        if not self.bas_limit_time:
            domain = [('request_id', '=', self.id), ('state', '=', 'offer')]
            wait_change_sla_offer = self.env['deadline.log'].search(domain)
            if wait_change_sla_offer:
                return "wait_approve"
            return "false"
        return "ok"

    def get_bas_limit_time_format(self, bas_limit_time=None):
        if bas_limit_time is None:
            bas_limit_time = self.bas_limit_time or 0

        bas_limit_time_minute = str(int(bas_limit_time % 60)).zfill(2)
        bas_limit_time = '{}h{}'.format(math.floor(bas_limit_time / 60), bas_limit_time_minute)
        return bas_limit_time

    def _get_date_modified(self):
        lang = get_lang(self.env)
        if (self.waiting_done or self.closed or self.refuse_done) and not self.wkf_request:
            date_modified = lang.get_format_datetime_for_api(
                self.wait_done_datetime if self.wait_done_datetime else self.date_moved, type='datetime_format') or ''

        elif self.closed and self.wkf_request:
            date_modified = lang.get_format_datetime_for_api(self.actual_completion_date, type='datetime_format') or ''
        elif self.flag_reject:
            date_modified = lang.get_format_datetime_for_api(
                self.datetime_reject if self.datetime_reject else self.date_moved, type='datetime_format') or ''
        else:
            date_modified = ''
        return date_modified

    def check_is_last_private_request(self):
        return super().check_is_last_private_request()

    def _get_subrequest_attachments_info(self):
        attachments = self.done_approve_attachment_ids

        check_last_private_request = self.check_is_last_private_request()
        if check_last_private_request:
            attachments = attachments + self.parent_id.done_approve_attachment_ids

        attachment_list = []
        # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        for attachment in attachments:
            attachment_list.append(attachment._get_short_info())

        return attachment_list

    def get_child_request_detail_for_sublist(self, get_children=False, limit_recs=False,get_additional_request=True, get_attachment_list=True, verify_protected_reason=True):
        start_time = time.time()
        self.ensure_one()
        rec = self.with_context(lang='vi_VN')
        # base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        # base_image_url = base_url + '/web/image/user_avatar/%s'
        lang = get_lang(rec.env)

        deadline_date = lang.get_format_datetime_for_api(
            rec.deadline_date, type='datetime_format') if rec.deadline_date else ''

        reason = rec.get_reason_by_status()

        attachment_list = rec._get_subrequest_attachments_info() if get_attachment_list else []
        # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        bas_limit_time = rec.get_bas_limit_time_format()
        bas_from_date_for_sort = lang.get_format_datetime_for_api(
            rec.bas_from_date, type='datetime_format') if rec.bas_from_date else ''

        if get_children:
            children, _d = rec.get_children_info_for_list(limit_recs=limit_recs, check_additional_request=False)
        else:
            children = []

        type_dict = dict(self._fields['type']._description_selection(rec.env))

        request_type = {
            'name': type_dict.get(rec.type, ''),
            'code': rec.type,
        }
        
        additional_request_list = []
        if get_additional_request:
            additional_request_list = rec.get_data_additional_request()

        request_active = None
        if rec.active_to_noti == True:
            if rec.status == 'doing' or rec.status == 'refuse_done':
                request_active = True
            if rec.status == 'started':
                request_active = False

        is_priority = False
        search_pin_request = self.env['information.pin.record'].search(
            [('pin_record_id', '=', rec.id), ('user_id', '=', self.env.uid), ('res_model', '=', 'request.request')],
            limit=1)
        if search_pin_request:
            is_priority = True
        
        res = {
            "id": rec.id,
            'reason': reason,
            'attachments': attachment_list,
            'category_id': {
                'id': rec.category_id.id or 0,
                'name': rec.category_id.name or '',
            },
            "name": rec.name,
            'deadline_date': deadline_date,
            'bas_limit_time': bas_limit_time,
            'state': rec.get_style_by_status(),
            'request_active': request_active,
            'is_private': rec.is_private,
            'is_priority': is_priority,
            'workflow_step': rec.tag_id.step or '',
            'assign_department': {
                'id': rec.assign_department.id or 0,
                'name': rec.assign_department.name or '',
                'code': rec.assign_department.code or '',
            },
            "user_id": {
                "id": rec.user_id.id or 0,
                "name": rec.user_id.name or '',
                "status": rec.get_user_id_status(),
                'avatar': rec.user_id.get_avatar_url(),
                'position': rec.get_user_id_position(),
                'login': rec.user_id.login,
                'email': rec.user_id.email,
            },
            # 'last_approval_request': rec._is_last_approval_request(),
            'actual_completion_date': rec.actual_completion_date and lang.get_format_datetime_for_api(
                rec.actual_completion_date, type='datetime_format') or '',
            'type': request_type,
            'date_modified': rec._get_date_modified(),
            'display_type': rec.display_type,
            'bas_from_date_for_sort': bas_from_date_for_sort,
            "children": children,
            "parent_id": rec.parent_id.id or False,
            'additional_request': additional_request_list,
            'expect_work_result': rec.expect_work_result or '',
        }
        return res

    def get_data_additional_request(self):
        self.ensure_one()
        self = self.with_context(lang='vi_VN')
        lang = get_lang(self.env)
        records = self.browse(self._get_additional_request_ids()).sorted(key=lambda x: x.name)
        if not records:
            return []
        data_additional = []
        for record in records:

            attachments = record.done_approve_attachment_ids

            check_last_private_request = record.check_is_last_private_request()
            if check_last_private_request:
                attachments = attachments + record.parent_id.done_approve_attachment_ids

            attachment_list = []
            for attachment in attachments:
                attachment_list.append(attachment._get_short_info())
                # create_date = lang.get_format_datetime_for_api(attachment.create_date, type='datetime_format')
                # attachment_info = {
                #     'id': attachment.id,
                #     'name': attachment.name,
                #     'create_uid': {
                #         'id': attachment.create_uid.id or "",
                #         'name': attachment.create_uid.name or "",
                #         'login': attachment.create_uid.login or "",
                #         'email': attachment.create_uid.email or "",
                #     },
                #     'create_date': create_date,
                #     'file_size': attachment.file_size,
                # }
                # attachment_list.append(attachment_info)

            reason = record.get_reason_by_status()
            deadline_date = lang.get_format_datetime_for_api(
                record.deadline_date, type='datetime_format') if record.deadline_date else ''
            bas_limit_time = record.get_bas_limit_time_format()
            bas_from_date_for_sort = lang.get_format_datetime_for_api(
                record.bas_from_date, type='datetime_format') if record.bas_from_date else ''
            type_dict = dict(self._fields['type']._description_selection(self.env))
            request_type = {
                'name': type_dict.get(record.type, ''),
                'code': record.type,
            }

            request_active = None
            if record.active_to_noti == True:
                if record.status == 'doing' or record.status == 'refuse_done':
                    request_active = True
                if record.status == 'started':
                    request_active = False

            is_priority = False
            search_pin_request = self.env['information.pin.record'].search(
                [('pin_record_id', '=', record.id), ('user_id', '=', self.env.uid), ('res_model', '=', 'request.request')],
                limit=1)
            if search_pin_request:
                is_priority = True

            res = {
                "id": record.id,
                'reason': reason,
                'attachments': attachment_list,
                'category_id': {
                    'id': record.category_id.id or 0,
                    'name': record.category_id.name or '',
                },
                "name": record.name,
                'deadline_date': deadline_date,
                'bas_limit_time': bas_limit_time,
                'state': record.get_style_by_status(),
                'request_active': request_active,
                'is_private': record.is_private,
                'is_priority': is_priority,
                'assign_department': {
                    'id': record.assign_department.id or 0,
                    'name': record.assign_department.name or '',
                    'code': record.assign_department.code or '',
                },
                "user_id": {
                    "id": record.user_id.id or 0,
                    "name": record.user_id.name or '',
                    "status": record.get_user_id_status(),
                    'avatar': record.user_id.get_avatar_url(),
                    'position': record.get_user_id_position(),
                    'login': record.user_id.login,
                    'email': record.user_id.email,
                },
                # 'last_approval_request': record._is_last_approval_request(),
                'actual_completion_date': record.actual_completion_date and lang.get_format_datetime_for_api(
                    record.actual_completion_date, type='datetime_format') or '',
                'type': request_type,
                'date_modified': record._get_date_modified(),
                'display_type': record.display_type,
                'bas_from_date_for_sort': bas_from_date_for_sort,
                "children": []
            }
            data_additional.append(res)
        return data_additional

    # @ormcache('self.id')
    def _get_additional_request_ids(self):
        # result = self.browse([])
        result = []

        root_additional_requests = self.env['request.request'].search([('original_request_id', '=', self.id)])

        for add_req in root_additional_requests:
            add_requests = add_req._get_leafs()
            result.extend(add_requests.ids)
            for request in add_requests:
                result.extend(request._get_additional_request_ids())
        return result

    def _get_additional_requests(self):
        """

        @return:
        """
        ids = []
        for r in self:
            ids.extend(r._get_additional_request_ids())
        return self.browse(ids)

    def _get_original_request(self):
        """

        @return:
        """
        initial_request = self._get_initial_request()
        return initial_request.original_request_id

    def _get_initial_request(self):
        """
        # Get the request that created by hand
        @return:
        """
        if not self.wkf_request or not self.parent_id.id:
            return self
        return self.parent_id._get_initial_request()

    def get_reason_by_status(self, stop_propagation=False):
        """
        todo: add process when add reason_cancellation
        :return:
        """
        reason = ''
        if self.status == 'closed' and not is_html_empty(self.done_reason):
            reason = self.done_reason
        elif self.status == 'flag_reject' and not is_html_empty(self.reason_reject):
            reason = self.reason_reject
        else:
            for r in [self.wait_done_reason, self.done_reason, self.reason_validation, self.reason_reject]:
                if not is_html_empty(r):
                    reason = r
                    break

        check_last_private_request = self.check_is_last_private_request()
        if check_last_private_request and not stop_propagation:
            reason = '<br/>'.join([reason, self.parent_id.get_reason_by_status(True)])
        return reason

    def get_request_data_for_list(self, get_children=False, limit_recs=False):
        self = self.with_context(lang='vi_VN')
        self.ensure_one()
        rec = self
        # base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        # base_image_url = base_url + '/web/image/user_avatar/%s'
        lang = get_lang(self.env)
        create_date = lang.get_format_datetime_for_api(rec.create_date, type='datetime_format')
        deadline_date = lang.get_format_datetime_for_api(
            rec.deadline_date, type='datetime_format') if rec.deadline_date else ''
        bas_from_date_for_sort = lang.get_format_datetime_for_api(
            rec.bas_from_date, type='datetime_format') if rec.bas_from_date else ''

        create_uid = rec.s_user_id if rec.s_user_id else rec.create_uid

        type_dict = dict(self._fields['type']._description_selection(self.env))

        request_type = {
            'name': type_dict.get(rec.type, ''),
            'code': rec.type,
        }

        # bas_limit_time = rec.get_bas_limit_time_format()

        default_impact_label_dict = dict(self._fields['default_impact']._description_selection(self.env))

        default_impact_label = default_impact_label_dict.get(rec.default_impact, '') or ''
        default_impact = {
            'code': rec.default_impact,
            'name': default_impact_label,
        }

        default_urgency_label_dict = dict(self._fields['default_urgency']._description_selection(self.env))
        default_urgency_label = default_urgency_label_dict.get(rec.default_urgency, False) or ''
        default_urgency = {
            'code': rec.default_urgency,
            'name': default_urgency_label,
        }

        if get_children:
            children, _d = rec.get_children_info_for_list(limit_recs=limit_recs, check_additional_request=False)
        else:
            children = []

        attributes = []
        export_excel = self.env.context.get('export_excel', False)
        if export_excel:
            export_attributes = self.env.context.get('export_attributes')
            for attr_val in rec.attribute_value_ids:
                attr_line = self.env['bas.attribute.line'].search([('attribute_value_id', '=', attr_val.id)], limit=1)
                if attr_line.attribute_id.id not in export_attributes:
                    continue
                attributes.append({
                    "id": attr_line.attribute_id.id,
                    "code": attr_line.attribute_id.code,
                    "name": attr_line.attribute_id.name,
                    "attribute_values": {
                        "id": attr_val.id,
                        "code": attr_val.code,
                        "name": attr_val.name
                    }
                })

        if rec.partner_department_id:
            author_department_id = {
                "id": rec.partner_department_id.id or 0,
                "name": rec.partner_department_id.name or '',
                "code": rec.partner_department_id.code or '',
            }
        else:
            author_department_id = {
                "id": rec.author_department_id.id or 0,
                "name": rec.author_department_id.name or '',
                "code": rec.author_department_id.code or '',
            }

        current_task_type = ''

        if ((self.env.user == rec.create_uid and not rec.s_user_id) or self.env.user == rec.s_user_id) and self.env.user != rec.user_id:
            current_task_type = 'created'
        elif self.env.user == rec.user_id:
            current_task_type = 'received'
        else:
            current_task_type = 'other'

        project = {}
        if rec.project_id:
            project = {
                'id': rec.project_id.id,
                'name': rec.project_id.name,
                'code': rec.project_id.code,
                'name_sap': rec.project_id.name_sap,
            }
        res = {
            'attributes': attributes,
            'date_modified': rec._get_date_modified(),
            'type': request_type,
            'state': rec.get_style_by_status(),
            "name": rec.name,
            "request_progress": rec.get_display_request_progress(),
            "name_request": rec.name_request or '',
            'bas_limit_time': rec.get_bas_limit_time_format(),
            'current_task_type': current_task_type,
            'category_id': {
                'id': rec.category_id.id or 0,
                'name': rec.category_id.name or '',
            },
            'document_type_id': {
                'id': rec.document_type_id.id or 0,
                'name': rec.document_type_id.name or '',
            },
            'author_department': author_department_id,
            'assign_department': {
                'id': rec.assign_department.id or 0,
                'name': rec.assign_department.name or '',
            },
            'create_date': create_date,
            'deadline_date': deadline_date,
            # 'bas_limit_time': bas_limit_time,
            "create_uid": {
                "name": create_uid.name or '',
            },
            "user_id": {
                "name": rec.user_id.name or '',
            },
            'counter_unit': {
                'id': rec.counter_unit_id.id or 0,
                'name': rec.counter_unit_id.name or '',
                'code': rec.counter_unit_id.code or ''
            },
            'default_impact': default_impact,
            'default_urgency': default_urgency,
            'request_done_count': rec.leaf_request_done_count if rec.child_ids.ids else None,
            'request_count': rec.leaf_request_count if rec.child_ids.ids else None,
            # "process": None if export_excel else rec.process,
            "children": children,
            'project_management_id': {
                'id': rec.project_management_id.id or 0,
                'name': rec.project_management_id.name or '',
            },
            'display_type': rec.display_type,
            'project_id': project,
        }

        #   Separating to increase performance when exporting excel files
        if not export_excel:

            is_priority = False
            search_pin_request = self.env['information.pin.record'].search(
                [('pin_record_id', '=', rec.id), ('user_id', '=', self.env.uid), ('res_model', '=', 'request.request')],
                limit=1)
            if search_pin_request:
                is_priority = True

            res.update({
                "id": rec.id,
                'styles': {
                    'light_mode': {
                        'bg_color': '',
                        'border_color': '',
                        'label_color': '',
                        'bold': not rec.parent_id,
                        'italic': False
                    },
                    'dark_mode': {
                        'bg_color_dark_mode': '',
                        'border_color': '',
                        'label_color': '',
                        'bold': not rec.parent_id,
                        'italic': False
                    }
                },
                "is_private": rec.is_private,
                "is_priority": is_priority,
                'project_management_id': {
                    'id': rec.project_management_id.id or 0,
                    'name': rec.project_management_id.name or '',
                },
                'bas_from_date_for_sort': bas_from_date_for_sort,
                "user_id": {
                    "id": rec.user_id.id or 0,
                    "name": rec.user_id.name or '',
                    "status": rec.get_user_id_status(),
                    'avatar': rec.user_id.get_avatar_url(),
                    'position': rec.get_user_id_position(),
                    'login': rec.user_id.login,
                    'email': rec.user_id.email,
                },
                "create_uid": {
                    "id": create_uid.id,
                    "name": create_uid.name or '',
                    "status": self._employee_status_info(create_uid.employee_id.employee_status),
                    "avatar": create_uid.get_avatar_url(),
                    'login': create_uid.login,
                    'email': create_uid.email,
                },
            })

        return res

    def get_messages_info(self):
        # base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        lang = get_lang(self.env)

        messages = []
        for mess in self.sudo().message_ids:
            mess_value = mess.message_format()
            body = mess.body
            tracking_list = mess_value[0].get('tracking_value_ids', False)
            subtype_description = mess_value[0].get('subtype_description', False)
            if not body and not mess.attachment_ids.ids and not tracking_list:
                # We still need to show the discussion with empty body but attached file
                continue

            partner_attachment = self.env['ir.attachment'].sudo().search(
                [('res_id', '=', mess.author_id.id), ('res_field', '=', 'image_128'),
                 ('res_model', '=', 'res.partner')],
                limit=1)

            avatar_url = partner_attachment.datas or ''

            history_attachment = []
            for mess_att in mess.attachment_ids:
                # comment_att_url = mess_att.local_url
                # comment_attachment_url = '{}{}'.format(base_url, comment_att_url)

                att_val = {
                    'id': mess_att.id,
                    'name': mess_att.name,
                    # 'url': comment_attachment_url,
                    'create_date': lang.get_format_datetime_for_api(mess_att.create_date, type='datetime_format'),
                    'create_uid': {
                        'id': mess_att.create_uid.id,
                        'name': mess_att.create_uid.name,
                        'login': mess_att.create_uid.login,
                        'email': mess_att.create_uid.email
                    },
                    'file_size': mess_att.file_size,
                }
                history_attachment.append(att_val)

            # write_uid_avatar_attachment = self.env['ir.attachment'].sudo().search(
            #     [('res_id', '=', mess.write_uid.partner_id.id), ('res_field', '=', 'image_128'),
            #      ('res_model', '=', 'res.partner')],
            #     limit=1)

            user_hashtag_ids = []
            for hashtag_user in mess.user_hashtag_ids:
                main_department = self.env['bas.group.department'].search([('user_id', '=', hashtag_user.id),
                                                                           ('is_main_department', '=', True)],
                                                                          limit=1).department_id
                user_hashtag_ids.append({
                    'id': hashtag_user.id,
                    'name': hashtag_user.name,
                    'avatar': hashtag_user.get_avatar_url(),
                    'login': hashtag_user.login,
                    'email': hashtag_user.partner_id.email,
                    'user_department_id': {
                        'id': main_department.id if main_department else '',
                        'name': main_department.name if main_department else '',
                        'code': main_department.code if main_department else ''
                    }
                })

            comment = body
            if tracking_list:
                comment = self.get_tracking_message(comment, tracking_list, subtype_description)
            mess_val = {
                'id': mess.id,
                'write_uid': {
                    'id': mess.write_uid.id or 0,
                    'name': mess.write_uid.name or '',
                    'avatar': mess.write_uid.get_avatar_url(),
                    'login': mess.write_uid.login,
                    'email': mess.write_uid.email
                },
                'write_date': lang.get_format_datetime_for_api(mess.write_date, type='datetime_format'),
                'comment': comment,
                'avatar': avatar_url,
                'attachments': history_attachment,
                'user_hashtag_ids': user_hashtag_ids
            }
            messages.append(mess_val)
        return messages

    def get_tracking_message(self, comment, tracking_list, subtype_description):
        tracking_content = []
        for track in tracking_list:
            track_content = "<li>{}: {} <span style='font-size:24px;'>&rarr;</span> {}</li>".format(
                track.get('changed_field', ''), track.get('old_value', ''), track.get('new_value', ''))
            tracking_content.append(track_content)
        tracking_content_str = '<ul> {} </ul>'.format(''.join(tracking_content))
        if subtype_description:
            tracking_content_str = '<p>{}</p>{}'.format(subtype_description, tracking_content_str)
        comment += tracking_content_str
        return comment

    def get_fund_info(self):
        self.ensure_one()
        fund_lines = self.read_group_fund(True)
        total_fund_include = 0.0
        total_fund_exclude = 0.0
        related_fund_approved = 0.0
        total_fund_advance = 0.0
        for line in self.related_fund_id.line_ids.filtered(lambda t: t.state != 'cancel'):
            if line.type == 'advance':
                total_fund_advance += line.amount
            elif line.excluded:
                total_fund_exclude += line.amount
            else:
                total_fund_include += line.amount
            if ((line.state in ('approved', 'done') and not line.excluded) or line.excluded) \
                    and line.request_id.id != self.id and line.type == 'fund':
                related_fund_approved += line.amount

        total_fund = total_fund_include + total_fund_exclude

        different_fund_amt = total_fund - related_fund_approved

        fund_info = {
            'short_name': self.short_name or '',
            'fund_lines': fund_lines,
            'total_fund_include': total_fund_include,
            'total_fund_exclude': total_fund_exclude,
            'total_fund': total_fund,
            'total_fund_advance': total_fund_advance
        }
        if self.related_fund_request_id.id:
            # Only show related and diff if this request is not original fund request
            fund_info.update({
                'related_fund_approved': related_fund_approved,
                'different_fund_amt': different_fund_amt,
            })
        return fund_info

    def _get_source_request(self):
        """
        Get request that manually created by user
        @return: request.request()
        """
        self.ensure_one()
        if (not self.wkf_request and not self.is_fund_advance_approval) or not self.parent_id.id:
            return self
        else:
            return self.parent_id._get_source_request()

    def check_allow_urgency(self):
        if self.type_id.allow_urgent:
            return True
        return False

    def _get_all_related_attachments(self):
        """

        @return:
        """
        t = datetime.now()
        leaf_requests = self.root_request_id._get_leafs()
        related_requests = self.search(['|', ('id', 'parent_of', leaf_requests.ids), ('id', 'in', leaf_requests.ids)])
        attachments = self.env['ir.attachment'].search([('request_id', 'in', related_requests.ids)],
                                                       order='create_date')
        _logger.info("[GET ATTACHMENTS] Time to get attachments by ORM: %s" % (datetime.now() - t))

        return attachments

    def get_all_related_attachments(self):
        return self._get_all_related_attachments()

    def get_request_detail_data(self, get_children=False, limit_recs=False):
        # TODO: not hard code for lang in context, need to check current lang first
        self = self.with_context(lang='vi_VN')

        self.ensure_one()
        rec = self

        # base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        # base_image_url = base_url + '/web/image/user_avatar/%s'

        lang = get_lang(self.env)

        create_uid = rec.s_user_id if rec.s_user_id else rec.create_uid
        create_uid_email = False
        if not create_uid.email:
            employee_create = self.env['hr.employee'].search([('user_id', '=', create_uid.id)], limit=1)
            if employee_create:
                create_uid_email = employee_create.work_email

        user_id_email = False
        if not rec.user_id.email:
            employee_assign = self.env['hr.employee'].search([('user_id', '=', rec.user_id.id)], limit=1)
            if employee_assign:
                user_id_email = employee_assign.work_email

        # TODO: Move block code for get attribute info to new api
        attribute = []
        for attr in rec.attribute_ids:
            attribute.append({
                "id": attr.id,
                "code": attr.code,
                "name": attr.name
            })
        attribute_value = []
        for attr_val in rec.attribute_value_ids:
            attr_line = self.env['bas.attribute.line'].search([('attribute_value_id', '=', attr_val.id)], limit=1)
            attribute_value.append({
                "id": attr_val.id,
                "code": attr_val.code,
                "name": attr_val.name,
                "attribute": {
                    "id": attr_line.attribute_id.id,
                    "code": attr_line.attribute_id.code,
                    "name": attr_line.attribute_id.name
                }
            })

        default_impact_label_dict = dict(self._fields['default_impact']._description_selection(self.env))

        default_impact = []
        for selection in default_impact_label_dict.keys():
            default_impact.append({
                'name': default_impact_label_dict.get(selection, ''),
                'code': selection,
                'active': rec.default_impact == selection[0],
            })

        default_urgency_label_dict = dict(self._fields['default_urgency']._description_selection(self.env))

        default_urgency = []
        for selection in default_urgency_label_dict.keys():
            if selection == "2":
                allow_urgency = self.check_allow_urgency()
                if not allow_urgency:
                    continue
            default_urgency.append({
                'code': selection,
                'name': default_urgency_label_dict.get(selection, ''),
                'active': rec.default_urgency == selection,
            })

        type_label_dict = dict(self._fields['type']._description_selection(self.env))

        # TODO: Move block code for get attachment for to new API
        attachments = self._get_all_related_attachments()
        attachment_info = attachments.get_request_summary_info()

        returned_requests = []
        for returned_request in rec.root_request_id.related_request_ids:
            returned_requests.append({
                "id": returned_request.id,
                "name": returned_request.name,
                "name_request": returned_request.name_request,
                "state": returned_request.get_style_by_status(),
            })

        rework_requests = []
        for rework_request in rec.root_request_id.rework_request_ids:
            rework_requests.append({
                "id": rework_request.id,
                "name": rework_request.name,
                "name_request": rework_request.name_request,
                "state": rework_request.get_style_by_status(),
            })

        parent = {}
        if rec.parent_id.id:
            parent = {
                'id': rec.parent_id.id,
                'name': rec.parent_id.name,
                'display_type': rec.parent_id.display_type,
                'type': {
                    'code': rec.parent_id.type or '',
                    'name': type_label_dict.get(rec.parent_id.type, ''),
                },
            }

        if rec.partner_department_id:
            author_department_id = {
                "id": rec.partner_department_id.id or 0,
                "name": rec.partner_department_id.name or '',
                "code": rec.partner_department_id.code or '',
            }
        else:
            author_department_id = {
                "id": rec.author_department_id.id or 0,
                "name": rec.author_department_id.name or '',
                "code": rec.author_department_id.code or '',
            }

        process_date = ''
        if not rec.child_ids.ids:
            process_date = rec._get_date_modified()

        project = {}
        if rec.project_id:
            project = {
                'id': rec.project_id.id,
                'name': rec.project_id.name,
                'code': rec.project_id.code,
                'name_sap': rec.project_id.name_sap,
            }

        last_approval_request = self.get_last_approval_request()

        is_priority = False
        search_pin_request = self.env['information.pin.record'].search(
            [('pin_record_id', '=', rec.id), ('user_id', '=', self.env.uid), ('res_model', '=', 'request.request')],
            limit=1)
        if search_pin_request:
            is_priority = True

        res = {
            'state': rec.get_style_by_status(),
            "name_request": rec.name_request,
            "name": rec.name,
            "is_private": rec.is_private,
            "is_priority": is_priority,
            'last_approval_request': last_approval_request and {
                'id': last_approval_request.id,
                'name': last_approval_request.name,
                'user_id': {
                    'id': last_approval_request.user_id.id,
                    'name': last_approval_request.user_id.name,
                    'login': last_approval_request.user_id.user_id.login,
                    'avatar': last_approval_request.user_id.get_avatar_url(),
                },
                'department_id': {
                    'id': last_approval_request.assign_department.id,
                    'name': last_approval_request.assign_department.name,
                    'code': last_approval_request.assign_department.code,
                    'parent_name': last_approval_request.assign_department.parent_id.name,
                    'parent_code': last_approval_request.assign_department.parent_id.code
                },
                'actual_completion_date': lang.get_format_datetime_for_api(last_approval_request.actual_completion_date,
                                                                           type='datetime_format') or '',
                'reason': last_approval_request.get_reason_by_status()
            } or None,
            'type': {
                'code': rec.type or '',
                'name': type_label_dict.get(rec.type, ''),
            },
            'display_type': rec.display_type,
            "id": rec.id,
            "service_id": {
                "id": rec.service_id.id,
                "name": rec.service_id.name,
                "code": rec.service_id.code
            },
            "document_type_id": {
                'id': rec.document_type_id.id or 0,
                'name': rec.document_type_id.name or '',
            },
            "created_by_id": {
                "id": rec.created_by_id.id or 0,
                "name": rec.created_by_id.name or '',
                "status": self._employee_status_info(rec.created_by_id.employee_id.employee_status),
                "avatar": rec.created_by_id.get_avatar_url(),
                "login": rec.created_by_id.login or '',
                "email": rec.created_by_id.email or '',
                "user_department_id": {
                    'id': rec.created_by_id.current_department_id.id,
                    'name': rec.created_by_id.current_department_id.name,
                    'code': rec.created_by_id.current_department_id.code or '',
                }
            },
            'request_type': {
                'id': rec.type_id.id or 0,
                'name': rec.type_id.name or '',
                'code': rec.type_id.code or '',
                'undefined': rec.type_id.undefined
            },
            'project_management_id': {
                'id': rec.project_management_id.id or '',
                'name': rec.project_management_id.name or ''
            },
            'project_id': project,
            'milestone_id': {
                'id': rec.milestone_id.id or '',
                'name': rec.milestone_id.name or ''
            },
            "category_id": {
                "id": rec.category_id.id,
                "name": rec.category_id.name,
                "code": rec.category_id.code
            },
            "attribute_value_ids": attribute_value,
            "author_department_id": author_department_id,
            "assign_department_id": {
                "id": rec.assign_department.id or 0,
                "name": rec.assign_department.name or '',
                "code": rec.assign_department.code or '',
            },
            "create_uid": {
                "id": create_uid.id,
                "name": create_uid.name or '',
                "status": self._employee_status_info(create_uid.employee_id.employee_status),
                "avatar": create_uid.get_avatar_url(),
                "login": create_uid.login,
                "email": create_uid.email or create_uid_email,
                'user_department_id': {
                    'id': create_uid.current_department_id.id,
                    'name': create_uid.current_department_id.name,
                    'code': create_uid.current_department_id.code or '',
                }
            },
            "user_id": {
                "id": rec.user_id.id or 0,
                "name": rec.user_id.name or '',
                "status": rec.get_user_id_status(),
                'avatar': rec.user_id.get_avatar_url(),
                'login': rec.user_id.login,
                'email': rec.user_id.email or user_id_email,
                'user_department_id': {
                    'id': rec.user_id.current_department_id.id,
                    'name': rec.user_id.current_department_id.name,
                    'code': rec.user_id.current_department_id.code or '',
                }
            },
            'urgency_reason': rec.urgency_reason,
            'root_request_id': {
                'id': rec.root_request_id.id or 0,
                'name': rec.root_request_id.name or '',
            },
            "personal_responsible_id": {
                "id": rec.personal_responsible_id.id or 0,
                "name": rec.personal_responsible_id.name or '',
                "status": self._employee_status_info(rec.personal_responsible_id.employee_id.employee_status),
                'avatar': rec.personal_responsible_id.get_avatar_url(),
                'login': rec.personal_responsible_id.login or '',
                'email': rec.personal_responsible_id.email or '',
                'user_department_id': {
                    'id': rec.personal_responsible_id.current_department_id.id or 0,
                    'name': rec.personal_responsible_id.current_department_id.name or '',
                    'code': rec.personal_responsible_id.current_department_id.code or '',
                }
            },
            'original_request_id': {
                'id': rec.original_request_id.id or 0,
                'name': rec.original_request_id.name or ''
            },
            'performance_standard': rec.performance_standard,
            'number_of_artifacts': rec.number_of_artifacts,
            'actual_performance': rec.actual_performance,
            'employee_actual_complete_date': lang.get_format_datetime_for_api(
                rec.employee_actual_complete_date,
                type='datetime_format') or '',
            'counter_unit': {
                'id': rec.counter_unit_id.id or 0,
                'name': rec.counter_unit_id.name or '',
                'code': rec.counter_unit_id.code or '',
            },
            'default_impact': default_impact,
            'default_urgency': default_urgency,
            'request_text': rec.request_text,
            'date_modified': rec._get_date_modified(),
            'create_date': lang.get_format_datetime_for_api(rec.create_date, type='datetime_format') or '',
            'bas_from_date': lang.get_format_datetime_for_api(rec.bas_from_date, type='datetime_format') or '',
            'deadline_date': lang.get_format_datetime_for_api(rec.deadline_date, type='datetime_format') or '',
            'bas_limit_time': rec.get_bas_limit_time_format(),
            # "children": children,
            # 'additional_request': additional_request,
            'attachments': attachment_info,
            'messages': rec.get_messages_info(),  # TODO: Move request messages to new API
            'partner_name': rec.partner_name or '',
            'contract_department_sign': rec.contract_department_sign or '',
            'note': rec.note or '',
            'related_fund_id': {
                'id': rec.related_fund_request_id and rec.related_fund_id.id or 0,
                'name': rec.related_fund_request_id and rec.related_fund_id.name or '',
            },
            'fund_reason_id': {
                'id': rec.fund_reason_id.id,
                'name': rec.fund_reason_id.name,
            },
            'has_fund_advance': rec.has_fund_advance,
            'sla_status': rec.get_sla_status(),
            'type_undefined': rec.type_undefined,
            'returned_request_ids': returned_requests,
            'rework_request_ids': rework_requests,
            'parent_id': parent,
            'process_date': process_date,
            'pre_tax_value': rec.pre_tax_value,
            'after_tax_value': rec.after_tax_value
        }

        # TODO: Move fund info to new API
        fund_info = rec.get_fund_info()
        res.update(fund_info)

        # TODO: Move rating info to new API
        rating_info = rec.get_request_rating_info()
        res['rating_info'] = rating_info

        return res

    @ormcache('self.id')
    def _is_additional_request(self):
        """
        Check a request whether is additional request or not
        """
        self.ensure_one()

        if self.is_fund_advance_approval:
            return False

        if self.parent_id.id and not self.wkf_request:
            return True

        if self.parent_id.id:
            return self.parent_id._is_additional_request()

        if self.inverse_additional_request_id.id and \
                self.env.context.get('current_request_id', 0) == self.inverse_additional_request_id.id:
            return True

        return False

    @ormcache('self.id')
    def _get_full_workflow_step(self):
        """
        Calculate full workflow step path with safe tag_id inference.

        Only infers tag_id when:
        1. wkf_request = True (auto-generated workflow request)
        2. tag_id is NULL (missing tag - potential bug)
        3. Has sufficient info to infer (parent_stage_id, category_id, parent workflow)

        Returns empty string ('') for:
        - Additional requests (wkf_request=False)
        - Manual tasks (wkf_request=False)
        - Workflow requests without enough info to infer
        """
        self.ensure_one()

        # Case 1: No tag_id
        if not self.tag_id:
            # SAFETY CHECK: Only attempt inference for workflow requests
            if self.wkf_request:
                # This is a workflow request but missing tag_id - potential bug
                _logger.warning(
                    f"Request {self.id} ({self.name}) is workflow request but has no tag_id. "
                    f"Attempting to infer..."
                )

                # Try to infer tag_id
                inferred_tag_id = self._safe_infer_tag_id()

                if inferred_tag_id:
                    # Successfully inferred - use it
                    _logger.info(
                        f"Request {self.id}: Successfully inferred tag_id={inferred_tag_id}"
                    )
                    # Use inferred tag for calculation (don't modify DB)
                    tag = self.env['request.kind.line.tag'].browse(inferred_tag_id)
                else:
                    # Cannot infer - log error and return empty
                    _logger.error(
                        f"Request {self.id} ({self.name}) is workflow request "
                        f"but cannot infer tag_id - workflow_step will be empty"
                    )
                    return ''
            else:
                # Not a workflow request - empty workflow_step is expected
                # No warning needed
                return ''
        else:
            # Has tag_id - normal flow
            tag = self.tag_id

        # Continue with normal workflow_step calculation using 'tag'
        workflow = tag.kind_line_id
        if workflow and tag.stage_id:
            all_stages = workflow.tag_ids.mapped('stage_id').sorted(key=lambda s: s.sequence)
            try:
                stage_order = all_stages.ids.index(tag.stage_id.id) + 1
            except ValueError:
                stage_order = 1
        else:
            stage_order = 1

        current_step = str(tag.step) if tag.step else '1'
        current_level = f"{stage_order}.{current_step}"

        # Case 2: No parent → root level
        if not self.parent_id:
            return current_level

        # Case 3: Parent is not workflow request
        if not self.parent_id.wkf_request:
            return current_level

        # Case 4: Build full path recursively
        parent_full_step = self.parent_id._get_full_workflow_step()

        if parent_full_step:
            return f"{parent_full_step}.{current_level}"
        else:
            return current_level

    def _safe_infer_tag_id(self):
        """
        Safely infer tag_id from available information.

        Only infers when:
        - Has parent with workflow
        - Has parent_stage_id (set by workflow creation)
        - Has category_id

        @return: int (tag_id) or False
        """
        self.ensure_one()

        # Requirement 1: Must have parent_stage_id
        # This field is set by _prepare_subrequest_vals (line 1073)
        # If it's NULL, this was likely NOT created by workflow
        if not self.parent_stage_id:
            _logger.debug(
                f"Request {self.id}: Cannot infer tag_id - no parent_stage_id"
            )
            return False

        # Requirement 2: Must have category_id
        if not self.category_id:
            _logger.debug(
                f"Request {self.id}: Cannot infer tag_id - no category_id"
            )
            return False

        # Requirement 3: Must have parent with workflow
        if not self.parent_id or not self.parent_id.tag_id:
            _logger.debug(
                f"Request {self.id}: Cannot infer tag_id - no parent workflow"
            )
            return False

        parent_workflow = self.parent_id.tag_id.kind_line_id
        if not parent_workflow:
            _logger.debug(
                f"Request {self.id}: Cannot infer tag_id - parent has no workflow"
            )
            return False

        # Find tag matching: workflow + stage + category
        tag = self.env['request.kind.line.tag'].search([
            ('kind_line_id', '=', parent_workflow.id),
            ('stage_id', '=', self.parent_stage_id.id),
            ('category_id', '=', self.category_id.id)
        ], limit=1)

        if tag:
            _logger.info(
                f"Request {self.id}: Found matching tag {tag.id} "
                f"(workflow={parent_workflow.name}, stage={self.parent_stage_id.name}, "
                f"category={self.category_id.name})"
            )
            return tag.id
        else:
            _logger.warning(
                f"Request {self.id}: No matching tag found for "
                f"workflow={parent_workflow.id}, stage={self.parent_stage_id.id}, "
                f"category={self.category_id.id}"
            )
            return False
    def get_children_info_for_list(self, limit_recs=False, check_additional_request=False):
        self.ensure_one()

        children_list = []
        additional_request_list = []
        subtasks = self.child_ids

        for subtask in subtasks:
            if limit_recs:
                if (subtask.id not in limit_recs) and not bool(subtask.child_ids.ids):
                    continue

            subtask_detail = subtask.get_request_data_for_list(get_children=bool(subtask.child_ids.ids),
                                                               limit_recs=limit_recs)
            if subtask_detail.get('children', []) or (subtask.id in limit_recs if limit_recs else True):
                if not subtask._is_additional_request() or not check_additional_request:
                    children_list.append(subtask_detail)
                else:
                    additional_request_list.append(subtask_detail)

        children_list.sort(key=lambda child: child['id'])
        additional_request_list.sort(key=lambda child: child['id'])

        return children_list, additional_request_list

    def _get_subtask_group_info(self, key, group_subtasks):
        """

        @param key:
        @param group_subtasks:
        @return:
        """

        if key == -2:
            return {
                "department": {
                    "name": "Hồ sơ trình tạm ứng",
                    "code": None,
                    "id": -2,
                    "org_level": None,
                    "org_level_4": None
                },
                "subtask": group_subtasks[key]
            }

        department = self.env['hr.department'].search([('id', '=', key),
                                                       '|', ('active', '=', True),
                                                       ('active', '=', False)], limit=1)
        return {
            "department": {
                "name": department.name or "Chưa giao việc",
                "code": department.code or "",
                "id": department.id or -1,
                "org_level": department.org_level or 0,
                "org_level_4": department.org_level_4.id or 0,
            },
            "subtask": group_subtasks[key]
        }

    def _get_request_subtasks(self, task, org_level, view_type="web"):
        """
        @param task:
        @param org_level:
        @return:
        """
        group_additional_request_by_department = eval(
            self.env['ir.config_parameter'].sudo().get_param('request.show_group_additional_request_by_department')
        )

        if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_subtask_for_root')):
            task = task._get_roots()

        dict_children = OrderedDict()
        list_subtasks = []
        if self._is_single_request():
            subtasks = self
            if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_leaf_task_in_process_detail')):
                subtasks |= task.additional_request_ids._get_leafs()
            else:
                subtasks |= task.additional_request_ids
        else:
            subtasks = task.child_ids

        for subtask in subtasks.sorted(key=lambda x: x.id):
            if not subtask._is_additional_request():
                if view_type == 'app':
                    self._group_subtask_by_org_level_info(subtask, subtask.assign_department, org_level, dict_children,
                                                          get_additional_request=True, get_attachment_list=True,
                                                          verify_protected_reason=True)
                else:
                    self._group_subtask_by_org_level_info(subtask, subtask.assign_department, org_level, dict_children,
                                                          get_additional_request=False, get_attachment_list=False,
                                                          verify_protected_reason=False)

        for key in dict_children:
            list_subtasks.append(self._get_subtask_group_info(key, dict_children))

        return list_subtasks

    def _get_request_subtask_detail(self, task, org_level):
        """
        @param task:
        @param org_level:
        @return:
        """
        is_additional_request = self._is_additional_request()
        return self.get_child_request_detail_for_sublist(get_additional_request=not is_additional_request)

    def _get_request_additional_requests(self, task, org_level):
        """

        @param task:
        @param org_level:
        @return:
        """
        group_additional_request_by_department = eval(
            self.env['ir.config_parameter'].sudo().get_param('request.show_group_additional_request_by_department')
        )

        if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_subtask_for_root')):
            task = task._get_roots()

        dict_children = OrderedDict()
        dict_additional_children = OrderedDict()
        list_additional_children = []

        if self._is_single_request():
            subtasks = self
            if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_leaf_task_in_process_detail')):
                subtasks |= task.additional_request_ids._get_leafs()
            else:
                subtasks |= task.additional_request_ids
        else:
            if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_leaf_task_in_process_detail')):
                subtasks = task._get_leafs()
            else:
                subtasks = task.child_ids
        
        for subtask in subtasks.sorted(key=lambda x: (x.bas_from_date, x.id), reverse=True):
            if group_additional_request_by_department:
                self._group_subtask_by_org_level_info(subtask, subtask.assign_department, org_level,
                                                 dict_additional_children,get_additional_request=False,get_attachment_list=False, verify_protected_reason=False)

        if task.child_ids.ids:
            additional_requests = self.browse(task._get_additional_request_ids())
            if additional_requests:
                list_additional_children = additional_requests.sorted(key=lambda x: x.name).mapped(
                    lambda x: x.get_child_request_detail_for_sublist(get_additional_request=False,get_attachment_list=False, verify_protected_reason=False))
                
        list_additional_subtasks = []
        for key in dict_additional_children:
            list_additional_subtasks.append(self._get_subtask_group_info(key, dict_additional_children))

        return list_additional_subtasks or list_additional_children

    def _build_subtasks_group_info(self, task, org_level):
        """

        @param task:
        @param org_level:
        @return:
        """
        group_additional_request_by_department = eval(
            self.env['ir.config_parameter'].sudo().get_param('request.show_group_additional_request_by_department')
        )

        if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_subtask_for_root')):
            task = task._get_roots()

        dict_children = OrderedDict()
        dict_additional_children = OrderedDict()
        list_additional_children = []

        if self._is_single_request():
            subtasks = self
            if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_leaf_task_in_process_detail')):
                subtasks |= task.additional_request_ids._get_leafs()
            else:
                subtasks |= task.additional_request_ids
        else:
            if eval(self.env['ir.config_parameter'].sudo().get_param('request.show_leaf_task_in_process_detail')):
                subtasks = task._get_leafs()
            else:
                subtasks = task.child_ids

            # if task.id in subtasks.ids:
            #     subtasks = subtasks - task

        for subtask in subtasks.sorted(key=lambda x: (x.bas_from_date, x.id), reverse=True):
            if not subtask._is_additional_request():
                self._group_subtask_by_org_level_info(subtask, subtask.assign_department, org_level, dict_children)
            elif group_additional_request_by_department:
                self._group_subtask_by_org_level_info(subtask, subtask.assign_department, org_level,
                                                 dict_additional_children)

        if task.child_ids.ids:
            additional_requests = self.browse(task._get_additional_request_ids())
            if additional_requests:
                list_additional_children = additional_requests.sorted(key=lambda x: x.name).mapped(
                    lambda x: x.get_child_request_detail_for_sublist())

        list_subtasks = []
        for key in dict_children:
            list_subtasks.append(self._get_subtask_group_info(key, dict_children))

        list_additional_subtasks = []
        for key in dict_additional_children:
            list_additional_subtasks.append(self._get_subtask_group_info(key, dict_additional_children))

        return list_subtasks, list_additional_subtasks or list_additional_children

    def get_user_id_position(self):
        self.ensure_one()

        assign_department = self.assign_department.id

        main_user_position = {
            'id': self.user_id.employee_id.job_id.id or 0,
            'name': self.user_id.employee_id.job_id.name or ''
        }

        if not assign_department:
            return main_user_position

        assign_department_position = self.user_id.employee_id.employee_position_ids.filtered(
            lambda p: p.department_id.id == assign_department)
        if not assign_department_position:
            return main_user_position

        position = assign_department_position[0].job_id

        user_position = {
            'id': position.id,
            'name': position.name,
        }
        return user_position

    def _is_last_approval_request(self):
        """
        Check this request whether is last approval request or not.
        @return: boolean
        """
        self.ensure_one()
        return self.id == self._get_last_approval_request_id()

    def check_detail_request_security(self, raise_exception=True):
        # Validate recordset is not empty before ensure_one()
        if len(self) == 0 or not self.ids:
            if raise_exception:
                raise AccessError('Không tìm thấy bản ghi!')
            return False

        self.ensure_one()

        domain = []

        domain = self.with_context(active_request=False).add_department_rule(domain)

        domain = expression.OR(
            [domain, [('public', '=', True), ('assign_department', '=', self.env.user.current_department_id.id)]])

        domain = expression.AND([domain, ['|', '|',
                                          ('id', '=', self.id),
                                          ('id', 'child_of', self.id),
                                          ('id', 'parent_of', self.id)]])

        #check thêm điều kiện nhân viên đó có được đánh giá công việc
        request_rating = self.env['request.rating'].search([('request_id', '=', self.id), ('reviewer_id', '=', self.env.user.id)])
        check_result = self.search(domain, count=True)

        if not check_result and len(request_rating) == 0:
            raise AccessError('Bạn không có quyền nhìn bản ghi này!')

    def check_request_creator(self):
        return self.env.user.id == self.create_uid.id

    def reset_request_password(self, new_password):
        if self.env.user.id != self.create_uid.id:
            raise ValidationError('Bạn không có quyền thay đổi mật khẩu của bản ghi này!')
        elif not new_password or new_password is None:
            raise ValidationError('Vui lòng nhập mật khẩu mới cho bản ghi này!')
        else:
            new_encrypted_password = self.get_request_encrypted_password(new_password)
            self.write({'request_password': new_encrypted_password})
            if self.child_ids:
                self.child_ids.write({'request_password': new_encrypted_password})
            return self.id

    def get_data_for_detail_api(self, org_level=4, view_type='web', request_password=None):
        rec = self

        rec.check_detail_request_security()
        # check password
        if rec.default_impact == '3' and self.env.user.id != rec.create_uid.id:
            if request_password is None or not request_password:
                raise ValidationError('Bản ghi yêu cầu mật khẩu. Vui lòng nhập mật khẩu!')
            else:
                if not rec.check_request_password(request_password):
                    raise ValidationError('Mật khẩu không hợp lệ. Vui lòng kiểm tra lại mật khẩu!')

        # TODO: Move child request info to new API
        children, additional_request = self.with_context(current_request_id=self.id)._build_subtasks_group_info(rec, org_level)

        data = rec.get_request_detail_data(get_children=True)
        data.update(children=children, additional_request=additional_request)

        # TODO: Move request SLA changes to new API
        # get offer change deadline list of request
        offer_list = self.gel_offer_change_sla_list()
        flag_wait_approve = self.get_wait_approve_offer()
        data.update(offer_list=offer_list, flag_wait_approve=flag_wait_approve)

        return {
            'DATA': data,
            'VIEW': rec.get_views(view_type=view_type),
        }

    def _prepare_vals_for_update(self, data):
        if not self.started:  # request.started is True if request not started yet @@, good logic from 3s (shit)
            # prevent update workflow info after request is started
            for f in self._readonly_fields_started():
                if f in data:
                    data.pop(f)
        if 'assign_department_id' in data:
            assign_department_id = data.pop('assign_department_id')
            data['assign_department'] = assign_department_id
        vals = {}
        for fn in data:
            value = data[fn]
            if fn == 'list_attribute_id':
                fn = 'attribute_ids'
            if fn == 'list_attribute_value_id':
                fn = 'attribute_value_ids'
            if fn == 'request_password':
                value = self.get_request_encrypted_password(data[fn])
            if fn not in self._allow_fields_update():
                continue
            if self._fields[fn].type in ('one2many', 'many2many'):
                vals[fn] = [(6, 0, [i for i in value if i])]
            else:
                vals[fn] = value
        return vals

    def _delete_attachments(self, attachment_ids=None):
        """

        @param attachment_ids: list of int
        @return:
        """
        if not attachment_ids:
            return
        attachments = self.env['ir.attachment'].search([('id', 'in', attachment_ids)])
        return attachments.unlink()

    def update_data(self, request_id, data):
        """

        @param request_id: int
        @param data: dict
        @return:
        """
        request = self.search([('id', '=', request_id)])
        if not request:
            raise MissingError('Tác vụ với ID %s không tồn tại!' % request_id)
        if self.env.user.id not in (request.create_uid.id, request.s_user_id.id):
            raise PermissionError(f'Bạn không có quyền chỉnh sửa hồ sơ {request.name}!'
                                  f'\nChỉ người tạo hoặc chủ trì mới co quyền chỉnh sửa')

        if request.status != 'started':
            raise ValidationError(f'Không thể chỉnh sửa hồ sơ {request.name} do đã/đang được xử lý')
        if 'default_impact' in data and data.get('default_impact', False) == '3':
            request_password = data.get('request_password', False)
            if not request_password or request_password is None:
                raise ValidationError('Bản ghi yêu cầu mật khẩu. Vui lòng nhập mật khẩu!')
        vals = request._prepare_vals_for_update(data)
        res = request.write(vals)
        self.env['request.fund'].action_update(request_id, data.get('fund_lines', []))
        request._delete_attachments(data.get('to_delete_attachment_ids', []))
        return res

    def _group_subtask_by_org_level_info(self, task, assign_department, org_level, dict_children, get_additional_request=True,get_attachment_list=True,verify_protected_reason=True):
        if assign_department.org_level <= org_level:
            return self._check_group_department_info(assign_department.id, dict_children, task, get_additional_request=get_additional_request,get_attachment_list=get_attachment_list,verify_protected_reason=verify_protected_reason)
        return self._group_subtask_by_org_level_info(task, assign_department.parent_id, org_level, dict_children, get_additional_request=get_additional_request,get_attachment_list=get_attachment_list,verify_protected_reason=verify_protected_reason)

    def _check_group_department_info(self, department_id, dict_children, subtask, get_additional_request=True,get_attachment_list=True, verify_protected_reason=True):
        subtask_info = subtask.get_child_request_detail_for_sublist(get_children=True, get_additional_request=get_additional_request,get_attachment_list=get_attachment_list, verify_protected_reason=verify_protected_reason)

        if subtask.is_fund_advance_approval:
            if -2 in dict_children:
                dict_children[-2].append(subtask_info)
            else:
                dict_children[-2] = [subtask_info]
                dict_children.move_to_end(-2, False)  # move fund advance to first
            return dict_children

        if department_id in dict_children:
            dict_children[department_id].append(subtask_info)
        else:
            dict_children[department_id] = [subtask_info]
        return dict_children

    def _group_subtask_by_org_level_info_recursive(self, task, assign_department, org_level, dict_children, get_children=False, get_additional_request=True,get_attachment_list=True,verify_protected_reason=True):
        if assign_department.org_level <= org_level:
            return self._check_group_department_info_recursive(assign_department.id, dict_children, task, get_children=get_children, get_additional_request=get_additional_request,get_attachment_list=get_attachment_list,verify_protected_reason=verify_protected_reason)
        return self._group_subtask_by_org_level_info_recursive(task, assign_department.parent_id, org_level, dict_children, get_children=get_children, get_additional_request=get_additional_request,get_attachment_list=get_attachment_list,verify_protected_reason=verify_protected_reason)

    def _check_group_department_info_recursive(self, department_id, dict_children, subtask, get_children=False, get_additional_request=True,get_attachment_list=True, verify_protected_reason=True):
        subtask_info = subtask.get_child_request_detail_for_sublist(get_children=get_children, get_additional_request=get_additional_request,get_attachment_list=get_attachment_list, verify_protected_reason=verify_protected_reason)

        if subtask.is_fund_advance_approval:
            if -2 in dict_children:
                dict_children[-2].append(subtask_info)
            else:
                dict_children[-2] = [subtask_info]
                dict_children.move_to_end(-2, False)  # move fund advance to first
            return dict_children

        if department_id in dict_children:
            dict_children[department_id].append(subtask_info)
        else:
            dict_children[department_id] = [subtask_info]
        return dict_children

    def get_parent_department(self, department):
        if department.org_level == 4:
            data = department
        else:
            parent_department = department.parent_id
            result = self.get_parent_department(parent_department)
            data = result

        return data

    @api.model
    def get_all_departments(self, request_id):
        if not request_id:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu request_id!'
            }
            return res

        domain = ['|', ('parent_id', '=', request_id), ('id', '=', request_id)]
        requests = self.search(domain)

        department_ids = requests.mapped('assign_department')
        parent_departments = []
        for rec in department_ids:
            if rec.org_level <= 4:
                if rec in parent_departments:
                    continue
                parent_departments.append(rec)
            else:
                department = self.get_parent_department(rec)
                if department in parent_departments:
                    continue
                parent_departments.append(department)

        list_department = []
        for department in parent_departments:
            department_info = {
                'id': department.id,
                'name': department.name,
                'code': department.code,
            }
            list_department.append(department_info)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'department_list': list_department
        }
        return res

    @api.model
    def upload_request_action_attachments(self, attachments, request_id, request_action=None, **kwargs):
        request_obj = self.search([('id', '=', request_id)])
        #   Bo tam status = closed vi co nhung truong hop sau khi huy van ban roi phe duyet lai
        # if request_obj.closed or request_obj.flag_cancel or request_obj.flag_reject:
        if request_obj.flag_cancel or request_obj.flag_reject:
            raise ValidationError('Không thể đính kèm file khi đã thực hiện công việc!')

        created_attachments = self.env['ir.attachment']
        for att in attachments:
            attachment = request_obj.create_attachment_request(
                att.filename, base64.b64encode(att.stream.read()), request_action
            )
            attachment.write({
                "public": True,
                "is_approval": True
            })
            created_attachments |= attachment

        return created_attachments

    @api.model
    def get_approve_attachment_from_request(self, request_id):
        if not request_id:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm thấy request!'),
            }
        domain = [('res_model', '=', 'request.request'), ('res_id', '=', request_id), ('is_approval', '=', True)]
        attachments = self.env['ir.attachment'].search(domain)

        list_attachment = []
        for attachment in attachments:
            attachment_info = {
                'id': attachment.id,
                'file_name': attachment.name,
                'file': attachment.store_fname,
                'datas': attachment.datas,
            }
            list_attachment.append(attachment_info)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'department_list': list_attachment
        }

        return res

    @api.model
    def get_request_evaluation_work(self, request_id):
        if not request_id:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu param request_id!'
            }
        try:
            domain = [('id', '=', request_id)]
            request = self.env['request.request'].search(domain)

            vals = {
                "department_id": request.id,
                "executor_id": request.user_id.id,
                "quality_of_work": request.quality_of_work_by_executor,
                "comment": request.comment_by_executor,
                "personal_attitude": request.personal_attitude_by_executor,
                "comment_attitude": request.comment_attitude_by_executor,
                "progress_rate": request.progress_rate_by_executor
            }
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': e,
            }

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'data': vals
        }
        return res

    @api.model
    def action_evaluation_work(self, request_id, user_id, departments, quality_of_work, comment, personal_attitude,
                               comment_attitude, progress_rate):
        if not request_id:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu param request_id!'
            }
        try:
            if user_id:
                domain = [('id', '=', request_id)]
            elif departments:
                domain = ['|', ('id', '=', request_id), ('parent_id', '=', request_id)]
            else:
                domain = []
            request = self.env['request.request'].search(domain)
            if not request:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Không tìm thấy request phù hợp!'
                }
            if user_id is None and departments is None:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Thiếu param truyền vào'
                }
            elif departments:
                res = {}
                for rec in request:
                    department = rec.assign_department
                    if not department:
                        continue
                    if department.org_level <= 4:
                        if department.id not in res.keys():
                            res[department.id] = []
                        res[department.id].append(rec)
                    else:
                        parent_department = self.get_parent_department(department)
                        if parent_department.id not in res.keys():
                            res[parent_department.id] = []
                        res[parent_department.id].append(rec)

                for department_id in departments:
                    requests = res[department_id]

                    if not requests:
                        continue

                    for rec in requests:
                        rec.write({
                            "quality_of_work": quality_of_work,
                            "comment": comment,
                            "personal_attitude": personal_attitude,
                            "comment_attitude": comment_attitude,
                            "progress_rate": progress_rate,
                            "time_rate": datetime.now(),
                        })
            elif user_id:
                request.write({
                    "quality_of_work_by_executor": quality_of_work,
                    "comment_by_executor": comment,
                    "personal_attitude_by_executor": personal_attitude,
                    "comment_attitude_by_executor": comment_attitude,
                    "progress_rate_by_executor": progress_rate,
                    "executor_rate_id": user_id,
                    "time_rate_by_executor": datetime.now(),
                })
            else:
                pass

        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': e,
            }

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Đánh giá công việc thành công',
        }
        return res

    def create_done_attachment(self, attachments, request_action=None):
        self.ensure_one()
        try:
            attachment_ids = []
            for att in attachments:
                attachment = self.create_attachment_request(
                    att.filename, base64.b64encode(att.stream.read()), request_action
                )
                attachment.write({
                    "public": True,
                })
                attachment_ids.extend(attachment.ids)
            self.done_attachment_ids = [(6, False, attachment_ids)]

        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': e,
            }
        return {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Thêm file phê duyệt thành công'),
        }

    def get_done_attachment_from_request(self):
        self.ensure_one()

        attachments = self.done_attachment_ids

        list_attachment = []
        for attachment in attachments:
            attachment_info = {
                'id': attachment.id,
                'file_name': attachment.name,
                'file': attachment.store_fname,
                'datas': attachment.datas,
            }
            list_attachment.append(attachment_info)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'attachment_list': list_attachment
        }

        return res

    def get_done_approve_attachment_from_request(self):
        self.ensure_one()
        lang = get_lang(self.env)

        attachments = self.done_approve_attachment_ids

        attachment_list = []
        for attachment in attachments:
            create_date = lang.get_format_datetime_for_api(attachment.create_date, type='datetime_format')
            attachment_info = {
                'id': attachment.id,
                'file_name': attachment.name,
                'create_uid': {
                    'id': attachment.create_uid.id or "",
                    'name': attachment.create_uid.name or "",
                    'email': attachment.create_uid.email or "",
                    'login': attachment.create_uid.login,
                },
                'create_date': create_date,
                'file_size': attachment.file_size,
                'file': attachment.store_fname,
                'datas': attachment.datas,
            }
            attachment_list.append(attachment_info)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'attachment_list': attachment_list
        }

        return res

    # create wait done attachment
    def create_wait_done_attachment(self, attachments):
        self.ensure_one()
        try:
            attachment_ids = []
            for att in attachments:
                vals = {
                    "res_model": "request.request",
                    "res_id": self.id,
                    "name": att.filename,
                    "type": "binary",
                    "datas": base64.b64encode(att.stream.read()),
                    "public": True,
                }
                attachment = self.env['ir.attachment'].create(vals)
                attachment_ids.append(attachment.id)
            self.wait_done_attachment_ids = [(6, False, attachment_ids)]

        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': e,
            }
        return {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Thêm file chờ đánh giá thành công'),
        }

    # get wait done attachment
    def get_wait_done_attachment_from_request(self):
        self.ensure_one()

        attachments = self.wait_done_attachment_ids

        list_attachment = []
        for attachment in attachments:
            attachment_info = {
                'id': attachment.id,
                'file_name': attachment.name,
                'file': attachment.store_fname,
                'datas': attachment.datas,
            }
            list_attachment.append(attachment_info)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'attachment_list': list_attachment
        }

        return res

    def get_assign_department_info(self, request_type, parent_id, category_id, type_id, attribute_value_ids,
                                   department_id=None):
        """
        Override from 3s
        Auto fill department snd assignee when user creating task
        @param request_type:
        @param parent_id:
        @param category_id:
        @param type_id:
        @param attribute_value_ids:
        @param department_id:
        @return:
        """

        assign_department = False
        project_management_id = False
        user_id = False

        if request_type not in ('cms', 'service_desk', 'task', 'project'):
            raise ValidationError(_('Invalid request_type'))

        if parent_id:
            if not isinstance(parent_id, int):
                raise ValidationError(_('Invalid parent_id!'))

        if category_id:
            if not isinstance(category_id, int):
                raise ValidationError(_('Invalid category_id!'))

        if type_id:
            if not isinstance(category_id, int):
                raise ValidationError(_('Invalid type_id!'))

        if attribute_value_ids:
            if not isinstance(attribute_value_ids, list):
                raise ValidationError(_('Invalid attribute_value_ids!'))

        if not parent_id and not (project_management_id and request_type == 'task') and type_id and category_id:
            assignment_rule = self.env['generic.assign.policy'].get_assignment_rule(type_id, category_id, attribute_value_ids, department_id)
            assign_department = assignment_rule.department_id
            user_id = assignment_rule.assignment_code_id.employee_id.user_id

        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Cập nhật thông tin thành công'),
            'assign_department': False,
            'user_id': False
        }
        if assign_department:
            return_data['assign_department'] = {'id': assign_department.id, 'name': assign_department.name}
        if user_id:
            return_data['user_id'] = {'id': user_id.id, 'name': user_id.name}
        return return_data

    def default_assign_user(self, type_id, category_id, department_id, attribute_value_ids, project_id=None):
        """
        Override from 3s
        Auto fill assignee when user creating task
        @param type_id:
        @param category_id:
        @param department_id:
        @param attribute_value_ids:
        @param project_id:
        @return:
        """

        department = False
        if department_id:
            if not isinstance(department_id, int):
                raise ValidationError(_('Invalid department_id!'))
            department = self.env['hr.department'].search([('id', '=', department_id)])
            if not department:
                raise ValidationError(_('Sai thông tin Phòng ban thực hiện!'))
        else:
            raise MissingError(_('Không thấy thông tin Phòng ban thực hiện!'))

        if category_id:
            if not isinstance(category_id, int):
                raise ValidationError(_('Invalid category_id!'))
            if not self.env['request.category'].search([('id', '=', category_id)]):
                raise ValidationError(_('Sai thông tin Loại công việc!'))
        else:
            raise MissingError(_('Không thấy thông tin Loại công việc!'))

        if type_id:
            if not isinstance(category_id, int):
                raise ValidationError(_('Invalid type_id!'))
            if not self.env['request.type'].search([('id', '=', type_id)]):
                raise ValidationError(_('Sai thông tin Chủ đề!'))
        else:
            raise MissingError(_('Không thấy thông tin Chủ đề!'))

        assignment_code = self.env['assignment.rule.code'].get_assignment_code(
                type_id, category_id, department_id, attribute_value_ids
            )
        user_id = assignment_code.employee_id.user_id

        if project_id is not None:
            project = self.env['bas.project.management'].search([('id', '=', project_id)])
            if not project:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'ID dự án không tồn tại!',
                    'STATUS_CODE': '02'
                }
            if user_id.id not in project.member_user_ids.ids:
                user_id = self.env['res.users']
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Lấy thông tin người thực hiện thành công'),
            'user_id': False
        }
        if user_id.id:
            return_data['user_id'] = {'id': user_id.id, 'name': user_id.name}
        # trường hợp không tìm thấy người duyệt thì default là trường phòng
        else:
            if department and department.manager_id and department.manager_id.user_id:
                return_data['user_id'] = {'id': department.manager_id.user_id.id, 'name': department.manager_id.user_id.name}
        return return_data

    def get_returned_requests(self, filter_conditions={}, page=1, limit=20, sort=False):
        domain = self._prepare_domain_for_returned_requests(filter_conditions=filter_conditions)
        offset = limit * (page - 1) if (limit and page) else None
        records = self.search(domain, limit=limit, offset=offset, order=sort)
        total_records = self.search_count(domain)
        return {
            'records': records._formatted_requests_data(),
            'total_records': total_records
        }

    def _prepare_domain_for_returned_requests(self, filter_conditions):
        domain = []
        # Loai ho so goc
        domain.extend([('type', '=', 'cms'), ('parent_id', '=', False)])

        # Trạng thái: khác bản nháp
        domain.append(('status', '!=', 'started'))

        # Người tạo hoặc người chủ trì: User hiện tại
        current_user_id = self.env.user.id
        domain.extend(['|', ('created_by_id', '=', current_user_id),
                       ('s_user_id', '=', current_user_id)])

        keyword = filter_conditions['keyword'] if 'keyword' in filter_conditions else None
        if keyword and keyword.strip() != '':
            domain.extend(['|', ('name', 'ilike', keyword), ('name_request', 'ilike', keyword)])

        return domain

    def _formatted_requests_data(self):
        return [request._formatted_request_data() for request in self]

    def _formatted_request_data(self):
        return {
            "id": self.id,
            "name": self.name,
            "name_request": self.name_request,
            "state": self.get_style_by_status(),
        }

    def get_style_by_status(self):
        res = super().get_style_by_status()
        if not self.ids:
            return res
        self.ensure_one()

        #   Neu la cong viec ho so goc thi trang thai se lay theo trang thai cong viec cuoi cung hoac cong viec phe
        #   duyet cuoi cung lam trang thai cua ho so goc
        if self.id == self.root_request_id.id and self.type == 'cms' and self.child_ids.ids:
            if res.get('code') != 'doing':
                last_approval_request = self.get_last_approval_request()
                return last_approval_request.get_style_by_status()

        if res.get('code') == 'started':
            if (not self.parent_id and self.env.user.id == self.create_uid.id and self.type == 'cms'):
                res.update(name='Bản nháp', code='draft')
            elif self.env.user.id == self.user_id.id and self.active_to_noti:
                res['name'] = 'Cần tiếp nhận'
                res.update(name='Cần tiếp nhận', code='need_receive')
            else:
                res.update(name='Chờ tiếp nhận')
        elif res.get('code') == 'closed':
            if self.flag_closed_change_status == "approved_request_request":
                res.update(name='Duyệt', code='approved_request_request')
            elif self.flag_closed_change_status == "refuse_request_request":
                res.update(name='Không duyệt', code='refuse_request_request')
            elif self.flag_closed_change_status == "save_request_request":
                res.update(name='Lưu hồ sơ', code='save_request_request')
            elif self.flag_closed_change_status == "refuse_after_approved_request_request":
                res.update(name='Hủy sau duyệt', code='refuse_after_approved_request_request')
            else:
                res.update(name='Hoàn thành', code='closed')
            if res.get('code') != 'closed':
                state_style_list = self.env['access.info.screen'].get_states('request.request', 'detail_request')
                state_style_dict = dict((s['code'], s) for s in state_style_list)
                record_state_style = state_style_dict.get(res.get('code'), {}).copy()
                if record_state_style and record_state_style.get('light_mode', {}):
                    res.update(light_mode=record_state_style.get('light_mode', {}), dark_mode=record_state_style.get('dark_mode', {}))
        return res

    def _check_need_receive(self):
        res = super().get_style_by_status()
        if res.get('code') == 'started':
            if (not self.parent_id and self.env.user.id == self.create_uid.id and self.type == 'cms'):
                return False
            else:
                return True
        else:
            return False

    def has_workflow(self, type_id, category_id, attribute_ids, attribute_value_ids, department_id=None, assign_department_id=None):
        """
        Check workflow existence based on Type, Category, Department and Attribute Definitions.
        Modified: Now includes Attribute Values matching.
        """
        request_type = self.env['request.type'].browse(type_id)

        # Chuẩn hóa input attribute_ids thành set để so sánh
        if not isinstance(attribute_ids, list):
            attribute_ids = [attribute_ids]
        input_attr_set = set(attribute_ids)

        # THÊM: Chuẩn hóa attribute_value_ids
        if not isinstance(attribute_value_ids, list):
            attribute_value_ids = [attribute_value_ids]
        input_attr_val_set = set(attribute_value_ids)

        # Chuẩn hóa department_id
        input_dept_id = assign_department_id or False

        # Duyệt qua các cấu hình workflow (kind_line) của loại yêu cầu này
        for kind_line in request_type.kind_line_ids:
            if kind_line.active is False:
                continue
            # 1. Kiểm tra Category (Loại công việc)
            workflow_categ_ids = kind_line.categ_line_ids.mapped('categ_ids').ids
            if category_id:
                if category_id not in workflow_categ_ids:
                    continue
            else:
                if kind_line.categ_line_ids:
                    continue

            # 2. Kiểm tra Department (Phòng ban)
            #TODO: Check priority để lấy workflow
            workflow_dept_ids = self._get_department_root_list(kind_line.department_id)
            if not input_dept_id and kind_line.department_id:
                continue
            if input_dept_id and kind_line.department_id:
                if workflow_dept_ids and input_dept_id not in workflow_dept_ids.ids:
                    continue

            # 3. Kiểm tra Attributes (Các thuộc tính)
            config_attr_set = set(kind_line.attribute_ids.ids)
            if len(input_attr_set) < len(config_attr_set):
                if not input_attr_set.issubset(config_attr_set):
                    continue
            else:
                if input_attr_set != config_attr_set:
                    continue

            # 4. Kiểm tra Attribute Values (Giá trị thuộc tính)
            # Sử dụng attribute_value_ids trực tiếp
            config_attr_val_set = set(kind_line.attribute_value_ids.ids)
            if input_attr_val_set.issubset(config_attr_val_set):
                # Tìm thấy workflow phù hợp (Type, Cat, Dept, Attrs, Values)
                return True

        return False

    def _get_department_root_list(self, department_id):
        if not department_id:
            return self.env['hr.department']
        result = department_id
        while department_id.parent_id:
            result |= department_id.parent_id
            department_id = department_id.parent_id
        return result


    def _correct_attributes(self, attribute_ids, attribute_value_ids, fund_lines):
        """

        @param attribute_ids:
        @param attribute_value_ids:
        @param fund_lines:
        @return:
        """
        if fund_lines:
            fund_amount = 0.0
            for line in fund_lines:
                fund_amount += line.get('amount_fund')

            fund_attr = self.env['bas.attribute'].search([('is_fund', '=', True)], limit=1)

            # Check if fund attribute exists in system
            if not fund_attr:
                raise ValidationError(_("Cần thiết lập thuộc tính cho các chức năng nhiệm vụ liên quan đến tài chính có bổ sung ngân sách"))

            if fund_attr.id not in attribute_ids:
                attribute_ids.append(fund_attr.id)

            attribute_ids = list(set(attribute_ids))

            fund_attr_values = fund_attr.line_ids.mapped('attribute_value_id')
            request_fund_attr_value = fund_attr.get_attribute_value_by_number(fund_amount)
            attribute_value_ids.append(request_fund_attr_value.id)

            for i, att_value_id in enumerate(attribute_value_ids):
                if att_value_id in fund_attr_values.ids and att_value_id != request_fund_attr_value.id:
                    attribute_value_ids[i] = request_fund_attr_value.id
            attribute_value_ids = list(set(attribute_value_ids))

        return [a for a in attribute_ids if a], [v for v in attribute_value_ids if v]

    def action_push_notify(self, *args, **kwargs):
        """Do not push notify when preview workflow"""
        if self.env.context.get('preview_request_steps', False):
            return
        return super(RequestRequest, self).action_push_notify(*args, **kwargs)

    def _prepare_new_request_name(self, request_type):
        """

        @param request_type:
        @return:
        """
        if self.env.context.get('preview_request_steps', False):
            return f"preview_{self.env['request.utils'].get_random_hex_string(4)}"
        return super(RequestRequest, self)._prepare_new_request_name(request_type)

    def _get_preview_request_info(self, managed_departments, parent_step=None):
        """

        @param managed_departments:
        @param parent_step:
        @return:
        """
        lang = get_lang(self.env)
        if parent_step is None:
            parent_step = ''
        else:
            parent_step = parent_step + '.'
        childs = self.child_ids.filtered(lambda x: not x.is_private or x.assign_department.id in managed_departments.ids)
        step = parent_step + (self.tag_id.step or '1')
        deadline_date = lang.get_format_datetime_for_api(
            self.deadline_date, type='datetime_format') if self.deadline_date else ''
        return {
            'name': self.name,
            'user': {
                'id': self.user_id.id,
                'name': self.user_id.name,
                'avatar': self.user_id.get_avatar_url()
            },
            'department': {
                'id': self.assign_department.id,
                'name': self.assign_department.name,
                'code': self.assign_department.code
            },
            'sla': self.get_bas_limit_time_format(self.bas_limit_time) if not childs else None,
            'bas_from_date': self.bas_from_date,
            'deadline_date': deadline_date if not childs else None,
            'request_category': {
                'id': self.category_id.id,
                'name': self.category_id.name,
                'code': self.category_id.code
            },
            'stage': {
                'id': self.tag_id.stage_id.id,
                'name': self.tag_id.stage_id.name,
                'step': step
            },
            'step': step,
            'childs': [child._get_preview_request_info(managed_departments, step) for child in childs.sorted(key=lambda x: (int(x.tag_id.step or "0"), x.tag_id.stage_id.id ))]
        }

    def _get_workflow_step_info(self):
        """

        @param managed_departments:
        @return:
        """
        managed_departments = self.env.user.get_current_managed_departments()
        childs = self.child_ids.filtered(lambda x: not x.is_private or x.assign_department.id in managed_departments.ids)
        if childs:
            return [child._get_preview_request_info(managed_departments) for child in childs.sorted(key=lambda x: (int(x.tag_id.step or "0"), x.tag_id.stage_id.id))]
        else:
            return [self._get_preview_request_info(managed_departments)]

    def _prepare_request_vals_for_preview(self, data):
        attribute_ids = data.get('attribute_ids', [])
        attribute_value_ids = data.get('attribute_value_ids', [])
        fund_lines = data.get('fund_lines', [])
        attribute_ids, attribute_value_ids = self._correct_attributes(
            attribute_ids, attribute_value_ids, fund_lines
        )
        if len(attribute_ids) != len(attribute_value_ids):
            raise ValidationError('Bạn chưa chọn đủ giá trị thuộc tính cho hồ sơ/công việc/dịch vụ!')

        deadline_date = data.get('deadline_date', False)
        if not bool(deadline_date):
            deadline_date = False

        start_stage = self.env['request.stage'].search(['|', ('started', '=', True), ('code', '=', 'BD')],
                                                       limit=1)
        vals = {
            'stage_id': start_stage.id,
            'type': data.get('type', False),
            'type_id': data.get('type_id', False),
            'category_id': data.get('category_id', False),
            'service_id': data.get('service_id', False),
            'attribute_ids': [(6, 0, attribute_ids)],
            'attribute_value_ids': [(6, 0, attribute_value_ids)],
            'assign_department': data.get('department_id', False),
            'user_id': data.get('user_id'),
            'deadline_date': deadline_date,
            'default_urgency': data.get('default_urgency', False),
            'default_impact': data.get('default_impact', "1"),
            'name_request': '(Preview)',
            'request_text': '(Preview)',
            'author_department_id': self.env.user.current_department_id.id,
            'created_by_id': self.env.user.id
        }
        return vals

    def _check_for_create_fund_advance_request(self):
        if self.env.context.get('preview_fund_advance_request') and not self.parent_id.id:
            return True
        return super(RequestRequest, self)._check_for_create_fund_advance_request()

    def preview_request_workflow_steps(self, data):
        """

        @param data:
        @return:
        """
        error_msg = self._validate_vals_create_request_api(data)
        if error_msg:
            raise ValidationError(error_msg)

        # Simulate request for preview
        vals = self._prepare_request_vals_for_preview(data)
        fund_advance = bool(sum([fund_line.get('amount_advance', 0) for fund_line in data.get('fund_lines', [])]))
        request = self.with_context(preview_request_steps=True).create(vals)
        if request.type == 'cms':
            request.with_context(preview_request_steps=True, force_do_action=True,
                                 preview_fund_advance_request=fund_advance).action_start()
        else:
            workflow = request._get_workflow()
            workflow_lines = workflow.get_workflow_lines(request.category_id, request.attribute_value_ids)
            if workflow_lines.ids:
                request.with_context(preview_request_steps=True, force_do_action=True).action_start()

        # Get preview
        preview_workflow = request._get_workflow_step_info()

        # Discard all preview data
        self.env.cr.rollback()

        return preview_workflow

    def export_request_processing_info(self, *args, **kwargs):
        """

        @return:
        """
        params = json.loads(kwargs.get('params'))
        request_ids = params.get('request_ids', [])

        if isinstance(request_ids, int):
            request_ids = [request_ids]

        requests = self.search([('id', 'in', request_ids)], order='name')
        missing_request_ids = list(set(request_ids) - set(requests.ids))
        if missing_request_ids:
            raise MissingError(f'Công việc vơí ID(s) {missing_request_ids} không tồn tại trong hệ thống!')
        main_request = requests.filtered(lambda x: not x.root_request_id.original_request_id.id)
        additional_request = requests - main_request
        root_request = main_request.mapped('root_request_id')
        if (additional_request.ids and not all(
                [a.root_request_id.original_request_id.id in main_request.ids for a in additional_request])) or len(
                root_request.ids) > 1:
            raise ValidationError('Không thể xuất kết quả xử lý cho nhiều Hồ sơ/Giao việc/Dịch vụ hỗ trợ cùng lúc')
        return root_request._show_report('pdf',
                                         'ai_request_api.report_request_results_action',
                                         f'[{root_request.name}] Ket-qua-xu-ly.pdf',
                                         data={'requests': requests})

    def format_datetime(self, value):
        """

        @param value:
        @return:
        """
        return self.env['request.utils'].convert_client_datetime(value)

    def get_last_approval_request(self):
        return self.browse(self._get_last_approval_request_id())

    #   Function lay cong viec co loai cong viec phe duyet cuoi cung hoac cong viec cuoi cung trong luong ho so
    #   Logic: Ca ho so se phu thuoc cong viec phe duyet cuoi cung trong luong ho so, neu luong ho so ko co loai
    #   cong viec phe duyet thi se lay ra cong viec cuoi cung trong luong ho so
    @ormcache('self.root_request_id.id')
    def _get_last_approval_request_id(self):
        #   Lay ra toan bo cong viec phe duyet trong luong ho so
        all_approval_requets = self.get_all_approval_request_in_workflow_request()
        if all_approval_requets:
            return all_approval_requets[0].id
        else:
            return self._get_last_request_id()

    @ormcache('self.root_request_id.id')
    def _get_last_request_id(self):

        requests = self.search([
            ('root_request_id', '=', self.root_request_id.id),
            ('is_leaf', '=', True),
            ('next_request_ids', '=', False),
            ('is_fund_advance_approval', '=', False),
            ('wkf_request', '=', True),
            ('bypass_rejection', '=', False)
        ], order='actual_completion_date desc')
        for request in requests:
            if request._is_additional_request():
                continue
            elif request.is_private:
                return request.parent_id.id
            else:
                return request.id
        else:
            return []

    #   Lay ra tat ca cac cong viec co loai cong viec phe duyet trong luong ho so
    def get_all_approval_request_in_workflow_request(self):

        #   Get ID Request Category Approval
        category_for_last_request_ids = []
        category_for_last_request = self.env['ir.config_parameter'].sudo().get_param(
            'ai_request_api.request_category_for_last_approved_request', [])
        if category_for_last_request:
            category_for_last_request = category_for_last_request.split(',')
            for rec in category_for_last_request:
                if rec.isdigit():
                    category_for_last_request_ids.append(int(rec))

        requests = self.search([
            ('root_request_id.id', '=', self.root_request_id.id),
            ('bypass_rejection', '=', False),
            ('category_id', 'in', category_for_last_request_ids),
            ('wkf_request', '=', True)
        ], order='id desc')
        for req in requests:
            if req._is_additional_request():
                requests = requests - req

        return requests

    def get_request_history_records(self, keyword=None, limit=20, page=1, sort='timelog asc', count=True):
        pass

    def export_request_report(self, *args, **kwargs):
        """

        @param args:
        @param kwargs:
        @return:
        """
        params = json.loads(kwargs.get('params'))
        request_id = params.get('request_id', False)
        include_history = params.get('include_history', False)

        request = self.search([('id', '=', request_id)])
        if not request.id:
            raise MissingError(f'Hồ sơ với ID {request_id} không tồn tại trong hệ thống!')

        request._check_request_security(['download_report'])
        request.check_detail_request_security()
        if self._context.get('file', False) == 'html':
            return request._show_report('html',
                                        'ai_request_api.report_request_report_action',
                                        f'[{request.name}] To-trinh.html',
                                        data={'request': request, 'include_history': include_history})
        else:
            return request._show_report('pdf',
                                    'ai_request_api.report_request_report_action',
                                    f'[{request.name}] To-trinh.pdf',
                                    data={'request': request, 'include_history': include_history})

    def offer_change_deadline(self, deadline_date, reason=False):
        convert_string_to_datetime = datetime.strptime(deadline_date, '%Y-%m-%d %H:%M:%S')
        # self._check_deadline_date_coincide_holiday_public(convert_string_to_datetime)
        res = super(RequestRequest, self).offer_change_deadline(deadline_date, reason)
        return res

    #   Lay ra danh sach nguoi duoc gan theo ID cong viec
    def get_list_users_hashtag(self, request_id, filter_condition=None, limit=30, page=1, sort='name'):
        """
        @return:
        list user hashtag
        """
        searched_request = self.search([('id', '=', request_id)])
        if not searched_request:
            raise ValidationError(f'Công việc với ID {request_id} không tồn tại trong hệ thống!')

        keyword = None
        if 'keyword' in filter_condition:
            keyword = filter_condition.get('keyword')

        offset = limit * (page - 1) if (limit and page) else None
        domain = searched_request._prepare_domain_for_hashtag(keyword)

        users = self.env['res.users'].search(domain, limit=limit, offset=offset, order=sort)
        count_users = self.env['res.users'].search(domain, count=True)

        return {
            "records": [user._get_info() for user in users],
            "total_records": count_users
        }

    def _prepare_domain_for_hashtag(self, keyword=None):
        """

        """
        list_fields = ["create_uid", "user_id", "s_user_id", "created_by_id"]
        related_requests = self.env['request.request'].search(
            [('root_request_id', '=', self.root_request_id.id)])
        users = self.env['res.users']
        for f in list_fields:
            users |= related_requests.mapped(f)
        users = users - self.env.user
        domain = [('id', 'in', users.ids)]

        if keyword is not None:
            domain = expression.AND([domain, ['|', '|', ('name', 'ilike', keyword), ('login', 'ilike', keyword),
                                              ('email', 'ilike', keyword)]])

        return domain

    #   API danh dau uu tien cong viec
    def pin_request_request(self, is_priority=None):

        self.check_detail_request_security()
        if is_priority is not None:
            pin_request = self.env['information.pin.record'].search(
                [('res_model', '=', "request.request"), ('pin_record_id', '=', self.id),
                 ('user_id', '=', self.env.uid)], limit=1)

            if is_priority:
                if pin_request:
                    return True
                self.env['information.pin.record'].create({
                    'res_model': "request.request",
                    'pin_record_id': self.id,
                    'user_id': self.env.uid
                })
                if self.id != self.root_request_id.id:
                    pin_parent_request = self.env['information.pin.record'].search(
                        [('res_model', '=', "request.request"), ('pin_record_id', '=', self.root_request_id.id),
                         ('user_id', '=', self.env.uid)], limit=1)
                    if not pin_parent_request:
                        self.env['information.pin.record'].create({
                            'res_model': "request.request",
                            'pin_record_id': self.root_request_id.id,
                            'user_id': self.env.uid
                        })
            else:
                if pin_request:
                    pin_request.unlink()
        return True

    #   Function kiem tra cong viec co loai cong viec phe duyet cuoi cung trong luong ho so
    def _is_last_approval_request_in_workflow_request(self):
        #   Get ID Request Category Approval
        category_for_last_request_ids = []
        category_for_last_request = self.env['ir.config_parameter'].sudo().get_param(
            'ai_request_api.request_category_for_last_approved_request', [])
        if category_for_last_request:
            category_for_last_request = category_for_last_request.split(',')
            for rec in category_for_last_request:
                if rec.isdigit():
                    category_for_last_request_ids.append(int(rec))

        requests = self.search([
            ('root_request_id.id', '=', self.root_request_id.id),
            ('bypass_rejection', '=', False),
            ('wkf_request', '=', True),
            ('category_id', 'in', category_for_last_request_ids)
        ], order='id desc')
        for req in requests:
            if req._is_additional_request():
                continue
            else:
                if self.id == req.id:
                    return True
                else:
                    return False
        return False

    #   API chuyen trang thai ho so
    def action_change_status_request_request(self, request_id, action_type, reason=False, files=None):
        if not request_id:
            raise MissingError('Chưa nhập mã công việc!')
        search_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        if not search_request:
            raise ValidationError(_('Không tìm thấy công việc trong hệ thống!'))
        if search_request.root_request_id.type != 'cms':
            raise ValidationError(_('Công việc gốc không phải là hồ sơ!'))

        if search_request.user_id.id != self.env.user.id:
            raise PermissionError(_('Bạn không có quyền thực hiện phê duyệt bước này!'))

        # if not search_request._is_last_approval_request():
        #     raise PermissionError(_('Đây không phải công việc cuối cùng trong hồ sơ!'))

        all_actions = ['action_approved_request_request', 'action_refuse_request_request',
                       'action_save_request_request', 'action_refuse_after_approved_request_request']
        action_require_reason = ['action_refuse_request_request', 'action_save_request_request',
                                 'action_refuse_after_approved_request_request']
        if action_type not in all_actions:
            raise ValidationError(_('Thông tin loại thao tác không đúng!'))
        if not reason and action_type in action_require_reason:
            raise MissingError('Chưa nhập nội dung ý kiến!')
        # attachment = []
        # if files is not None:
        #     filedatas = request.httprequest.files.getlist('files')
        #     for att in filedatas:
        #         self.env['bas.token'].validate_file_extension(att.filename)
        #         attm = search_request.root_request_id.create_attachment_request(att.filename,
        #                                                                         base64.b64encode(att.stream.read()),
        #                                                                         'action_done')
        #         attm.write({
        #             "public": True,
        #             "is_approval": True
        #         })
        #         attachment.extend(attm.ids)
        action_change_status = self.env['action.change.status.request'].create({
            'action_request_id': search_request.root_request_id.id,
            'reason': reason,
            'executor_id': self.env.user.id,
            'action_type': action_type,
            # 'attachment_ids': attachment
        })
        search_request.root_request_id.action_change_status_ids = [(4, action_change_status.id)]

        if search_request.status == "started":
            search_request.action_start()
        if not search_request.wkf_request and not search_request.child_ids.ids:
            self.env['request.request'].with_context(request_action='action_confirm_done').create_comment_request(
                self.env.user, request_id, f'Ý kiến xác nhận hoàn thành: {reason}', files
            )
            search_request.with_context(confirm_done=True, action_change_status_request=True).action_close(reason)
        else:
            search_request.with_context(confirm_done=True, action_change_status_request=True).action_close(reason)

        update_vals = {}
        if reason:
            reason_field = 'confirm_done_reason' if search_request.stage_id.waiting_done else 'done_reason'
            update_vals[reason_field] = reason
            search_request.write(update_vals)
            search_request.root_request_id.write(update_vals)

        text_return = True
        bas_type = ""
        if action_type == "action_approved_request_request":
            search_request.write({
                'flag_closed_change_status': 'approved_request_request',
            })
            search_request.root_request_id.write({
                'flag_closed_change_status': 'approved_request_request',
            })
            text_return = "Phê duyệt hồ sơ thành công"
            bas_type = "approved_request_request"
        elif action_type == "action_refuse_request_request":
            search_request.write({
                'flag_closed_change_status': 'refuse_request_request',
            })
            search_request.root_request_id.write({
                'flag_closed_change_status': 'refuse_request_request',
            })
            text_return = "Từ chối phê duyệt hồ sơ thành công"
            bas_type = "refuse_request_request"
        elif action_type == "action_save_request_request":
            search_request.write({
                'flag_closed_change_status': 'save_request_request',
            })
            search_request.root_request_id.write({
                'flag_closed_change_status': 'save_request_request',
            })
            text_return = "Lưu hồ sơ thành công"
            bas_type = "save_request_request"
        elif action_type == "action_refuse_after_approved_request_request":
            search_request.write({
                'flag_closed_change_status': 'refuse_after_approved_request_request',
            })
            search_request.root_request_id.write({
                'flag_closed_change_status': 'refuse_after_approved_request_request',
            })
            text_return = "Hủy sau duyệt hồ sơ thành công"
            bas_type = "refuse_after_approved_request_request"

        self.env['request.request'].add_action_reason(request_id=search_request.id, reason=reason, files=files)

        # get all personal responsible id of tasks which is not done yet
        receiver_ids = search_request.root_request_id.child_ids.filtered(lambda task: task.status == "doing" 
                or task.status == "save_request_request" or task.status == "started"
                or task.status == "waiting_done"  or task.status == "flag_active").mapped('personal_responsible_id').ids
        receiver_ids.append(search_request.root_request_id.mapped('personal_responsible_id').id)
        if search_request.user_id:
            receiver_ids.append(search_request.user_id.id)

        if hasattr(search_request, 's_user_id') and search_request.s_user_id:
            receiver_ids.append(search_request.s_user_id.id)
        if hasattr(search_request, 'created_by_id') and search_request.created_by_id:
            receiver_ids.append(search_request.created_by_id.id)
        if search_request.create_uid:
            receiver_ids.append(search_request.create_uid.id)
            # [THÊM MỚI] Thêm Followers (Người theo dõi)
        if search_request.message_partner_ids:
            follower_users = self.env['res.users'].search(
                [('partner_id', 'in', search_request.message_partner_ids.ids)])
            receiver_ids.extend(follower_users.ids)

        # Remove duplicates
        receiver_ids = list(set(receiver_ids))
        # if self.env.user.id in receiver_ids:
        #     receiver_ids.remove(self.env.user.id)
        self.env['bas.push.noti'].action_push_noti(action_type=bas_type,
                                                   res_id=search_request.root_request_id.id,
                                                   user_ids=receiver_ids)
        return {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _(text_return)
        }

    def get_reason_approved_request_request_email(self):
        executor_name = ""
        data_reason = ""
        filter_reason = self.action_change_status_ids.filtered(
            lambda u: u.action_type == 'action_approved_request_request')
        if filter_reason:
            data_reason = filter_reason[0].reason
            executor_name = filter_reason[0].executor_id.partner_id.name

        return executor_name, data_reason

    def get_reason_refuse_request_request_email(self):
        executor_name = ""
        data_reason = ""
        filter_reason = self.action_change_status_ids.filtered(
            lambda u: u.action_type == 'action_refuse_request_request')
        if filter_reason:
            data_reason = filter_reason[0].reason
            executor_name = filter_reason[0].executor_id.partner_id.name

        return executor_name, data_reason

    def get_reason_save_request_request_email(self):
        executor_name = ""
        data_reason = ""
        filter_reason = self.action_change_status_ids.filtered(lambda u: u.action_type == 'action_save_request_request')
        if filter_reason:
            data_reason = filter_reason[0].reason
            executor_name = filter_reason[0].executor_id.partner_id.name

        return executor_name, data_reason

    def get_reason_refuse_after_approved_request_request_email(self):
        executor_name = ""
        data_reason = ""
        filter_reason = self.action_change_status_ids.filtered(
            lambda u: u.action_type == 'action_refuse_after_approved_request_request')
        if filter_reason:
            data_reason = filter_reason[0].reason
            executor_name = filter_reason[0].executor_id.partner_id.name

        return executor_name, data_reason

    def is_approved(self):
        """
        Checking for all last request in wkf is closed
        @return:
        """
        last_approval_request = self.get_last_approval_request()
        if last_approval_request.status == 'closed':
            return True

        return all([r.closed or r.bypass_rejection for r in self._get_leafs().filtered(
            lambda x: x.wkf_request and not x.next_request_ids.ids and not x._is_additional_request())]
        )
