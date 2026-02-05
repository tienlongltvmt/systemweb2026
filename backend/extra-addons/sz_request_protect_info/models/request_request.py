# Created by trananhdung on 17/01/2023
# -*- coding: utf-8 -*-

from odoo import models, api, fields, _
from odoo.exceptions import ValidationError, MissingError
from odoo.http import request
from odoo.osv import expression
import base64
import logging
from datetime import datetime

_logger = logging.getLogger('REQUEST PROTECT INFO')


def performance_check(func):
    """

    @param func:
    @return:
    """

    def wraper(self, *args, **kwargs):
        now = datetime.now()
        _logger.info(f'Start run {self.__repr__()}.{func.__name__}()')
        res = func(self, *args, **kwargs)
        _logger.info(f'{self.__repr__()}.{func.__name__}(): {datetime.now() - now}')
        return res
    return wraper


class RequestRequest(models.Model):
    _inherit = 'request.request'

    protected_request_type = fields.Boolean(string=_('Protect Request Type'))

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'get_protected_request_attachments_info',
            'update_protected_request_attachments',
            'get_data_for_detail_api_inspecting',
            'get_request_action_reason_for_inspecting'

        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_protected_request_attachments_info': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'update_protected_request_attachments': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_data_for_detail_api_inspecting': ['sz_request_tracking_profile.res_permissions_tracking_list_profile'],
            'get_request_action_reason_for_inspecting': ['sz_request_tracking_profile.res_permissions_tracking_list_profile']
        })
        return published_action_permissions

    def action_download_file_request(self, user, request_id, attachment_ids):
        """
        Prevent user download protected attachment file
        @param user:
        @param request_id:
        @param attachment_ids:
        @return:
        """
        attachments = self.env['ir.attachment'].search([('id', 'in', attachment_ids)])
        for att in attachments:
            if att.with_context(inspecting_cms_request=True)._check_attachment_protected():
                raise PermissionError(_('Tệp đính kèm [%s] %s được bảo mật, bạn không thể tải tệp này!')
                                      % (att.id, att.name))
        return super().action_download_file_request(user, request_id, attachment_ids)

    @performance_check
    def _is_allow_public_protected_attachment(self):
        """

        @return:
        """
        # last_approval_request = self.get_last_approval_request()
        last_approval_request_id = self._get_last_approval_request_id()
        return self.id == last_approval_request_id \
            and self.type == 'cms' \
            and self.protected_request_type\
            and self.user_id.id == self.user_id.id

    @performance_check
    def _get_all_prev_requests(self):
        """

        @return:
        """
        prev_requests = self.env['request.request']
        for req in self.prev_request_ids:
            prev_requests |= req
            prev_requests |= req._get_all_prev_requests()
        return prev_requests

    @performance_check
    def _get_inner_workflow_requests(self, filter_domain=None):
        """
        Get all requests that created from the initial workflow
        """
        if filter_domain is None:
            filter_domain = []
        initial_request = self._get_initial_request()

        # Get all initial additional request in workflow of initial request
        initial_additional_requests = self.search([
            ('id', 'child_of', initial_request.id),
            ('id', '!=', initial_request.id),
            ('wkf_request', '=', False)
        ])

        additional_requests = self.search([
            ('id', 'child_of', initial_additional_requests.ids)
        ])

        domain = expression.AND([filter_domain, [
            ('id', 'child_of', initial_request.id),
            ('id', 'not in', additional_requests.ids),
            ('is_leaf', '=', True),
            ('is_fund_advance_approval', '=', self.is_fund_advance_approval)
        ]])
        inner_requests = self.search(domain)

        return inner_requests

    @performance_check
    def is_protected_action_reason(self):
        """

        @return:
        """
        self.ensure_one()

        # Check Data To Improve Performance
        # key_request = f'request_id_{self.id}'
        # get_check_protected_request = self.env.context.get(key_request, None)
        redis_pool = self.env['redis.connector']
        key_request = f'is_protected_action_reason_for_request_{self.id}_{self.env.uid}'
        get_check_protected_request = redis_pool.get(key=key_request)
        if get_check_protected_request is not None:
            return True if get_check_protected_request == 'True' else False

        # Quickly return result for better performance
        if not self.protected_request_type or self.child_ids.ids or self.root_request_id.type != 'cms':
            return False
        if self.user_id and self.user_id.id == self.env.uid:
            return False

        if self._is_additional_request():
            request = self._get_original_request()
        else:
            request = self

        if self.env.context.get('inspecting_cms_request', False):
            tracking_requests = self.env.user.get_inspecting_requests()
            if request.id in tracking_requests.ids:
                return False

        last_approval_request = request.get_last_approval_request()
        inner_requests = request._get_inner_workflow_requests(
            ['|', ('active_to_noti', '=', True), ('id', '=', request.id)])
        prev_requests = request._get_all_prev_requests()
        inner_visible_requests = (inner_requests - prev_requests) | last_approval_request
        visible_requests = inner_visible_requests | inner_visible_requests._get_additional_requests()
        visible_assignees = visible_requests.mapped('user_id')
        visible_followers = self.env['request.follower'].search([
            ('request_id', 'in', visible_requests.ids),
            ('assigner_id', 'in', visible_assignees.ids)
        ]).mapped('user_id')

        # visible_assignees tìm tất cả quản lý trực tiếp của user có trong danh sách visible_assignees
        # search all parent_id trong bảng hr_employee của những bản ghi có user id trong danh sách visible_assignees
        # gán users = danh sách parent_id bước trên
        #   get ra các quản lý trực tiếp của visible_assignees
        employee_visible_assignees = self.env['hr.employee'].search([('user_id', 'in', visible_assignees.ids)])
        parent_visible_assignees = employee_visible_assignees.mapped('parent_id').mapped('user_id')

        users = visible_assignees | visible_followers | parent_visible_assignees
        if request.type == 'task' or request.id == self.root_request_id.id:
            users |= self.create_uid | self.s_user_id | request.create_uid | request.s_user_id

        if self._is_additional_request():
            # Following requirement of ticket 14151
            check_follower = self.env['request.follower'].search([
                ('request_id', '=', request.root_request_id.id),
                ('user_id', '=', self.env.uid),
                ('assigner_id', 'in', (self.create_uid.id, self.s_user_id.id))
            ])
            users |= check_follower.user_id
        # Allow creator can view reason of last approval request
        if self.env.uid == request.root_request_id.created_by_id.id and self.id == last_approval_request.id:
            users |= self.env.user

        # Allow follower who added by last approval user to view all reason of the request
        follower = self.env['request.follower'].search([
            ('request_id', '=', request.root_request_id.id),
            ('assigner_id', '=', last_approval_request.user_id.id),
            ('user_id', '=', self.env.uid)
        ], limit=1)
        if follower and len(follower) >= 1:
            users |= self.env.user

        #   Logic: Tat ca nhung lanh dao o cac phong ban cha cua phong ban hien tai cua nguoi nhan viec deu co quyen
        #   xem thong tin cong viec bao mat
        if not self.user_id:
            return self.env.uid not in users.ids
        all_parent_assign_department = self.assign_department._get_all_parent().ids
        check_permission_assign_department = self.env.user.has_permission(
            'sz2_servicedesk_customize.res_permissions_request_access_department_request') or self.env.user.has_permission(
            'sz2_servicedesk_customize.res_permissions_request_access_child_department_request')
        if check_permission_assign_department and self.env.user.current_department_id.id in all_parent_assign_department:
            users |= self.env.user

        check_result = self.env.uid not in users.ids

        # Save Data To Improve Performance
        # new_context = dict(self.env.context)
        # new_context.update({key_request: check_result})
        # self.env.context = new_context
        expire_time = 60
        self.env['redis.connector'].set(key_request, str(check_result), expire_time)

        return check_result

    @performance_check
    def is_protected_reason_in_mail(self, user_id=None):
        """
        Kiểm tra xem nội dung có được bảo mật đối với một người dùng cụ thể hay không
        Hàm này được sử dụng khi gửi email để kiểm tra nội dung nên được hiển thị cho người nhận email

        @param user_id: ID của người dùng cần kiểm tra, nếu None sẽ sử dụng user hiện tại
        @return: True nếu nội dung cần được bảo mật đối với user_id, False nếu người dùng được phép xem
        """
        self.ensure_one()

        if not user_id:
            return self.is_protected_action_reason()

        user = self.env['res.users'].sudo().browse(user_id)
        if not user.exists():
            return True

        current_uid = self.env.uid

        if not self.protected_request_type or self.child_ids.ids or self.root_request_id.type != 'cms':
            return False

        if self.user_id and self.user_id.id == user_id:
            return False

        if self._is_additional_request():
            request = self._get_original_request()
        else:
            request = self

        last_approval_request = request.get_last_approval_request()
        inner_requests = request._get_inner_workflow_requests(
            ['|', ('active_to_noti', '=', True), ('id', '=', request.id)])
        prev_requests = request._get_all_prev_requests()
        inner_visible_requests = (inner_requests - prev_requests) | last_approval_request
        visible_requests = inner_visible_requests | inner_visible_requests._get_additional_requests()
        visible_assignees = visible_requests.mapped('user_id')

        employee_visible_assignees = self.env['hr.employee'].sudo().search([('user_id', 'in', visible_assignees.ids)])
        parent_visible_assignees = employee_visible_assignees.mapped('parent_id').mapped('user_id')

        visible_followers = self.env['request.follower'].sudo().search([
            ('request_id', 'in', visible_requests.ids),
            ('assigner_id', 'in', visible_assignees.ids)
        ]).mapped('user_id')

        users = visible_assignees | visible_followers | parent_visible_assignees

        if request.type == 'task' or request.id == self.root_request_id.id:
            users |= self.create_uid | self.s_user_id | request.create_uid | request.s_user_id

        if self._is_additional_request():
            check_follower = self.env['request.follower'].sudo().search([
                ('request_id', '=', request.root_request_id.id),
                ('user_id', '=', user_id),
                ('assigner_id', 'in', (self.create_uid.id, self.s_user_id.id))
            ])
            users |= check_follower.user_id

        if user_id == request.root_request_id.created_by_id.id and self.id == last_approval_request.id:
            users |= user

        if self.user_id:
            user_with_env = self.env['res.users'].sudo().browse(user_id)
            all_parent_assign_department = self.assign_department._get_all_parent().ids
            check_permission_assign_department = user_with_env.has_permission(
                'sz2_servicedesk_customize.res_permissions_request_access_department_request') or user_with_env.has_permission(
                'sz2_servicedesk_customize.res_permissions_request_access_child_department_request')
                
            if check_permission_assign_department and user_with_env.sudo().current_department_id.id in all_parent_assign_department:
                users |= user_with_env

        return user_id not in users.ids

    @performance_check
    def get_data_for_detail_api(self, org_level=4, view_type='web', request_password=None):
        """

        @param org_level:
        @param view_type:
        @return:
        """
        res = super(RequestRequest, self).get_data_for_detail_api(org_level, view_type, request_password)

        # Clear cache
        self.env.user.get_inspecting_requests(refresh=True)

        return res

    @performance_check
    def get_data_for_detail_api_inspecting(self):
        """
        Do not protect reason & attachment info when inspector checking request
        @return:
        """
        return self.with_context(inspecting_cms_request=True).get_data_for_detail_api()

    @performance_check
    def get_request_action_reason_for_inspecting(self, keyword, limit=None, page=None, sort=None):
        """
        Do not protect reason & attachment info when inspector checking request
        @param keyword:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        return self.with_context(inspecting_cms_request=True).get_request_action_reason(keyword, limit, page, sort)

    @performance_check
    def get_request_detail_data(self, get_children=False, limit_recs=False):
        """

        @param get_children:
        @param limit_recs:
        @return:
        """
        vals = super().get_request_detail_data(get_children, limit_recs)
        vals.update(allow_public_protected_attachments=self._is_allow_public_protected_attachment())
        return vals

    @performance_check
    def get_child_request_detail_for_sublist(self, get_children=False, limit_recs=False, get_additional_request=True, get_attachment_list=True, verify_protected_reason=True):
        """

        @param get_children:
        @param limit_recs:
        @return:
        """
        vals = super().get_child_request_detail_for_sublist(get_children, limit_recs, get_additional_request, get_attachment_list, verify_protected_reason)
        if get_attachment_list:
            vals.update(protected_reason=False,
                        allow_public_protected_attachments=self._is_allow_public_protected_attachment())

        #   Tam thoi comment de danh gia xem xet lai yeu cau
        # User_id Next Request Can View Reason Previous Request
        # if self.next_request_ids:
        #     next_request_user_ids = self.next_request_ids.mapped('user_id')
        #     if self.env.uid in next_request_user_ids.ids:
        #         return vals
        # if not verify_protected_reason:
        #     vals.update(reason=None, protected_reason=True)
        # elif self.is_protected_action_reason():
        #     vals.update(reason=None, protected_reason=True)
        return vals

    @performance_check
    def get_data_additional_request(self):
        """

        @param get_children:
        @param limit_recs:
        @return:
        """
        vals = super().get_data_additional_request()
        if vals:
            for record in vals:
                search_request = self.env['request.request'].search([('id', '=', record['id'])], limit=1)
                if not search_request:
                    continue
                record.update(protected_reason=False,
                            allow_public_protected_attachments=search_request._is_allow_public_protected_attachment())
                if search_request.is_protected_action_reason():
                    record.update(reason=None, protected_reason=True)
        return vals

    def _update_protected_request_type(self):
        """
        Mark request as protected
        @return:
        """
        return self.write({'protected_request_type': self.root_request_id.type == 'cms' and self.type_id.protected})

    def _hook_after_create(self):
        res = super()._hook_after_create()
        self._update_protected_request_type()
        return res

    def _prepare_attachment_vals(self, filename, data, model, res_id, request_action=None, force_public=False):
        """

        @param filename:
        @param data:
        @param model:
        @param res_id:
        @param request_action:
        @return:
        """
        vals = super()._prepare_attachment_vals(filename, data, model, res_id, request_action)
        if model == 'request.request':
            request = self.env[model].browse(res_id)
            if request.root_request_id.type == 'cms' and request.protected_request_type and not force_public:
                vals.update(protected=True)
        return vals

    def _create_attachment_for_reason(self, request_action, **kwargs):
        """

        @param request_action:
        @param kwargs:
        @return:
        """
        attachment = []
        filedatas = request.httprequest.files.getlist('files')
        protected_attachments = kwargs.get('protected_attachments', [])
        if isinstance(protected_attachments, str):
            protected_attachments = [value == 'true' for value in protected_attachments.split(',') if value]

        for att in filedatas:
            self.env['bas.token'].validate_file_extension(att.filename)
            attm = self.create_attachment_request(
                att.filename, base64.b64encode(att.stream.read()), request_action,
                force_public=protected_attachments.pop(0) if protected_attachments else False
            )
            attm.write({
                "public": True,
                "is_approval": True
            })
            attachment.extend(attm.ids)
        return attachment

    def _get_reason_info(self, reason=None):
        """

        @param reason:
        @return:
        """
        vals = super()._get_reason_info(reason)
        vals.update(protected_reason=False)

        #   Tam thoi comment de danh gia xem xet lai yeu cau
        # User_id Next Request Can View Reason Previous Request
        # if self.next_request_ids:
        #     next_request_user_ids = self.next_request_ids.mapped('user_id')
        #     if self.env.uid in next_request_user_ids.ids:
        #         return vals

        if self.is_protected_action_reason():
            vals.update(reason=None, protected_reason=True)
        return vals

    @api.model
    def upload_request_action_attachments(self, attachments, request_id, request_action=None, **kwargs):
        """

        @param attachments:
        @param request_id:
        @param request_action:
        @param kwargs:
        @return:
        """
        request_obj = self.search([('id', '=', request_id)])
        #   Bo tam status = closed vi co nhung truong hop sau khi huy van ban roi phe duyet lai
        # if request_obj.closed or request_obj.flag_cancel or request_obj.flag_reject:
        if request_obj.flag_cancel or request_obj.flag_reject:
            raise ValidationError('Không thể đính kèm file khi đã thực hiện công việc!')

        protected_attachments = kwargs.get('protected_attachments', [])
        if isinstance(protected_attachments, str):
            protected_attachments = [value == 'true' for value in protected_attachments.split(',') if value]

        created_attachments = self.env['ir.attachment']
        for att in attachments:
            attachment = request_obj.create_attachment_request(
                att.filename, base64.b64encode(att.stream.read()), request_action,
                force_public=protected_attachments.pop(0) if protected_attachments else False
            )
            attachment.write({
                "public": True,
                "is_approval": True
            })
            created_attachments |= attachment

        return created_attachments

    @performance_check
    def _check_security_public_protected_attachments(self):
        if not self.type == 'cms':
            raise ValidationError(_('CV/DVHT không yêu cầu bảo mật'))
        if not self.protected_request_type:
            raise ValidationError(_('Hồ sơ không yêu cầu bảo mật'))
        if self.env.user.id != self.user_id.id or not self._is_last_approval_request():
            raise PermissionError(_('Bạn không có quyền thực hiện public file đính kèm'))

    @performance_check
    def get_protected_request_attachments_info(self):
        """

        @return:
        """
        self.ensure_one()
        self._check_security_public_protected_attachments()
        attachments = self._get_all_attachment_approve()
        return attachments.get_info_for_update_protected()

    def _get_all_attachment_approve(self):
        leaf_requests = self.root_request_id._get_leafs()
        related_requests = self.search(['|', ('id', 'parent_of', leaf_requests.ids), ('id', 'in', leaf_requests.ids)])
        not_ids = []
        for i in related_requests:
            if i.user_id.id != self.env.user.id and not i.closed:
                not_ids.append(i.id)
        attachments = self.env['ir.attachment'].search(
            [('request_id', 'in', related_requests.ids), ('request_id', 'not in', not_ids)], order='create_date')

        return attachments

    def update_protected_request_attachments(self, attachment_vals):
        """
        """
        self.ensure_one()
        self._check_security_public_protected_attachments()
        attachment_model = self.env['ir.attachment']
        for att_vals in attachment_vals:
            att_id = att_vals.get('id')
            if not att_id:
                raise ValidationError(_('Thiếu ID file đính kèm cần chỉnh sửa!'))
            attachment = attachment_model.search([('id', '=', att_id)])
            if not attachment.id:
                raise MissingError(_('File đính kèm với ID %s không tồn tại trong hệ thống!') % att_id)
            attachment.write({'protected': not att_vals.get('public', False)})
        return True
