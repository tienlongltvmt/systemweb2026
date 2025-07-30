# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
# TODO: Deprecated - Need to remove -OK

# Đã cmt init
class BasTitleRequest(models.Model):
    _name = 'bas.title.request'
    _description = 'Tiêu đề công việc'

    name = fields.Char(string="Title Request", required=True)