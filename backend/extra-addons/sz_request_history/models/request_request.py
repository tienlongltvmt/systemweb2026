# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import MissingError, ValidationError


class RequestRequestInherit(models.Model):
    _inherit = 'request.request'

    request_log_ids = fields.One2many(comodel_name='request.request.log', inverse_name="request_id",
                                      string='Lịch sử bản ghi')

    def _get_published_model_action(self):
        published_model_action = super(RequestRequestInherit, self)._get_published_model_action()
        published_model_action.extend([
            'get_request_history'
        ])
        return published_model_action

    def get_request_history_records(self, keyword=None, limit=20, page=1, sort='timelog asc', count=True):
        if sort:
            sort = sort.replace('create_date', 'timelog')
        self.ensure_one()
        if self.id == self.root_request_id.id:
            # requests = self.search([('root_request_id', '=', self.id)])
            requests = self | self._get_leafs()
        else:
            requests = self
        domain = [('request_id', 'in', requests.ids)]
        if keyword:
            users = self.env['res.users'].search(['|', ('name', 'ilike', keyword), ('login', 'ilike', keyword)])
            domain.extend(['|', ('name', 'ilike', keyword), ('create_uid', 'in', users.ids)])
        logs = self.env['request.request.log'].search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        if count:
            logs_count = self.env['request.request.log'].search_count(domain)
            return logs, logs_count
        else:
            return logs

    def get_request_history(self, keyword=None, limit=20, page=1, sort='timelog asc'):
        """

        @param keyword: string - for search by `name` (log content) or user
        @param limit: int
        @param page: int
        @param sort: string
        @return:
        """
        logs, logs_count = self.get_request_history_records(keyword, limit, page, sort, True)
        logs_data = [log.get_info() for log in logs]
        return {
            'records': logs_data,
            'total_records': logs_count
        }

    def get_request_detail_data(self, get_children=False, limit_recs=False):
        """
        Adding history data to request's detail
        @param get_children:
        @param limit_recs:
        @return:
        """
        # TODO: Remove this function since we already have an api for get request's histories. See line 16 of this file
        data = super(RequestRequestInherit, self).get_request_detail_data(get_children, limit_recs)
        data.update(history=self.get_request_history())
        return data

    def _prepare_history_info(self, action, name, timelog, old_progress=None, new_progress=None):
        """

        @param action:
        @return:
        """
        vals = {
            'name': name,
            'request_id': self.id,
            'action_type': action,
            'timelog': timelog
        }
        # Chỉ lưu old_progress và new_progress khi chúng khác nhau
        if old_progress is not None and new_progress is not None:
            if old_progress != new_progress:
                vals['old_progress'] = old_progress
                vals['new_progress'] = new_progress
        return vals

    def _save_history(self, action, name, timelog=None, old_progress=None, new_progress=None):
        """

        @param action:
        @return:
        """
        self.ensure_one()
        if timelog is None:
            timelog = fields.datetime.now()
        if self.env.context.get('do_not_save_history', False):
            # Do not save log if request state automatically changed by system
            return
        return self.env['request.request.log'].create(
            self._prepare_history_info(action, name, timelog, old_progress, new_progress)
        )

    def _action_cancel(self, cancel_stage, reason=None):
        """
        @param reason:
        @return:
        """
        timelog = fields.datetime.now()
        prev_status = self.status
        old_progress = self.request_progress if not self.child_ids else self.get_display_request_progress()

        res = super(RequestRequestInherit, self.with_context(
            do_not_save_history=bool(self.child_ids.ids) or self.env.context.get('do_not_save_history', False))
                    )._action_cancel(cancel_stage, reason)
        if self.status == 'flag_cancel':
            if self.type == 'cms':
                if not self.parent_id.id:
                    prev_status = 'Bản nháp' if prev_status == 'started' else 'Đang thực hiện'
                    log = f'Hủy hồ sơ: {prev_status} => Hủy'
                else:
                    log = False
            elif self.type == 'task':
                prev_status = 'Chờ tiếp nhận' if prev_status == 'started' else 'Đang thực hiện'
                if not self.parent_id.id:
                    log = f'Hủy giao việc: {prev_status} => Hủy'
                elif self._is_additional_request() and not self.child_ids.ids and not self.wkf_request:
                    log = f'Hủy công việc bổ sung {self.name}: {prev_status} => Hủy'
                else:
                    log = False
            elif self.type == 'service_desk':
                prev_status = 'Chờ tiếp nhận' if prev_status == 'started' else 'Đang thực hiện'
                if not self.parent_id.id:
                    log = f'Hủy dịch vụ: {prev_status} => Hủy'
                else:
                    log = False
            else:
                log = False

            if log:
                self._save_history('action_cancel', log, timelog=timelog, old_progress=old_progress, new_progress=0)

        return res
        #   Tao moi HS/GV/DVHT
    def action_create(self, api_vals):
        """
        Override from super to write action log
        @param api_vals:
        @return:
        """
        timelog = fields.datetime.now()
        request = super(RequestRequestInherit, self).action_create(api_vals)

        if request.type == 'cms':
            log = 'Lưu hồ sơ bản nháp'
        elif request.type == 'task':
            if request._is_additional_request():
                log = f'Thêm công việc bổ sung {request.name} từ {request.original_request_id.name}'
            else:
                log = 'Tạo mới giao việc'
        else:
            log = 'Tạo mới dịch vụ hỗ trợ'
        request = self.browse(request.id)
        if request._is_additional_request():
            request.original_request_id._save_history('action_create_subrequest', log, timelog=timelog)
        else:
            request._save_history('action_create', log, timelog=timelog)

        return request

    def active_request(self):
        """

        @return:
        """
        res = super(RequestRequestInherit, self).active_request()
        if self.user_id.id and self.assign_department.id:
            log = f'Công việc {self.name} được giao đến [{self.assign_department.code}]-{self.assign_department.name}, '\
                  f'người thực hiện: {self.user_id.name}'
        elif self.assign_department.id:
            log = f'Công việc {self.name} được giao đến [{self.assign_department.code}]-{self.assign_department.name}, '\
                  f'nhưng chưa có người thực hiện'
        else:
            log = f'Công việc {self.name} được kích hoạt tuy nhiên chưa được phân vào đâu'
        self._save_history('action_create', log)
        return res

    def _action_start(self):
        timelog = fields.datetime.now()
        res = super(RequestRequestInherit, self)._action_start()
        if self.started:
            return res
        if self.type == 'cms' and not self.parent_id.id:
            log = 'Gửi hồ sơ'
        elif not self.child_ids.ids:
            if self._is_additional_request():
                log = f'Tiếp nhận công việc bổ sung {self.name}: Chờ tiếp nhận => Đang thực hiện'
            else:
                log = f'Tiếp nhận công việc {self.name}: Chờ tiếp nhận => Đang thực hiện'
        else:
            log = False
        if log:
            self._save_history('action_start', log, timelog)
        return res

        #   Chinh sua HS
    def update_data(self, request_id, data):
        res = super(RequestRequestInherit, self).update_data(request_id, data)
        search_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        name = "Chỉnh sửa hồ sơ" if not search_request.parent_id else ""
        search_request._save_history('action_update', name)
        return res

        #   Phan cong lai HS
    def action_reasign(self, user_id, request_ids, comment, assign_department, *args, **kwargs):
        if isinstance(request_ids, int):
            request_ids = [request_ids]

        search_requests = self.env['request.request'].search([('id', 'in', request_ids)])
        old_assignees = {r.id: {'id': r.user_id.id, 'name': r.user_id.name} for r in search_requests}

        res = super(RequestRequestInherit, self.with_context(do_not_save_history=True)
                    ).action_reasign(user_id, request_ids, comment, assign_department, *args, **kwargs)

        for request in search_requests:
            if request.user_id.id != old_assignees[request.id]['id']:
                old_assignee = old_assignees[request.id]['name']
                request._save_history(
                    'action_reassign',
                    f'Phân công lại công việc {request.name}: {old_assignee} => {request.user_id.name}'
                )
        # search_request_assign = self.env['request.assignment'].search([('request_id.id', '=', search_request.id)], limit=1, order='create_date desc')
        # name = "" if not search_request.parent_id else f"Phân công lại công việc {search_request.name}: {search_request_assign.old_assignee_id.name} => {search_request_assign.recipient_id.name}"
        # search_request._save_history(name, 'action_reassign', request_ids)
        return res

        #   De xuat dieu chinh SLA
    def action_offer_change_deadline(self, request_id, deadline_date, reason=False):
        res = super(RequestRequestInherit, self).action_offer_change_deadline(request_id, deadline_date, reason)
        search_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        sla_offer = self.env['deadline.log'].search([('request_id', '=', request_id)], order='create_date desc', limit=1)

        from_deadline = self.env['request.utils'].convert_client_datetime(sla_offer.old_deadline_date)
        to_deadline = self.env['request.utils'].convert_client_datetime(sla_offer.deadline_date)
        if sla_offer.state == 'app':
            log = f'Điều chỉnh SLA của công việc {search_request.name}, ' \
                  f'deadline: {from_deadline} => {to_deadline}'
            action = 'action_change_sla'
        else:
            log = f'Đề xuất điều chỉnh SLA của công việc {search_request.name}, ' \
                  f'deadline: {from_deadline} => {to_deadline}'
            action = 'action_offer_change_sla'

        search_request._save_history(action, log)
        return res

    def action_confirm_offer(self, offer_id, reason, type):
        res = super(RequestRequestInherit, self).action_confirm_offer(offer_id, reason, type)
        sla_offer = self.env['deadline.log'].search([('id', '=', offer_id)], limit=1)
        from_deadline = self.env['request.utils'].convert_client_datetime(sla_offer.old_deadline_date)
        to_deadline = self.env['request.utils'].convert_client_datetime(sla_offer.deadline_date)
        if type == 'approve':
            log = f"Phê duyệt điều chỉnh SLA của công việc {sla_offer.request_id.name}, " \
                  f"deadline: {from_deadline} => {to_deadline}"
            action = 'action_confirm_change_sla'
        else:
            log = f"Từ chối điều chỉnh SLA của công việc {sla_offer.request_id.name}: " \
                  f"deadline: {from_deadline} => {to_deadline}"
            action = 'action_reject_change_sla'

        sla_offer.request_id._save_history(action, log)
        return res
    #
    # def api_action_done(self, request_id=False, done_reason='', action_type=''):
    #     res = super(RequestRequestInherit, self.with_context(do_not_save_history=True)).api_action_done(request_id, done_reason, action_type)
    #     search_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
    #     if search_request.wkf_request:
    #         name = "" if not search_request.parent_id else f"Hoàn thành công việc {search_request.name}: Đang thực hiện  => Hoàn thành"
    #         search_request._save_history(name, 'action_done', search_request.id)
    #     else:
    #         name = "" if not search_request.parent_id else f"Xác nhận hoàn thành công việc {search_request.name}: Chờ xác nhận hoàn thành => Hoàn thành"
    #         search_request._save_history(name, 'action_confirm_done', search_request.id)
    #     return res

    #   Hoan thanh cong viec hoac xac nhan cong viec hoan thanh
    def _action_close(self, reason=None):
        timelog = fields.datetime.now()

        #   Kiem tra trang thai cong viec de set log tuong ung voi hanh dong thao tac cong viec
        if self.status == 'waiting_done':
            action = 'action_confirm_done'
            prev_status = 'Chờ xác nhận hoàn thành'
        else :
            action = 'action_done'
            prev_status = 'Đang thực hiện'

        old_progress = self.get_display_request_progress()
        res = super(RequestRequestInherit, self.with_context(
            do_not_save_history=bool(self.child_ids.ids) or self.env.context.get('do_not_save_history', False))
                    )._action_close(reason)
        if self.status == 'closed' and res:
            new_progress = self.get_display_request_progress()
            if not self.child_ids.ids and self.parent_id:
                action_label = ('Phê duyệt' if self.parent_stage_id.approved else 'Thực hiện') if action == 'action_done' else 'Xác nhận hoàn thành'
                log = f'{action_label} công việc {self._is_additional_request() and "bổ sung " or ""}' \
                      f'{self.name}: {prev_status} => Hoàn thành'
            # if not self.child_ids.ids and self.parent_id and not self._is_additional_request():
            #     log = f'{action_label} công việc {self.name}: {prev_status} => Hoàn thành'
            # elif not self.child_ids.ids and self.parent_id and self._is_additional_request():
            #     log = f'{action_label} công việc bổ sung {self.name}: {prev_status} => Hoàn thành'
            elif not self.parent_id:
                if self.type == 'cms':
                    log = f'Hoàn thành hồ sơ: {prev_status} => Hoàn thành'
                elif self.type == 'task':
                    if self.child_ids.ids:
                        log = f'Hoàn thành giao việc: {prev_status} => Hoàn thành'
                    else:
                        log = f'{"Thực hiện" if action == "action_done" else "Xác nhận hoàn thành"} công việc: {prev_status} => Hoàn thành'
                elif self.type == 'service_desk':
                    log = f'Hoàn thành dịch vụ hỗ trợ: {prev_status} => Hoàn thành'
                else:
                    log = False
            else:
                log = False

            if log:
                self._save_history(action, log, timelog, old_progress=old_progress, new_progress=new_progress)

        return res

    def action_waiting_done(self, wait_done_reason='', **kwargs):
        timelog = fields.datetime.now()
        prev_status_label = ''
        if self.status == 'refuse_done':
            prev_status_label = 'Thực hiện lại'
        elif self.status == 'started':
            prev_status_label = 'Cần tiếp nhận'
        else:
            prev_status_label = 'Đang thực hiện'
        prev_status = self.status
        old_progress = self.get_display_request_progress()
        res = super(RequestRequestInherit, self).action_waiting_done(wait_done_reason, **kwargs)
        if self.status == 'waiting_done':
            new_progress = self.get_display_request_progress()
            if self.parent_id.id and not self.child_ids.ids:
                if self._is_additional_request():
                    log = f'Thực hiện {"lại " if prev_status == "refuse_done" else ""}công việc bổ sung {self.name}: {prev_status_label} => Chờ xác nhận hoàn thành'
                else:
                    log = f'Thực hiện {"lại " if prev_status == "refuse_done" else ""}công việc {self.name}: {prev_status_label} => Chờ xác nhận hoàn thành'
            elif not self.parent_id.id:
                log = f'Thực hiện {"lại " if prev_status == "refuse_done" else ""}công việc: {prev_status_label} => Chờ xác nhận hoàn thành'
            else:
                log = False
            if log:
                self._save_history('action_wait_done', log, timelog, old_progress=old_progress, new_progress=new_progress)
        return res

    #   Tu choi xac nhan hoan thanh
    def action_refuse_done(self, comment):
        timelog = fields.datetime.now()
        old_progress = self.get_display_request_progress()
        res = super(RequestRequestInherit, self).action_refuse_done(comment)
        if self.status == 'refuse_done':
            new_progress = self.get_display_request_progress()  # Lấy tiến độ thực tế
            if self.parent_id.id and not self.child_ids.ids:
                if self._is_additional_request():
                    log = f'Từ chối xác nhận hoàn thành công việc bổ sung {self.name}: Chờ xác nhận hoàn thành => Thực hiện lại'
                else:
                    log = f'Từ chối xác nhận hoàn thành công việc {self.name}: Chờ xác nhận hoàn thành => Thực hiện lại'
            elif not self.parent_id.id:
                log = f'Từ chối xác nhận hoàn thành công việc {self.name}: Chờ xác nhận hoàn thành => Thực hiện lại'
            else:
                log = False
            if log:
                self._save_history('action_refuse_done', log, timelog, old_progress=old_progress, new_progress=new_progress)
        return res

    #   Tu choi / Tra lai cong viec
    def _action_reject(self, reason=False):
        timelog = fields.datetime.now()
        if self.status == 'started':
            prev_status = 'Cần tiếp nhận'
            action = 'action_refuse'
            action_label = 'Từ chối'
        else:
            prev_status = 'Đang thực hiện'
            action = 'action_reject'
            action_label = 'Trả lại'

        old_progress = self.get_display_request_progress()
        res = super(RequestRequestInherit, self.with_context(
            do_not_save_history=bool(self.child_ids.ids) or self.env.context.get('do_not_save_history', False))
                    )._action_reject(reason)
        if self.flag_reject and res:
            new_progress = self.get_display_request_progress()
            if self.parent_id.id and not self.child_ids.ids and self._is_additional_request():
                log = f'{action_label} công việc bổ sung {self.name}: {prev_status} => Từ chối'
            elif self.parent_id.id and not self.child_ids.ids:
                log = f'{action_label} công việc {self.name}: {prev_status} => Từ chối'
            elif not self.parent_id.id:
                if self.type == 'cms':
                    log = f'Trả lại hồ sơ: {prev_status} => Từ chối'
                elif self.type == 'task':
                    log = f'Từ chối công việc: {prev_status} => Từ chối'
                elif self.type == 'service_desk':
                    log = f'Từ chối dịch vụ hỗ trợ: {prev_status} => Từ chối'
                else:
                    log = False
            else:
                log = False
            if log:
                self._save_history(action, log, timelog, old_progress=old_progress, new_progress=new_progress)

        return res

    #   Trinh vuot cap
    def _action_bypass_rejection(self):
        """

        @return:
        """
        timelog = fields.datetime.now()
        rejected_requests = super(RequestRequestInherit, self)._action_bypass_rejection()
        for request in rejected_requests:
            log = f'Trình vượt cấp, bỏ qua công việc {request.name} của ' \
                  f'[{request.assign_department.code}]-{request.assign_department.name} ' \
                  f'thực hiện bởi {request.user_id.name}'
            request._save_history('action_bypass_rejection', log, timelog)
        return rejected_requests

    #   Bo sung y kien ho so
    def add_action_reason(self, request_id, reason, files=None, **kwargs):
        """

        @return:
        """
        timelog = fields.datetime.now()
        res = super(RequestRequestInherit, self).add_action_reason(request_id, reason, files, **kwargs)
        request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        if not request:
            raise ValidationError(_(f'Can not find request ID = {request_id} in system!'))
        if request.id == request.root_request_id.id:
            return True
        log = f'{request.user_id.name} bổ sung nội dung ý kiến vào công việc {request.name}'
        request._save_history('action_add_reason', log, timelog)
        return res

    def action_change_status_request_request(self, request_id, action_type, reason=False, files=None):
        """
        @return:
        """
        search_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        old_progress = search_request.get_display_request_progress() if search_request else 0
        res = super(RequestRequestInherit, self).action_change_status_request_request(request_id, action_type, reason,
                                                                                      files)
        timelog = fields.datetime.now()
        search_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        new_progress = search_request.get_display_request_progress() if search_request else 0
        log = ""

        if action_type == "action_approved_request_request":
            log = f'Phê duyệt hồ sơ'
        elif action_type == "action_refuse_request_request":
            log = f'Từ chối hồ sơ'
        elif action_type == "action_save_request_request":
            log = f'Lưu hồ sơ'
        elif action_type == "action_refuse_after_approved_request_request":
            log = f'Hủy sau duyệt hồ sơ'

        #   Using when upgrade python version >= 3.10
        # match action_type:
        #     case "action_approved_request_request":
        #         log = "Phê duyệt hồ sơ"
        #     case "action_refuse_request_request":
        #         log = "Từ chối hồ sơ"
        #     case "action_refuse_request_request":
        #         log = "Lưu hồ sơ"
        #     case "action_refuse_request_request":
        #         log = "Hủy sau duyệt hồ sơ"
        #     case _:
        #         log = False

        search_request._save_history('action_add_reason', log, timelog, old_progress=old_progress, new_progress=new_progress)
        return res


