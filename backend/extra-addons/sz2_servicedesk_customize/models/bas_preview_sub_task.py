# -*- coding: utf-8 -*-

from datetime import datetime
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
# TODO: Deprecated - Need to remove


class BasPreviewSubTask(models.Model):
    _name = 'bas.preview.sub.task'
    _description = 'Bas Preview Sub Task'

    request_id = fields.Many2one('request.request', string="Request", ondelete='cascade')
    stage_id = fields.Many2one('request.stage', string="Stage")
    department_id = fields.Many2one('hr.department', string="Department")
    deadline_date = fields.Datetime(string='Deadline')
    bas_limit_time = fields.Integer()
    name_request = fields.Char(string='Name request')
