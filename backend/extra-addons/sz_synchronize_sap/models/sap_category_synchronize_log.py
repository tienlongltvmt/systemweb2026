# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
import requests


class SapCategorySynchronizeLog(models.Model):
    _name = 'sap.category.synchronize.log'
    _description = 'Sap Category Synchronize Log'

    name = fields.Char(string="API Name")
    url = fields.Char(string='API url')
    state = fields.Selection([('success', 'Success'), ('error', 'Error')], string='State')
    result = fields.Text(string='Result')
    create_date = fields.Datetime(string='Create Date')