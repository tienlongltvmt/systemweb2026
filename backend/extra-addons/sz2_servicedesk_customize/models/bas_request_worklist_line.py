# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
# TODO: Deprecated - Need to remove -OK

# Đã cmt init
class BasRequestWorklistLine(models.Model):
    _name = "bas.request.worklist.line"
    _description = 'Bas Request Worklist Line'

    name = fields.Char(string='Worklist Name', required=True)
    code = fields.Char(string='Code', required=True)
    result = fields.Char(string='Worklist Result')
    completed = fields.Boolean(default=False, string="Completed")
    request_id = fields.Many2one('request.request', string='Request')