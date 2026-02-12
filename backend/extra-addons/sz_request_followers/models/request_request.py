# Created by trananhdung on 26/07/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import MissingError, ValidationError, UserError
from odoo.osv import expression


class RequestRequest(models.Model):
    _inherit = 'request.request'

    follower_ids = fields.Many2many(comodel_name='res.users', relation='request_follower',
                                    column1='request_id', column2='user_id', string=_('Followers'))
    follower_detail_ids = fields.One2many(comodel_name='request.follower', inverse_name='request_id',
                                          string=_('Follower Details'))

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'action_add_followers',
            'get_user_for_following_request',
            'list_follower_request',
            'action_remove_followers'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'action_add_followers': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_user_for_following_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'list_follower_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_remove_followers': ['sz2_servicedesk_customize.res_permissions_request_general']
        })
        return published_action_permissions

    def _get_common_domain(self, active_request=True):
        """
        Add domain for followers
        """
        domain = super(RequestRequest, self)._get_common_domain(active_request)
        self.env.cr.execute(
            '''SELECT request_id FROM request_follower WHERE user_id = %s''',
            (self.env.user.id,)
        )
        followed_request_ids = [x[0] for x in self.env.cr.fetchall()]
        domain = expression.OR([domain, ['|', ('id', 'in', followed_request_ids),
                                         ('root_request_id', 'in', followed_request_ids)]])
        return domain

    def _get_follower_details(self):
        followers = []
        group_department_model = self.env['bas.group.department']
        for u in self.follower_ids.sorted(key=lambda x: x.login):

            main_department = group_department_model.search([('user_id', '=', u.id),
                                                             ('is_main_department', '=', True)], limit=1).department_id
            followers.append({
                'id': u.id,
                'name': u.name,
                'avatar': u.get_avatar_url(),
                'login': u.login,
                'email': u.partner_id.email or '',
                'job': {
                    'id': u.employee_id.job_id.id or 0,
                    'name': u.employee_id.job_id.name or '',
                },
                'main_department': {
                    'id': main_department.id,
                    'name': main_department.name,
                    'code': main_department.code,
                }
            })
        return followers

    def get_request_detail_data(self, get_children=False, limit_recs=False):
        """

        @param get_children:
        @param limit_recs:
        @return:
        """
        res = super(RequestRequest, self).get_request_detail_data(get_children, limit_recs)
        res.update(follower_ids=self._get_follower_details(),
                   is_view_follower=self._check_permission_add_follower(check_viewer=True))
        return res

    def get_child_request_detail_for_sublist(self, get_children=False, limit_recs=False, get_additional_request=True, get_attachment_list=True, verify_protected_reason=True):
        """

        @param get_children:
        @param limit_recs:
        @return:
        """
        res = super(RequestRequest, self).get_child_request_detail_for_sublist(get_children, limit_recs, get_additional_request, get_attachment_list, verify_protected_reason)
        res.update(follower_ids=self._get_follower_details(),
                   is_view_follower=self._check_permission_add_follower(check_viewer=True))
        return res

    def get_data_additional_request(self):
        res = super(RequestRequest, self).get_data_additional_request()
        if res:
            for record in res:
                search_request = self.env['request.request'].search([('id', '=', record['id'])], limit=1)
                record.update(follower_ids=search_request._get_follower_details(),
                              is_view_follower=search_request._check_permission_add_follower(check_viewer=True))
        return res

    # Lấy ra danh sách những người được theo dõi theo phòng ban nhận và phòng ban yêu cầu
    # def get_list_department_following_request(self):
    #     list_department_following_request = None
    #     list_parent_department_following_request = []
    #
    #     if not self.root_request_id.type == 'cms':
    #         return list_department_following_request
    #
    #     search_relative_request = self.env['request.request'].search([('root_request_id', '=', self.root_request_id.id)])
    #     if not search_relative_request:
    #         return list_department_following_request
    #
    #     list_author_department_id = search_relative_request.mapped('author_department_id.id')
    #     list_assign_department_id = search_relative_request.mapped('assign_department.id')
    #     list_parent_department_following_request.extend(list_author_department_id)
    #     list_parent_department_following_request.extend(list_assign_department_id)
    #
    #     list_department_following_request = self.env['hr.department'].search(
    #         [('id', 'child_of', list_parent_department_following_request)]).ids
    #     return list_department_following_request

    def _check_permission_add_follower(self, check_viewer=False, assigner_id=None):
        """
                        Check with BA the rule for adding follower
        @return:
        """
        list_user_allowed_to_add_follower = self.env['res.users']
        search_relative_request = self.env['request.request'].search(
            [('root_request_id', '=', self.root_request_id.id)])
        if not search_relative_request:
            raise PermissionError(
                        _('Không tìm thấy thông tin của bộ công việc này!'))

        for request in search_relative_request:
            list_user_allowed_to_add_follower |= request.s_user_id | request.created_by_id | request.user_id | request.create_uid

        if check_viewer:
            if self.env.uid not in list_user_allowed_to_add_follower.ids:
                return True
            else:
                return False

        if self.env.uid not in list_user_allowed_to_add_follower.ids:
            if assigner_id is None:
                raise PermissionError(
                    _(f'Người dùng không có quyền thêm hoặc xóa người theo dõi hồ sơ {self.name}!'))

    def get_user_for_following_request(self, keyword=None, limit=20, page=1):
        """
        Get list of users for adding as followers with search by name, email, and job title
        @return:
        """
        self.check_detail_request_security()
        self._check_permission_add_follower()

        followed_users = self.s_user_id | self.created_by_id | self.user_id | self.follower_ids
        # domain = [('id', 'not in', followed_users.ids)]
        domain = []
        if keyword and keyword.strip():
            # Search by name, email (login), partner email, or job title
            domain.extend([
                '|', ('partner_id.name', 'ilike', keyword),
                '|', ('login', 'ilike', keyword),
                '|', ('partner_id.email', 'ilike', keyword),
                ('employee_id.job_id.name', 'ilike', keyword)
            ])

        offset = (limit * (page - 1)) if limit else None
        users = self.env['res.users'].search(domain, limit=limit, offset=offset)
        user_count = self.env['res.users'].search_count(domain)
        user_records = []
        for user in users:
            main_department = self.env['bas.group.department'].search([('user_id', '=', user.id),
                                                                       ('is_main_department', '=', True)],
                                                                      limit=1).department_id
            user_records.append({
                'id': user.id,
                'name': user.partner_id.name,
                'login': user.login,
                'email': user.partner_id.email,
                'avatar': user.get_avatar_url(),
                'main_department': {
                    'id': main_department.id,
                    'name': main_department.name,
                    'code': main_department.code
                },
                'job': {
                    'id': user.employee_id.job_id.id or 0,
                    'name': user.employee_id.job_id.name or '',
                },
                'available': user.id not in followed_users.ids
            })
        return {
            'records': user_records,
            'total_records': user_count
        }

    def action_add_followers(self, user_ids, note=False, assigner_id=None):
        """

        @param user_ids: int for list of int
        @param note: string - nullable
        @param note: assigner_id - id
        @return:
        """
        self.ensure_one()
        if assigner_id is not None:
            self._check_permission_add_follower(assigner_id=assigner_id)
        else:
            self.check_detail_request_security()
            self._check_permission_add_follower()
        if not isinstance(user_ids, list):
            user_ids = [user_ids]
        user_model = self.env['res.users']
        follower_ids = []
        for uid in user_ids:
            user = user_model.search([('id', '=', uid), '|', ('active', '=', True), ('active', '=', False)])
            if not user.id:
                raise MissingError(_('Người dùng với ID %s không tồn tại trong hệ thống') % uid)
            if not user.active:
                raise UserError(_('Người dùng: %s chưa được kích hoạt trong hệ thống') % user.name)
            if user.id == self.user_id.id:
                raise ValidationError(_('Không thể gắn người theo dõi là người thực hiện công việc %s') % self.name)
            if user.id in (self.created_by_id.id, self.s_user_id.id):
                raise ValidationError(
                    _('Không thể gắn người theo dõi là người giao việc/chủ trì công việc %s') % self.name)
            if user.id in self.follower_ids.ids:
                raise ValidationError(
                    _('Người dùng "%s" đã là người theo dõi cho công việc %s') % (user.name, self.name))
            follower_ids.append(user.id)

        self.write({'follower_detail_ids': [(0, 0, {'user_id': fid,
                                                    'note': note,
                                                    'assigner_id': assigner_id or self.env.user.id
                                                    }) for fid in follower_ids]})

        return follower_ids

    def list_follower_request(self, keyword=None, limit=20, page=1):
        """
        List followers with search by name, email, and job title
        @param keyword:
        @param limit:
        @param page:
        @return:
        """
        self.ensure_one()
        self.check_detail_request_security()

        domain = [('request_id', '=', self.id)]
        if keyword and keyword.strip():
            # Search by name, email (login), partner email, or job title
            domain.extend([
                '|', ('user_id.partner_id.name', 'ilike', keyword),
                '|', ('user_id.login', 'ilike', keyword),
                '|', ('user_id.partner_id.email', 'ilike', keyword),
                ('user_id.employee_id.job_id.name', 'ilike', keyword)
            ])
        offset = limit * (page - 1)
        follower_details = self.env['request.follower'].search(domain, limit=limit, offset=offset)
        total_record = self.env['request.follower'].search([('request_id', '=', self.id)], count=True)
        group_department_model = self.env['bas.group.department']
        followers = []
        for u in follower_details:
            main_department = group_department_model.search([('user_id', '=', u.user_id.id),
                                                             ('is_main_department', '=', True)], limit=1).department_id
            data = {
                'id': u.user_id.id,
                'name': u.user_id.name,
                'avatar': u.user_id.get_avatar_url(),
                'email': u.user_id.partner_id.email or '',
                'job': {
                    'id': u.user_id.employee_id.job_id.id or 0,
                    'name': u.user_id.employee_id.job_id.name or '',
                },
                # Chỉ người tạo và chính follower mới có quyền bỏ theo dõi
                'access': (
                    u.user_id.id == self.env.uid or
                    self.created_by_id.id == self.env.uid
                    # self.s_user_id.id == self.env.uid
                ),
                'main_department': {
                    'id': main_department.id or False,
                    'name': main_department.name or False,
                    'code': main_department.code or False
                }
            }
            followers.append(data)
        res = {
            'records': followers,
            'total_records': total_record,
        }
        return res

    def action_remove_followers(self, user_ids):
        """

        @param user_ids:
        @return:
        """
        self.ensure_one()
        self.check_detail_request_security()

        if not isinstance(user_ids, list):
            user_ids = [user_ids]

        if not (self.env.uid in user_ids and len(user_ids) == 1):
            self._check_permission_add_follower()

        unfollowed_ids = []
        to_notify_users = self.env['res.users']
        for uid in user_ids:
            user = self.env['res.users'].search([('id', '=', uid), '|', ('active', '=', True), ('active', '=', False)])
            if not user.id:
                raise MissingError(_('Người dùng với ID %s không tồn tại trong hệ thống!') % uid)

            request_follower = self.env['request.follower'].search(
                [('request_id', '=', self.id), ('user_id', '=', user.id)])
            if not request_follower:
                raise ValidationError(
                    _('Người dùng %s chưa là người theo dõi của công việc %s') % (user.name, self.name))

            # Chỉ người tạo công việc và chính người theo dõi mới có quyền bỏ người theo dõi đó
            allowed_users = [request_follower.user_id.id]
            if self.created_by_id:
                allowed_users.append(self.created_by_id.id)
            # if self.s_user_id:
            #     allowed_users.append(self.s_user_id.id)
            
            if self.env.user.id not in allowed_users:
                raise PermissionError(
                    _('Bạn không có quyền bỏ người dùng %s theo dõi công việc %s') % (user.name, self.name))

            to_notify_users |= request_follower.user_id | request_follower.assigner_id
            request_follower.unlink()
            unfollowed_ids.append(user.id)

        to_notify_users -= self.env.user
        if to_notify_users.ids:
            self.env['bas.push.noti'].action_push_noti(
                action_type='remove_follower', res_id=self.id, user_ids=to_notify_users.ids
            )
        return unfollowed_ids

    def action_reassign(self, user_id, request_ids, comment, assign_department, add_follower=True, *args, **kwargs):
        """

        @param user_id:
        @param request_ids:
        @param comment:
        @param assign_department:
        @param add_follower:
        @return:
        """
        if not add_follower:
            reassigned_request_ids = super(RequestRequest, self).action_reassign(
                user_id, request_ids, comment, assign_department, *args, **kwargs)
            # nếu đang follow thì bỏ follow: SUAP-1028
            requests_follower = self.env['request.follower'].search(
                [('request_id', 'in', reassigned_request_ids), ('user_id', '=', self.env.user.id)])
            if requests_follower:
                requests_follower.unlink()
            return reassigned_request_ids

        if not isinstance(request_ids, list):
            request_ids = [request_ids]
        reassigned_request_ids = []
        for rid in request_ids:
            request = self.search([('id', '=', rid)])
            # old_assignee = self.user_id
            super(RequestRequest, self).action_reassign(user_id, [rid], comment, assign_department, *args, **kwargs)
            reassigned_request_ids.append(request.id)

            if self.env.user.id not in (request.follower_ids | request.created_by_id | request.s_user_id | request.user_id).ids:
                request.action_add_followers(self.env.user.id, assigner_id=request.user_id.id)

        return reassigned_request_ids

    # #9327 comment
    # def _get_added_followers_by_users(self, assigners, got_users=None):
    #     """
    #
    #     @param assigners: res.users() - people who have added followers to request
    #     @return:
    #     """
    #     if got_users is None:
    #         got_users = assigners
    #
    #     users = self.env['request.follower'].search([
    #         ('request_id', '=', self.id),
    #         ('assigner_id', 'in', assigners.ids),
    #         ('user_id', 'not in', got_users.ids)
    #     ]).mapped('user_id')
    #     got_users |= users
    #     if users.ids:
    #         users |= self._get_added_followers_by_users(users, got_users)
    #
    #     return users

    """
    Get user for email & notifications
    """

    # for start
    def get_receipt_for_noti_start(self):
        users = self.env['res.users']
        current_user = self.env.user
        users |= self.created_by_id | self.s_user_id
        users |= self.follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_ids
        # users -= current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    # def get_receipt_for_noti_reassign(self):
    #     users = self.env['res.users']
    #     current_user = self.env.user
    #     users |= self.user_id
    #     users |= self._get_added_followers_by_users(users)
    #     users -= current_user
    #     receiver_ids = ','.join([str(i) for i in users.ids])
    #     return receiver_ids
    #
    # def get_receipt_for_noti_old_reassign(self):
    #     users = self.env['res.users']
    #     current_user = self.env.user
    #     request_assignment = self.env['request.assignment'].search([('request_id', '=', self.id)],
    #                                                                order='create_date desc', limit=1)
    #     if request_assignment:
    #         old_user = request_assignment.old_assignee_id
    #         users |= old_user
    #         users |= self._get_added_followers_by_users(users)
    #         users -= current_user
    #     receiver_ids = ','.join([str(i) for i in users.ids])
    #     return receiver_ids
    #
    # def get_receipt_for_email_reassign(self):
    #     users = self.env['res.users']
    #     users |= self.user_id
    #     users |= self._get_added_followers_by_users(users)
    #     users -= self.env.user
    #     return {
    #         'id': users.ids,
    #         'common_name': users.partner_id.mapped('name'),
    #         'email': ','.join(users.partner_id.mapped('email_formatted')) or '',
    #     }
    #
    # def get_old_assignee_for_email_reassign(self):
    #     """
    #
    #     @return:
    #     """
    #     users = self.env['res.users']
    #     request_assignment = self.env['request.assignment'].search([('request_id', '=', self.id)], order='create_date desc', limit=1)
    #     if request_assignment and request_assignment.old_assignee_id:
    #         users |= request_assignment.old_assignee_id
    #         users |= self._get_added_followers_by_users(users)
    #         users -= self.env.user
    #     return {
    #         'id': users.ids,
    #         'common_name': users.partner_id.mapped('name'),
    #         'email': ','.join(users.partner_id.mapped('email_formatted')) or '',
    #     }
    #
    # # for wait_done

    def get_receipt_for_noti_wait_done(self):
        users = self.env['res.users']
        current_user = self.env.user
        users |= self.created_by_id | self.s_user_id
        users |= self.follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_ids
        users -= current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    # for refuse
    def get_receipt_for_noti_refuse(self):
        """

        :return:
        """
        users = self.env['res.users']
        current_user = self.env.user
        users |= self.created_by_id | self.s_user_id
        users |= self.follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_ids
        # users -= current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    # def get_assignee_email_to_for_created_request(self):
    #     """
    #
    #     @return:
    #     """
    #     users = self.user_id
    #     users |= self._get_added_followers_by_users(users)
    #     return ','.join(users.mapped('email_formatted')) or ''
    #
    # def get_receiver_for_bypass_rejection_mail(self):
    #     """
    #
    #     @return:
    #     """
    #     users = self.user_id.employee_id.parent_id.user_id
    #     users |= self._get_added_followers_by_users(users)
    #     return ','.join(users.mapped('email_formatted')) or ''
    #
    # def get_assignee_receiver_for_creating_notify(self):
    #     """
    #
    #     @return:
    #     """
    #     users = self.user_id
    #     users |= self._get_added_followers_by_users(users)
    #     users -= self.env.user
    #     return ','.join([str(uid) for uid in users.ids])
    #
    # def get_receiver_for_bypass_rejection_notify(self):
    #     """
    #
    #     @return:
    #     """
    #     users = self.user_id.employee_id.parent_id.user_id
    #     users |= self._get_added_followers_by_users(users)
    #     users -= self.env.user
    #     return ','.join([str(uid) for uid in users.ids])
    #
    # def get_receiver_for_approved_request_notify(self):
    #     """
    #
    #     @return:
    #     """
    #     users = self.created_by_id | self.s_user_id | self.user_id
    #     users |= self._get_added_followers_by_users(users)
    #     users -= self.env.user
    #     return ','.join([str(uid) for uid in users.ids])

    def get_receiver_for_closed_request_notify(self):
        """

        @return:
        """
        users = self.created_by_id | self.s_user_id | self.user_id
        follower_ids = self.follower_detail_ids.mapped('user_id')
        users |= follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_detail_ids.mapped('user_id')
        # users -= self.env.user
        return ','.join([str(uid) for uid in users.ids])

    def get_receiver_for_done_root_request_notify(self):
        users = self.env['res.users']
        follower_ids = self.follower_detail_ids.mapped('user_id')
        users |= self.s_user_id | self.created_by_id | follower_ids
        child_ids = self.search([('root_request_id', '=', self.id), ('is_leaf', '=', True)])
        for child in child_ids:
            users |= child.user_id | child.follower_detail_ids.mapped('user_id')
        return ','.join([str(uid) for uid in users.ids])

    # 9319
    def get_receiver_for_confirmed_request_notify(self):
        """

        @return:
        """
        # users = self.user_id
        users = self.created_by_id | self.s_user_id | self.user_id
        users |= self.follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_ids
        # users -= self.env.user
        return ','.join([str(uid) for uid in users.ids])

    # 9320
    def get_receiver_for_reject_done_request_notify(self):
        """

        @return:
        """
        users = self.user_id
        users |= self.follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_ids
        users -= self.env.user
        return ','.join([str(uid) for uid in users.ids])

    # 9321
    def get_receiver_for_notify_cancel(self):
        """

        @return:
        """

        assigner = self.env['res.users']
        if not self.wkf_request:
            assigner |= (self.created_by_id | self.s_user_id)
        assignee = self.env['res.users']
        if self.active_to_noti and not self.child_ids.ids:
            assignee |= self.user_id

        users = assigner | assignee
        users |= self.follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_ids
        # users -= self.env.user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_following_title_for_notify(self):
        """

        @return:
        """
        if self.root_request_id.id == self.id:
            return f'[{self.name}]'
        return f'[{self.root_request_id.name}]/[{self.name}]'

    def _prepare_domain_for_hashtag(self, keyword=None):

        list_fields = ["create_uid", "user_id", "s_user_id", "created_by_id"]
        related_requests = self.env['request.request'].search(
            [('root_request_id', '=', self.root_request_id.id)])
        users = self.env['res.users']
        for f in list_fields:
            users |= related_requests.mapped(f)

        users |= related_requests.mapped('follower_ids')

        users -= self.env.user
        domain = [('id', 'in', users.ids)]

        if keyword is not None:
            domain = expression.AND([domain, ['|', '|', ('name', 'ilike', keyword), ('login', 'ilike', keyword),
                                              ('email', 'ilike', keyword)]])

        return domain

        #   14890
    def get_receiver_for_add_action_reason_request_notify(self):
        users = self.env['res.users']
        current_user = self.env.user
        child_ids = self.env['request.request'].search([('root_request_id', '=', self.id)])
        for child in child_ids:
            users |= child.user_id
        users |= self.follower_ids
        if self.id != self.root_request_id.id:
            users |= self.root_request_id.follower_ids
        users |= (self.s_user_id | self.created_by_id | self.create_uid) - current_user
        return ','.join([str(uid) for uid in users.ids])
