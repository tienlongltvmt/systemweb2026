# Created by trananhdung on 29/11/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import MissingError, ValidationError


class BasAttributeLine(models.Model):
    _inherit = 'bas.attribute.line'

    attribute_value_code = fields.Char(string='Value Code', related='attribute_value_id.code')

    def name_get(self):
        """

        """
        return [(r.id, f'[{r.attribute_id.code} - {r.attribute_value_id.code}] {r.attribute_id.name}/{r.attribute_value_id.name}') for r in self]

    @api.constrains('attribute_value_id')
    def _check_unique_attribute_value_id(self):
        for rec in self:
            if len(self.search([('attribute_value_id', '=', rec.attribute_value_id.id)])) > 1:
                raise ValidationError(_('Mã giá trị thuộc tính đã tồn tại'))

    @api.constrains('attribute_id', 'attribute_value_id.code')
    def _check_unique_attribute_id_value_code(self):
        for rec in self:
            if len(self.search([('attribute_id', '=', rec.attribute_id.id), ('attribute_value_id.code', '=', rec.attribute_value_id.code)])) > 1:
                raise ValidationError(_(f'Mã giá trị thuộc tính {rec.attribute_value_id.code} đã tồn tại'))


class BasAttributeValue(models.Model):
    _inherit = 'bas.attribute.value'

    code = fields.Char(string=_('Code'), required=True)

    def name_get(self):
        """

        """
        return [(r.id, (f'[{r.code}] ' if r.code else '') + r.name) for r in self]
