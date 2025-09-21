# Created by trananhdung on 01/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, _, api
from odoo.exceptions import ValidationError


class ExperienceType(models.Model):
    _name = "experience.type"
    _description = "Loại năng lực"
    _rec_name = 'name'

    name = fields.Char(string=_("Tên"), required=True)
    code = fields.Char(string=_("Mã"), required=True)

    @api.constrains('code')
    def check_constrain_code(self):
        for rec in self:
            exist_record = self.search_count(
                [('code', '=', rec.code), ('id', '!=', rec.id)])
            if exist_record > 0:
                raise ValidationError('Mã đã tồn tại!')
