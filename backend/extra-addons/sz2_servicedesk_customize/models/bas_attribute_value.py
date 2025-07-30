# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
import logging
from odoo.exceptions import ValidationError

_logger = logging.getLogger(__name__)


class BasAttributeValue(models.Model):
    _name = 'bas.attribute.value'
    _description = 'Bas Attribute Value'
    _inherit = [
        'mail.activity.mixin',
    ]

    name = fields.Char(string='Name', required=True)
    # time_active = fields.Date(string="Time active")
    from_active = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    to_active = fields.Date(string="To active", default="9998-12-31")
    active = fields.Boolean(default=True, index=True)
    condition_value_lines = fields.One2many('bas.attribute.value.line', 'attribute_value_id', string='Chi tiết giá trị thuộc tính')
    is_number_value = fields.Boolean(string='Là giá trị dạng số', default=False)
    attribute_line_ids = fields.One2many(comodel_name='bas.attribute.line',
                                         inverse_name='attribute_value_id',
                                         string=_('Attribute Lines'))
    attribute_id = fields.Many2one(comodel_name='bas.attribute', string=_('Attribute'),
                                   compute='_compute_single_attribute', store=True)

    @api.depends('attribute_line_ids', 'attribute_line_ids.attribute_id')
    def _compute_single_attribute(self):
        for r in self:
            r.attribute_id = r.attribute_line_ids[:1].attribute_id

    @api.model
    def name_search(self, name='', args=None, operator='ilike', limit=100):
        args = list(args or [])
        if self.env.context.get('nhomtrinh'):
            return self.env['bas.attribute'].search([('is_submission_group', '=', True)]).mapped('line_ids.attribute_value_id').name_get()
        if self.env.context.get('attribute_ids_domain'):
            type = self.env.context.get('type', False)
            partner_department_id = self.env.context.get('partner_department_id', False)
            author_department_id = self.env.context.get('author_department_id', False)
            if partner_department_id:
                att_value_ids = self.env['hr.department'].browse(partner_department_id).attribute_value_ids.ids
            else:
                att_value_ids = self.env['hr.department'].browse(author_department_id).attribute_value_ids.ids
            value_ids = []
            for att in self.env['bas.attribute'].browse(self.env.context.get('attribute_ids_domain')[0][2]):
                if self.env['bas.attribute.value'].browse(self.env.context.get('attribute_value_ids_domain')[0][2]):
                    not_line = self.env['bas.attribute.line'].search(
                        [('attribute_id', '=', att.id or att.id.origin),
                         ('attribute_value_id', 'in',
                          self.env['bas.attribute.value'].browse(self.env.context.get('attribute_value_ids_domain')[0][2]).ids)])
                    if not_line:
                        continue
                    else:
                        if att.is_submission_group and type == 'cms' and att_value_ids:
                            value_ids += att_value_ids
                        else:
                            value_ids += att.line_ids.mapped('attribute_value_id').ids
                else:
                    if att.is_submission_group and type == 'cms' and att_value_ids:
                        value_ids += att_value_ids
                    else:
                        value_ids += att.line_ids.mapped('attribute_value_id').ids

            attributes = self.env['bas.attribute.value'].browse(value_ids)
            return attributes.name_get()

        return super(BasAttributeValue, self).name_search(
            name=name, args=args, operator=operator, limit=limit)

    @api.constrains('from_active', 'to_active')
    def _from_active_lower_to_active(self):
        if self.from_active > self.to_active:
            raise ValidationError(_("The from active must be lower than to active."))
        if self.to_active < fields.Date.today():
            raise ValidationError(_("The to active must be greater than to day."))

    def get_attributes(self):
        """

        @return:
        """
        attrs = {}
        for r in self:
            attr = r.get_single_attribute()
            if attr.id in attrs:
                attrs[attr.id] |= r
            else:
                attrs[attr.id] = r

        return attrs

    def get_single_attribute(self):
        """

        @return:
        """
        self.ensure_one()
        attr_line = self.env['bas.attribute.line'].search([('attribute_value_id', '=', self.id)], limit=1)
        return attr_line.attribute_id


class BasAttributeValueLine(models.Model):
    _name = 'bas.attribute.value.line'
    _description = 'attribute value line'

    condition = fields.Selection(
        [('=', 'Bằng'), ('<', 'Nhỏ hơn'), ('<=', 'Nhỏ hơn hoặc bằng'), ('>', 'Lớn hơn'), ('>=', 'Lớn hơn hoặc bằng')],
        string='Điều kiện')
    condition_value = fields.Float(string='Giá trị', digits=(16, 0), default=0)
    attribute_value_id = fields.Many2one('bas.attribute.value')
