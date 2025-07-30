# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
import requests


class SapApiSynchronizeLog(models.Model):
    _name = 'sap.api.synchronize.log'
    _description = 'Sap Api Synchronize Log'

    name = fields.Char(string="API Name")
    url = fields.Char(string='API url')
    res_model = fields.Char(string="Synchronize Model")
    state = fields.Selection([('success', 'Success'), ('error', 'Error'), ('pending', 'Pending'), ('cancel', 'Canceled')], string='State')
    result = fields.Text(string='Result')
    create_date = fields.Datetime(string='Create Date')

    @api.model
    def create(self, vals):
        res = super(SapApiSynchronizeLog, self).create(vals)
        return res

