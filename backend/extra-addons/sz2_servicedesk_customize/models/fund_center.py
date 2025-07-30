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


class FundCenter(models.Model):
    _name = 'fund.center'
    _description = 'Fund Center'
    _order = 'id desc'

    name = fields.Char(string="Fund Name", required=True)
    code = fields.Char(string="Fund Code", required=True)
    active = fields.Boolean(default=True, index=True)
    department_id = fields.Many2one('hr.department', string='Department')
    fm_area = fields.Char(string="FM Area")

    _sql_constraints = [
        ('code_uniq', 'unique (code)',
         'The code must be unique !')
    ]
