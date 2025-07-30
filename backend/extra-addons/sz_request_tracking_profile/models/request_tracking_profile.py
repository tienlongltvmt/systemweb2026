from odoo import fields, api, models, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from datetime import datetime, timedelta
from odoo.osv import expression

TRACKING_STATUS = [
    ('draft', 'Bản nháp'),
    ('waiting_approve', 'Chờ phê duyệt'),
    ('approved', 'Đã phê duyệt'),
    ('reject', 'Từ chối')
]


class RequestTrackingProfile(models.Model):
    _name = 'request.tracking.profile'
    _description = 'Request Tracking Profile'

    name = fields.Char(string='Mã yêu cầu')
    create_uid = fields.Many2one(comodel_name='res.users', string='người yêu cầu')
    status = fields.Selection(TRACKING_STATUS)
    create_date = fields.Datetime(string='Ngày tạo')
    tracking_detail_ids = fields.One2many('request.tracking.profile.detail', 'tracking_id', string='Người phụ trách')
    step_ids = fields.One2many('request.tracking.profile.step', 'tracking_id', string='Người phê duyệt')
    description = fields.Text(string='Ghi chú')
    active = fields.Boolean(default=True)
    root_tracking_id = fields.Many2one('request.tracking.profile', string='Yêu cầu gốc')
    history_ids = fields.One2many('tracking.profile.history', 'tracking_id', string='Lịch sử')

    def _get_published_model_action(self):
        published_model_action = super(RequestTrackingProfile, self)._get_published_model_action()
        published_model_action.extend([
            'create_request_tracking_profile',
            'update_request_tracking_profile',
            'get_list_request_tracking_profile',
            'get_detail_request_tracking_profile',
            'action_send_request'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestTrackingProfile, self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_request_tracking_profile': [
                'sz_request_tracking_profile.res_permissions_manage_list_request_tracking'
            ],
            'update_request_tracking_profile': [
                'sz_request_tracking_profile.res_permissions_manage_list_request_tracking'
            ],
            'get_list_request_tracking_profile': [
                'sz_request_tracking_profile.res_permissions_manage_list_request_tracking',
                'sz_request_tracking_profile.res_permissions_approval_supervise_request',
                'sz_request_tracking_profile.res_permissions_manage_request_group'
            ],
            'get_detail_request_tracking_profile': [
                'sz_request_tracking_profile.res_permissions_manage_list_request_tracking',
                'sz_request_tracking_profile.res_permissions_approval_supervise_request'
            ],
            'action_send_request': ['sz_request_tracking_profile.res_permissions_manage_list_request_tracking'],
        })
        return published_action_permissions

    def _get_tracking_detail(self, details):
        detail_list = []
        for detail in details:
            detail_dict = {}

            person_in_charge = detail.get('person_in_charge', False)
            if not person_in_charge:
                raise MissingError(f"Người dùng chưa nhập người phụ trách!")
            search_person_in_charge = self.env['res.users'].search([('id', '=', person_in_charge)], limit=1)
            if not search_person_in_charge:
                raise ValidationError(f"Không tìm thấy người phụ trách ID = {person_in_charge} trong hệ thống!")

            request_group_id = detail.get('request_group_id', False)
            if not request_group_id:
                raise MissingError(f"Người dùng chưa nhập loại hồ sơ!")
            for request_group in request_group_id:
                search_request_group_id = self.env['request.group'].search([('id', '=', request_group)])
                if not search_request_group_id:
                    raise ValidationError(f"Không tìm thấy loại hồ sơ ID = {request_group} trong hệ thống!")

            date_from = detail.get('date_from', False)
            if not date_from:
                raise MissingError(f"Người dùng chưa nhập ngày hiệu lực từ!")

            detail_dict.update(person_in_charge=person_in_charge,
                               request_group_id=request_group_id,
                               date_from=date_from)
            if 'date_to' in detail:
                detail_dict.update(date_to=detail['date_to'])
                if datetime.strptime(detail['date_to'], "%Y-%m-%d %H:%M:%S") < datetime.strptime(detail['date_from'],
                                                                                                 "%Y-%m-%d %H:%M:%S"):
                    raise MissingError(f"Ngày bắt đầu không được nhỏ hơn ngày kết thúc!")
            else:
                detail_dict.update(date_to='9999-12-31 00:00:00')
            detail_list.append((0, 0, detail_dict))
        return detail_list

    def _get_tracking_step(self, steps):
        step_list = []
        for step in steps:
            step_dict = {}

            number_step = step.get('step', False)
            if not number_step:
                raise MissingError(f"Người dùng chưa nhập số bước!")

            if not isinstance(number_step, int) or number_step <= 0:
                raise MissingError(f"Số bước phải là dạng số và nhỏ hơn 0!")

            approve_uid = step.get('approve_uid', False)
            if not approve_uid:
                raise MissingError(f"Người dùng chưa nhập người phê duyệt!")
            search_approve_uid = self.env['res.users'].search([('id', '=', approve_uid)], limit=1)
            if not search_approve_uid:
                raise ValidationError(f"Không tìm thấy người phê duyệt ID = {approve_uid} trong hệ thống!")

            user_permissions = self.env.user.get_list_user_has_permission(
                ext_id_str='sz_request_tracking_profile.res_permissions_approval_supervise_request')
            if step['approve_uid'] not in [u.id for u in user_permissions]:
                raise PermissionError(f"Người phê duyệt được thêm vào không có quyền!")
            step_dict.update(step=number_step, approve_uid=approve_uid)
            step_list.append((0, 0, step_dict))
        return step_list

    def get_values_for_update_create(self, values):
        vals = {}
        if not 'status' in values:
            raise MissingError(f"Nhập trạng thái!")
        vals.update(status=values['status'])
        if 'root_tracking_id' in values:
            if not self.search([('id', '=', values['root_tracking_id'])]):
                raise MissingError(f"Không tồn tại yêu cầu gốc với ID {values['root_tracking_id']}!")
            vals.update(root_tracking_id=values['root_tracking_id'])
        if 'description' in values:
            vals.update(description=values['description'])
        if 'tracking_details' in values:
            vals.update(tracking_detail_ids=self._get_tracking_detail(values['tracking_details']))
        if 'steps' in values:
            vals.update(step_ids=self._get_tracking_step(values['steps']))
        return vals

    def _is_in_step(self, tracking_profile, step):
        list_step = tracking_profile.step_ids.filtered(lambda a: a.status not in ('approved', 'reject')).mapped('step')
        return tracking_profile.status == 'waiting_approve' and step.approve_uid.id == self.env.user.id and step.status == 'waiting_approve' and step.step == \
               list_step[0]

    def _get_info(self, values):
        detail_list = []
        step_list = []
        status_info = {
            'active': 'Hiệu lực',
            'inactive': 'Hết hiệu lực'
        }
        for value in values:
            is_adjustment_request = False
            if value.status in ['approved', 'reject'] and (value.create_uid.id == self.env.user.id or self.env.user.has_permission('sz_request_tracking_profile.res_permissions_manage_request_group')):
                is_adjustment_request = True
            count = 0
            for done_step in value.step_ids:
                if done_step.status in ['approved', 'reject']:
                    count += 1
            approved_step = str(count) + '/' + str(len(value.step_ids))
            for detail in value.tracking_detail_ids:
                request_group_list = []
                for request_group_id in detail.request_group_id:
                    request_group_list.append({
                        'id': request_group_id.id,
                        'name': request_group_id.name,
                        'code': request_group_id.code
                    })
                status_code = 'active' if detail.is_active() else 'inactive'
                detail_list.append({
                    'id': detail.id,
                    'person_in_charge': {
                        'id': detail.person_in_charge.id,
                        'name': detail.person_in_charge.name,
                        'login': detail.person_in_charge.login,
                        'avatar': detail.person_in_charge.get_avatar_url()
                    },
                    'request_group': request_group_list,
                    'date_from': detail.date_from,
                    'date_to': detail.date_to,
                    'status': {
                        "name": status_info[status_code],
                        "code": status_code
                    }
                })
            for step in value.step_ids:
                action_button = False
                if self._is_in_step(value, step):
                    action_button = True
                step_list.append({
                    'id': step.id,
                    'step': step.step,
                    'approve_uid': {
                        'id': step.approve_uid.id,
                        'name': step.approve_uid.name,
                        'login': step.approve_uid.login,
                        'avatar': step.approve_uid.get_avatar_url()
                    },
                    'status': {
                        "name": dict(step._fields['status']._description_selection(step.env))[step.status],
                        "code": step.status
                    },
                    "action_reason": step.action_reason,
                    "process_date": step.process_date,
                    "action_button": action_button
                })
            return {
                'id': value.id,
                'name': value.name,
                'description': value.description,
                'create_uid': {
                    'id': value.create_uid.id,
                    'name': value.create_uid.name,
                    'login': value.create_uid.login,
                    'avatar': value.create_uid.get_avatar_url()
                },
                'status': {
                    "name": dict(value._fields['status']._description_selection(value.env))[value.status],
                    "code": value.status
                },
                'approved_step': approved_step,
                'create_date': value.create_date,
                'tracking_details': detail_list,
                'steps': step_list,
                'root_tracking': {
                    'id': value.root_tracking_id.id,
                    'name': value.root_tracking_id.name,
                    'status': value.root_tracking_id.status,
                } if value.root_tracking_id else False,
                'is_adjustment_request': is_adjustment_request
            }

    def _get_domain_for_tracking_profile(self, filter_conditions):
        domain = []
        if 'keyword' in filter_conditions:
            domain.append(('name', 'ilike', filter_conditions['keyword'].strip()))
        if 'create_uid' in filter_conditions:
            domain.append(('create_uid', '=', filter_conditions['create_uid']))
        if 'status' in filter_conditions:
            domain.append(('status', 'in', filter_conditions['status']))
        if 'person_in_charge' in filter_conditions:
            rec = self.env['request.tracking.profile.detail'].search(
                [('person_in_charge', '=', filter_conditions['person_in_charge'])])
            domain.append(('tracking_detail_ids', 'in', rec.ids))
        if 'root_tracking_id' in filter_conditions:
            domain.append(('root_tracking_id', '=', filter_conditions['root_tracking_id']))

        # Implement filter by permissions
        if not (self.env.user.has_permission(
                'sz_request_tracking_profile.res_permissions_approval_supervise_request') or self.env.user.has_permission(
                'sz_request_tracking_profile.res_permissions_manage_request_group')):
            domain = expression.AND([domain, [('create_uid', '=', self.env.user.id)]])

        return domain

    def create_request_tracking_profile(self, values):
        vals = self.get_values_for_update_create(values)
        if vals:
            request_tracking = self.create(vals)

            if request_tracking.status == 'draft':
                log_id = self.env['tracking.profile.history'].create_tracking_profile_history(
                    request_tracking.id, 'Tạo mới yêu cầu bản nháp')
                request_tracking.history_ids = [(4, log_id)]
            elif request_tracking.status == 'waiting_approve':
                log_id = self.env['tracking.profile.history'].create_tracking_profile_history(
                    request_tracking.id, 'Gửi phê duyệt')
                request_tracking.history_ids = [(4, log_id)]
                self.env['bas.push.noti'].action_push_noti('send_tracking_request_group', request_tracking.id)

            if request_tracking.root_tracking_id:
                text_log = f'Tạo yêu cầu điều chỉnh {request_tracking.name}'
                log_id = self.env['tracking.profile.history'].create_tracking_profile_history(
                    request_tracking.root_tracking_id.id, text_log)
                request_tracking.root_tracking_id.history_ids = [(4, log_id)]

            return {'message': 'Tạo mới thành công'}

    def update_request_tracking_profile(self, values):
        self.ensure_one()
        if self.env.user.id != self.create_uid.id:
            raise AccessError(_('Bạn không có quyền chỉnh sửa yêu cầu này!'))
        vals = self.get_values_for_update_create(values)
        self.tracking_detail_ids.unlink()
        self.step_ids.unlink()
        if vals:
            self.write(vals)
            log_id = self.env['tracking.profile.history'].create_tracking_profile_history(self.id,
                                                                                                 'Chỉnh sửa yêu cầu')
            self.history_ids = [(4, log_id)]
            return {'message': 'Chỉnh sửa thành công'}

    def get_list_request_tracking_profile(self, filter_conditions, limit=20, sort='create_date desc', page=1):
        if not filter_conditions:
            filter_conditions = {}
        domain = self._get_domain_for_tracking_profile(filter_conditions)
        tracking_profiles = self.search(domain, limit=limit, order=sort, offset=limit * (page - 1))
        total_record = self.search_count(domain)
        vals_list = []
        for tracking_profile in tracking_profiles:
            vals_list.append(self._get_info(tracking_profile))
        return {
            'records': vals_list,
            'total_record': total_record
        }

    def get_detail_request_tracking_profile(self):
        self.ensure_one()
        if not self.env.user.has_permission('sz_request_tracking_profile.res_permissions_approval_supervise_request') \
                and self.env.user.id != self.create_uid.id:
            raise AccessError(_('Bạn không có quyền xem chi tiết yêu cầu này'))
        tracking_profile = self.search([('id', '=', self.id), ('active', 'in', [True, False])])
        if not tracking_profile:
            raise MissingError(f"Yêu cầu kiểm tra hồ sơ với ID {self.id} không tồn tại trong hệ thống!")
        return self._get_info(tracking_profile)

    def action_send_request(self):
        self.ensure_one()
        if self.env.user.id != self.create_uid.id:
            raise PermissionError(_('Bạn không có quyền thực hiện hành động này!'))
        log_id = self.env['tracking.profile.history'].create_tracking_profile_history(self.id, 'Gửi phê duyệt')
        self.history_ids = [(4, log_id)]
        self.env['bas.push.noti'].action_push_noti('send_tracking_request_group', self.id)
        return self.write({'status': 'waiting_approve'})

    def _reject_root_tracking(self):
        for rec in self.step_ids:
            rec.status = 'reject'
        self.status = 'reject'
        return True

    @api.model
    def create(self, vals):
        if vals['status'] not in ['draft', 'waiting_approve']:
            raise MissingError(f"Sai trạng thái yêu cầu kiểm tra!")
        obj = super(RequestTrackingProfile, self).create(vals)
        year = datetime.strftime(obj.create_date, "%Y")
        name = 'KT.' + str(year[2:]) + '.' + str(obj.id).zfill(6)
        obj.write({'name': name})
        return obj


    # Function xu ly mail + noti
    def get_request_tracking_request_group_detail_url(self, base_url=False):
        """

        @return:
        """
        if base_url:
            return f'request/view-request-check/{self.id}'
        frontend_url = self.env['ir.config_parameter'].get_param('web.base.fe_url')
        return f'{frontend_url}/request/view-request-check/{self.id}'

    def get_email_from_for_notification_mail(self):
        """

        @return:
        """
        return self.env['ir.config_parameter'].get_param('systemz_mail.email_from_for_notification')

    def get_person_refuse_tracking_request_group(self):
        for child_step in self.step_ids:
            if child_step.status == 'reject':
                return child_step.approve_uid.name
        return ''

    def get_reason_refuse_tracking_request_group(self):
        for child_step in self.step_ids:
            if child_step.status == 'reject':
                return child_step.action_reason
        return ''

    def get_current_appover_tracking_request_group_noti(self):
        list_users = self.env['res.users']
        number_step = -1
        for child_step in self.step_ids.sorted(key=lambda d: d.step):
            if child_step.status == 'waiting_approve':
                if number_step == -1 or number_step == child_step.step:
                    number_step = child_step.step
                    list_users |= child_step.approve_uid
                else:
                    break
        receiver_ids = ','.join([str(i) for i in list_users.ids])
        return receiver_ids

    def get_current_appover_tracking_request_group_email(self):
        list_users = self.env['res.users']
        number_step = -1
        for child_step in self.step_ids.sorted(key=lambda d: d.step):
            if child_step.status == 'waiting_approve':
                if number_step == -1 or number_step == child_step.step:
                    number_step = child_step.step
                    list_users |= child_step.approve_uid
                else:
                    break
        receiver_ids = ','.join([str(i.partner_id.email_formatted) for i in list_users])
        return receiver_ids

    def get_list_appover_tracking_request_group_noti(self):
        list_users = self.env['res.users']
        for child_step in self.step_ids:
            if child_step.status == 'approved':
                list_users |= child_step.approve_uid
        receiver_ids = ','.join([str(i) for i in list_users.ids])
        return receiver_ids

    def get_list_appover_tracking_request_group_email(self):
        list_users = self.env['res.users']
        for child_step in self.step_ids:
            if child_step.status == 'approved':
                list_users |= child_step.approve_uid
        receiver_ids = ','.join([str(i.partner_id.email_formatted) for i in list_users])
        return receiver_ids

class RequestTrackingProfileStep(models.Model):
    _name = 'request.tracking.profile.step'
    _description = 'Request Tracking Profile Step'
    _order = 'step'

    tracking_id = fields.Many2one('request.tracking.profile')
    step = fields.Integer(string='Bước')
    approve_uid = fields.Many2one(comodel_name='res.users', string='Người phê duyệt')
    status = fields.Selection([
        ('waiting_approve', 'Chờ phê duyệt'),
        ('approved', 'Đã phê duyệt'),
        ('reject', 'Từ chối')
    ])
    process_date = fields.Datetime(string='Thời gian xử lý')
    action_reason = fields.Text(string='Lý do Phê duyệt/Từ chối')

    def _get_published_model_action(self):
        published_model_action = super(RequestTrackingProfileStep, self)._get_published_model_action()
        published_model_action.extend([
            'action_approve',
            'action_reject'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestTrackingProfileStep, self)._get_model_action_permissions()
        published_action_permissions.update({
            'action_approve': ['sz_request_tracking_profile.res_permissions_approval_supervise_request'],
            'action_reject': ['sz_request_tracking_profile.res_permissions_approval_supervise_request'],
        })
        return published_action_permissions

    def action_approve(self, reason):
        self.ensure_one()
        if self.env.user.id != self.approve_uid.id:
            raise PermissionError(_('Bạn không có quyền thực hiện phê duyệt bước này!'))
        if self.status != 'waiting_approve':
            raise ValidationError('Chỉ có thể điều chỉnh trạng thái khi bản ghi đang ở trạng thái chờ phê duyệt!')
        self.write({
            'status': 'approved',
            'action_reason': reason,
            'process_date': datetime.now()
        })

        search_request_tracking = self.env['request.tracking.profile.step'].search(
            [('tracking_id.id', '=', self.tracking_id.id),
             ('status', '!=', 'approved')])
        if not search_request_tracking:
            self.tracking_id.write({
                'status': 'approved'
            })
            if self.tracking_id.root_tracking_id:
                self.tracking_id.root_tracking_id._reject_root_tracking()

        if search_request_tracking.filtered(lambda x: x.status == 'waiting_approve'):
            self.env['bas.push.noti'].action_push_noti('approved_one_step_tracking_request', self.tracking_id.id)
            self.env['bas.push.noti'].action_push_noti('send_tracking_request_group', self.tracking_id.id)
        else:
            self.env['bas.push.noti'].action_push_noti('approved_all_step_tracking_request', self.tracking_id.id)

        log_id = self.env['tracking.profile.history'].create_tracking_profile_history(self.tracking_id.id,
                                                                                      'Phê duyệt yêu cầu')
        self.tracking_id.history_ids = [(4, log_id)]

        return True

    def action_reject(self, reason):
        self.ensure_one()
        if self.env.user.id != self.approve_uid.id:
            raise PermissionError(_('Bạn không có quyền thực hiện từ chối bước này!'))

        if self.status != 'waiting_approve':
            raise ValidationError('Chỉ có thể điều chỉnh trạng thái khi bản ghi đang ở trạng thái chờ phê duyệt!')
        self.write({
            'status': 'reject',
            'action_reason': reason,
            'process_date': datetime.now()
        })
        self.tracking_id.write({
            'status': 'reject'
        })
        self.env['bas.push.noti'].action_push_noti('refuse_tracking_request_group', self.tracking_id.id)

        log_id = self.env['tracking.profile.history'].create_tracking_profile_history(self.tracking_id.id,
                                                                                      'Từ chối yêu cầu')
        self.tracking_id.history_ids = [(4, log_id)]

        return True

    @api.model
    def create(self, vals):
        vals['status'] = 'waiting_approve'
        obj = super(RequestTrackingProfileStep, self).create(vals)
        return obj
