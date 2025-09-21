# Created by trananhdung on 01/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, _, api
from odoo.exceptions import ValidationError


class ExperienceDefinition(models.Model):
    _name = "experience.definition"
    _description = "Năng lực chuyên môn"
    _rec_name = 'name'

    name = fields.Char(string=_("Tên"), required=True)
    code = fields.Char(string=_("Mã"), required=True)
    experience_type_id = fields.Many2one('experience.type',
                                         string="Loại năng lực")
    type_id = fields.Many2one('request.type', string="Chức năng nhiệm vụ")
    number_level = fields.Integer('Số lượng cấp bậc')
    valid_from = fields.Date('Hiệu lực từ')
    valid_to = fields.Date('Hiệu lực đến')
    active = fields.Boolean(string="Hiệu lực", default=True)

    @api.constrains('code')
    def check_constrain_code(self):
        for rec in self:
            exist_record = self.search_count(
                [('code', '=', rec.code), ('id', '!=', rec.id)])
            if exist_record > 0:
                raise ValidationError('Mã đã tồn tại!')
