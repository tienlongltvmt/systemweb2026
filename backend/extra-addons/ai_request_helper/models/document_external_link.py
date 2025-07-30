# Created by trananhdung on 15/03/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _


class DocumentExternalLink(models.Model):
    _name = 'document.external.link'
    _description = _('Document External Link')

    name = fields.Char(string=_('Name'))
    link = fields.Text(string=_('Link'))

