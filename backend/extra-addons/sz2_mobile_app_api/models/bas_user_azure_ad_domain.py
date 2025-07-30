# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class BassUerzAureDomain(models.Model):
    _name = 'bas.user.azure.domain'
    _description = 'Bas User Azure Domain'

    user_domain = fields.Char(string='Domain user được phép sd')
