# -*- coding: utf-8 -*-
from odoo import models, _


class DeadlineLog(models.Model):
    _inherit = 'deadline.log'

    def sla_request_management(self, user, limit):
        try:
            list_sla_request = []
            request_ids = self.env['deadline.log'].search([('state', '=', 'offer')], order='id desc').\
                mapped('request_id').filtered(lambda x: x.created_by_id.id == user.id and not x.closed and
                                                        not x.flag_active and not x.flag_cancel and not x.waiting_done and not x.flag_reject)
            base_url = self.env['ir.config_parameter'].get_param('web.base.url')
            base_image_url = base_url + '/api/image/user_avatar/%s'
            for r in request_ids:
                if len(list_sla_request) == limit:
                    break
                # attachment_user = self.env['ir.attachment'].sudo().search(
                #     [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                #      ('res_model', '=', 'res.partner')], limit=1)
                # user_avatar_url = attachment_user.datas
                res = {
                    'id': r.id,
                    'name': r.name or '',
                    'name_request': r.name_request or '',
                    'type': r.type or '',
                    'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                    'started': r.started,
                    'closed': r.closed,
                    'flag_active': r.flag_active,
                    'flag_cancel': r.flag_cancel,
                    'waiting_done': r.waiting_done,
                    'refuse_done': r.refuse_done,
                    'flag_validation': r.flag_validation,
                    'flag_reject': r.flag_reject,
                    # 'user_name': r.user_id.name or '',
                    # 'user_avatar_url': user_avatar_url,
                    'user': {
                        'name': r.user_id.name or '',
                        'email': r.user_id.employee_id.work_email or '',
                        'avatar': r.user_id.id and base_image_url % (r.user_id.id or -1) or None
                    },
                    'assign_department_name': r.assign_department.name or '',
                    'bas_limit_time': r.bas_limit_time or 0,
                    'user_email': r.user_id.employee_id.work_email or '',
                }
                list_sla_request.append(res)

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy thông tin thành công'),
                'list_all': list_sla_request,
            }
            return return_data
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': e,
            }

    # for change SLA
    def get_receipt_noti_change_sla(self):
        """

        :return:
        """
        users = self.env['res.users']
        current_user = self.env.user
        if self.user_id.id != self.request_id.user_id.id:
            users |= self.request_id.user_id - current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_receipt_noti_creator_change_sla(self):
        """

        :return:
        """
        users = self.env['res.users']
        current_user = self.env.user
        if self.user_id.id == self.request_id.user_id.id:
            users |= (self.request_id.created_by_id | self.request_id.s_user_id) - current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_receipt_email_creator_change_sla(self):
        """

        @return:
        """
        users = self.env['res.users']
        if self.user_id.id == self.request_id.user_id.id:
            users |= (self.request_id.created_by_id | self.request_id.s_user_id)
        return ','.join([user.partner_id.email_formatted or '' for user in users])

    # for confirm sla
    def get_receipt_noti_for_confirm_sla(self):
        """

        :return:
        """
        users = self.env['res.users']
        current_user = self.env.user
        users |= self.request_id.user_id - current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_receipt_email_for_confirm_sla(self):
        user = self.env['res.users']
        user |= self.request_id.user_id
        return user.partner_id.email_formatted or ''
