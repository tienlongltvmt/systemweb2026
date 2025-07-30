# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class BasUnitCode(models.Model):
    _name = 'bas.unit.code'
    _description = 'Bas Unit Code'

    name = fields.Char(string="Tên mã đơn vị cơ sở", required=True)