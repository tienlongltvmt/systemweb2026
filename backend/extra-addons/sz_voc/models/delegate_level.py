# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class VocDelegateLevel(models.Model):
    _name = 'voc.delegate.level'
    _description = 'Voc Delegate Level'

    name = fields.Char(string=_('Name'), related='voters_id.name')
    category_type = fields.Selection(selection=lambda self: self.env['voc.config'].category_types,
                                     string=_('Category'), related='category_id.category_type')
    category_id = fields.Many2one(comodel_name='voc.ass_category', string=_('Category'), required=False)
    period_id = fields.Many2one(comodel_name='voc.ass_period', required=True, string=_('Assessment Period'))
    level = fields.Selection(selection=lambda self: self.env['voc.config'].delegate_levels,
                             required=True, string=_('Level'))
    ratio = fields.Float(string=_('Ratio (%)'))
    voters_id = fields.Many2one('voc.config_voters', string=_('Voters'))

    @api.constrains('period_id', 'category_type', 'level', 'voters_id')
    def _constraint_category_for_level_in_period(self):
        """
        Prevent duplicate config for delegate level in period for each category
        @return:
        """
        levels = dict(self._fields['level']._description_selection(self.env))
        categories = dict(self._fields['category_type']._description_selection(self.env))
        for r in self:
            others = self.search([('period_id', '=', r.period_id.id),
                                  ('category_id', '=', r.category_id.id),
                                  ('level', '=', r.level),
                                  ('voters_id', '=', r.voters_id.id),
                                  ('id', '!=', r.id)])
            if others.ids:
                raise ValidationError(_('You have configured %s for category %s in period %s')
                                      % (levels[r.level], categories[r.category_type], r.period_id.name))
