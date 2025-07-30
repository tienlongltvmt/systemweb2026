# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import UserError
import urllib.request
from PIL import Image
import requests
from io import BytesIO
import base64

class MoldelButton(models.Model):
    _name = 'model.button'
    _description = 'Model Button'

    name = fields.Char(string='Name')
    key = fields.Char(string='Key')
    model = fields.Char(string='Model')
    sequence = fields.Integer(string='sequence')
    active = fields.Boolean(string='Active', default=True)
    note = fields.Text(string='Note')