# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError


class ActionChangeStatusRequest(models.Model):
    _inherit = 'action.change.status.request'

    action_template_id = fields.Many2one(comodel_name='request.template', string='Mã công việc')
