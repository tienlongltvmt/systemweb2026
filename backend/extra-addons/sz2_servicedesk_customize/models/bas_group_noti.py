# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class BasGroupNoti(models.Model):
    _name = 'bas.group.noti'
    _description = 'Cau hinh nhom user nhan noti theo wf'

    name = fields.Char(string='Tên nhóm', required=True)
    user_ids = fields.Many2many('res.users', 'bas_group_noti_user_rel', 'group_id', 'user_id')
