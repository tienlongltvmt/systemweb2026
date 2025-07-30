# Created by trananhdung on 16/02/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class DocumentTag(models.Model):
    _name = 'document.tag'
    _order = 'name'
    _description = _('Document Hashtag')

    name = fields.Char(string=_('Hashtag'), required=True)
