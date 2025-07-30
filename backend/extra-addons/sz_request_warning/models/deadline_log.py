# Created by trananhdung on 19/12/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _


class DeadlineLog(models.Model):
    _inherit = 'deadline.log'

    #   Function phe duyet de xuat thay doi SLA
    def action_approve(self):
        """
        To adjust request's warning jobs
        @return:
        """
        res = super().action_approve()
        self.request_id._adjust_warning_jobs()
        return res
