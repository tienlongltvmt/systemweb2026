# Created by trananhdung on 26/07/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api


class MailTemplate(models.Model):
    _inherit = 'mail.template'

    bas_type = fields.Selection(selection_add=[('add_follower', 'Add Request Follower'),
                                               ('remove_follower', 'Remove Request Follower')])
