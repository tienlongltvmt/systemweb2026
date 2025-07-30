# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class ConfigVoters(models.Model):
    _name = 'voc.config_voters'
    _description = 'Voc Config Voters'

    name = fields.Char(string=_('Name'))
    description = fields.Text(string=_('Description'))
    level = fields.Selection(selection=lambda self: self.env['voc.config'].delegate_levels,
                             required=True, string=_('Level'))
