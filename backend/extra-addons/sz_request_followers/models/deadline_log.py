# Created by trananhdung on 01/08/2022
# -*- coding: utf-8 -*-
from odoo import models, _


class DeadlineLog(models.Model):
    _inherit = 'deadline.log'

    #9327 comment
    # for change SLA
    # def get_receipt_noti_change_sla(self):
    #     """
    #
    #     :return:
    #     """
    #     users = self.env['res.users']
    #     current_user = self.env.user
    #     if self.user_id.id != self.request_id.user_id.id:
    #         users |= self.request_id.user_id
    #
    #     users |= self.request_id._get_added_followers_by_users(users)
    #     users -= current_user
    #     receiver_ids = ','.join([str(i) for i in users.ids])
    #     return receiver_ids

    # def get_receipt_noti_creator_change_sla(self):
    #     """
    #
    #     :return:
    #     """
    #     users = self.env['res.users']
    #     current_user = self.env.user
    #     if self.user_id.id == self.request_id.user_id.id:
    #         users |= (self.request_id.created_by_id | self.request_id.s_user_id)
    #     users |= self.request_id._get_added_followers_by_users(users)
    #     users -= current_user
    #     receiver_ids = ','.join([str(i) for i in users.ids])
    #     return receiver_ids


    # for confirm sla
    # def get_receipt_noti_for_confirm_sla(self):
    #     """
    #
    #     :return:
    #     """
    #     users = self.env['res.users']
    #     current_user = self.env.user
    #     users |= self.request_id.user_id
    #     users |= self.request_id._get_added_followers_by_users(users)
    #     users -= current_user
    #     receiver_ids = ','.join([str(i) for i in users.ids])
    #     return receiver_ids
