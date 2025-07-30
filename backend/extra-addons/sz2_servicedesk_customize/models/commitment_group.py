# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import requests
from requests.auth import HTTPBasicAuth
from datetime import datetime
import json
import logging
import odoo

_logger = logging.getLogger(__name__)


class CommitmentGroup(models.Model):
    _name = 'commitment.group'
    _description = 'Commitment Group'

    name = fields.Char(string="Commitment Name")
    code = fields.Char(string="Commitment Code", required=True)
    active = fields.Boolean(default=True, index=True)
    fm_area = fields.Char(string="FM Area")

    _sql_constraints = [
        ('code_uniq', 'unique (code)',
         'The code must be unique !')
    ]
