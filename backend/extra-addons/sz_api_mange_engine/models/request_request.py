# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestRequest(models.Model):
    _inherit = 'request.request'

    sdp_cloud_status = fields.Selection([('no_sync', "Không đồng bộ"),
                                         ('open', "Chờ thực hiện"),
                                         ('fail', "Lỗi"),
                                         ('done', 'Hoàn thành')
                                         ],
                                        string="Trạng thái đồng bộ SDP Cloud",
                                        default='no_sync')
    sdp_cloud_id = fields.Char("SDP Cloud ID")
    sdp_date_update = fields.Datetime("Ngày tạo đồng bộ data")

    @api.model
    def create(self, vals):
        if self._context.get('is_sync_sdp', False):
            vals.update({
                'sdp_cloud_status': 'open',
            })
        return super(RequestRequest, self).create(vals)

    def action_create(self, api_vals):
        """
        extend func khi tạo dữ liệu từ api
        """
        is_sync = False
        list_assign_department = self.get_list_assign_department_sync()
        assign_department = api_vals.get('assign_department_id', False)
        if list_assign_department and assign_department:
            if assign_department in list_assign_department:
                # api_vals.update({
                #     'sdp_cloud_status': 'open',
                # })
                is_sync = True
        request = super(RequestRequest, self.with_context(is_sync_sdp=is_sync)).action_create(api_vals)
        if is_sync:
            self.action_push_data_sync_sdp_cloud(request.id)
        return request

    def create_attachment_request(self, filename, data, request_action, **kwargs):
        is_sync = False
        list_assign_department = self.get_list_assign_department_sync()
        assign_department = self.assign_department.id
        if list_assign_department and assign_department:
            if assign_department in list_assign_department:
                is_sync = True
        attachment = super(RequestRequest, self).create_attachment_request(filename, data, request_action, **kwargs)
        if is_sync and attachment:
            self.action_send_attachment_file_request(attachment)
        return attachment

    ### Action change status

    # def start_request(self, user, request_ids):
    #     """action tiếp nhận công việc"""
    #     data = super(RequestRequest, self).start_request(user, request_ids)

    def action_waiting_done(self, wait_done_reason, attachment_ids=None, **kwargs):
        """
        action gửi kết quả công vic
        """
        wait_done = super(RequestRequest, self).action_waiting_done(wait_done_reason, attachment_ids=attachment_ids,
                                                                    **kwargs)
        if wait_done:
            self.action_update_state_to_sdp_cloud()
        return wait_done

    def _action_cancel(self, cancel_stage, reason=None):
        """
        action hủy công việc
        """
        res = super(RequestRequest, self)._action_cancel(cancel_stage, reason)
        if res:
            self.action_update_state_cancel_to_sdp_cloud()
        return res

    def action_refuse_done(self, comment):
        """
        action tù chối xác nhận công việc --> thực hiện lại
        """
        record = super().action_refuse_done(comment)
        self.action_refuse_done_to_sdp_cloud()
        return record

    def get_list_assign_department_sync(self):
        sdp_assign_department = self.env['ir.config_parameter'].sudo().get_param(
            'sz_api_mange_engine.sdp_assign_department', False)
        list_assign_department = []
        if sdp_assign_department:
            list_split_sync = sdp_assign_department.split("/")
            list_assign_department = [int(number) for number in list_split_sync if number.isnumeric()]
        return list_assign_department

    def action_reassign(self, user_id, request_ids, comment, assign_department, *args, **kwargs):
        res = super().action_reassign(user_id, request_ids, comment, assign_department, *args, **kwargs)
        self.action_update_technician_description_to_sdp_cloud(user_id, request_ids, comment)
        return res

    def action_refuse_done_to_sdp_cloud(self):
        request_id = self.id
        self.env['sdp.cloud.sync.log'].with_delay(
            channel='root.action_push_request_sync').action_update_status_refuse_done_to_sdp_cloud(request_id)

    def action_update_state_cancel_to_sdp_cloud(self):
        request_id = self.id
        self.env['sdp.cloud.sync.log'].with_delay(
            channel='root.action_push_request_sync').action_update_status_cancel_to_sdp_cloud(request_id)

    def action_update_state_to_sdp_cloud(self):
        request_id = self.id
        self.env['sdp.cloud.sync.log'].with_delay(
            channel='root.action_push_request_sync').action_update_status_to_sdp_cloud(request_id)

    def action_send_attachment_file_request(self, attachment):
        request_id = self.id
        self.env['sdp.cloud.sync.log'].with_delay(channel='root.action_push_request_sync').action_send_attachment_file(attachment, request_id)

    def action_push_data_sync_sdp_cloud(self, request_id=False):
        self.env['sdp.cloud.sync.log'].with_delay(
            channel='root.action_push_request_sync').action_sdp_create_requests_data(request_id)

    def action_update_technician_description_to_sdp_cloud(self, user_id=False, request_ids=False, comment=False):
        self.env['sdp.cloud.sync.log'].with_delay(
            channel='root.action_push_request_sync').action_update_technician_description_to_sdp_cloud(user_id, request_ids, comment)
