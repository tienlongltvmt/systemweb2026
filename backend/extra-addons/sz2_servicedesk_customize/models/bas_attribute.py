# -*- coding: utf-8 -*-

from datetime import datetime
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class BasAttributeLine(models.Model):
    _name = 'bas.attribute.line'
    _description = 'Bas Attribute Line'

    attribute_id = fields.Many2one('bas.attribute', string='Attribute')
    attribute_value_id = fields.Many2one('bas.attribute.value', string='Attribute value', required=True)
    active = fields.Boolean(related='attribute_value_id.active', store=True, string='Active')


class BasAttribute(models.Model):
    _name = 'bas.attribute'
    _description = 'Bas Attribute'

    name = fields.Char(string='Name', required=True)
    code = fields.Char(string='Code', required=True)
    is_submission_group = fields.Boolean(default=False, string='Là nhóm trình')
    line_ids = fields.One2many('bas.attribute.line', 'attribute_id', string='Attribute lines')
    active = fields.Boolean(string='Trạng thái', default=True)

    @api.depends('name', 'code')
    def name_get(self):
        res = []
        for record in self:
            value = '[' + (record.code or '') + ']' + ' ' + (record.name or '')
            res.append((record.id, value))
        return res

    @api.constrains('code')
    def _check_unique_code(self):
        for line in self:
            if len(self.env['bas.attribute'].search([('code', '=', line.code)])) > 1:
                raise ValidationError(_("Code must be unique."))

    def get_attribute_value_by_number(self, number):
        """

        @param number: number
        @return:
        """
        self.ensure_one()
        values = self.line_ids.mapped('attribute_value_id')
        mapped_value = self.env['bas.attribute.value']
        for value in values:
            if not value.is_number_value:
                continue
            mapped = True
            for line in value.condition_value_lines:
                if line.condition == '>':
                    mapped = mapped and number > line.condition_value
                elif line.condition == '>=':
                    mapped = mapped and number >= line.condition_value
                elif line.condition == '<=':
                    mapped = mapped and number <= line.condition_value
                elif line.condition == '<':
                    mapped = mapped and number < line.condition_value
                elif line.condition == '=':
                    mapped = mapped and number == line.condition_value
            if mapped:
                mapped_value = value
                break
        return mapped_value
