# -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError

# TODO: Deprecated - Need to remove


class BasDocumentType(models.Model):
    _name = 'bas.document.type'
    _description = "Document type"
    _order = 'id desc'

    name = fields.Char(string="Tên", required=True)
    active = fields.Boolean(default=True, index=True)
