# -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import UserError, AccessError, ValidationError, Warning
import collections
import pytz
import calendar
# TODO: Deprecated - Need to remove


class RequestBudget(models.Model):
    _name = 'request.budget'
    _description = "Request budget"
    _order = 'id desc'

    budget_amount = fields.Float(string='Budget Amount', digits=(16, 0))
    department_id = fields.Many2one('hr.department', string="Submission Unit")
    fund_center_id = fields.Many2one('fund.center', string="Fund Center")
    commitment_group_id = fields.Many2one('commitment.group', string='Commitment Group')
    request_id = fields.Many2one('request.request', string='Request')
    cost_department_id = fields.Many2one('hr.department', string="Cost Department")
    advance_amount = fields.Float(string='Advance Amount', digits=(16, 0))
    residual_amount = fields.Float(string='Residual Amount', digits=(16, 0), compute='get_residual_amount', store=True)
    budget_parent_id = fields.Many2one('request.budget', string='Budget parent id')

    @api.depends('budget_amount', 'advance_amount')
    def get_residual_amount(self):
        for r in self:
            r.residual_amount = (r.budget_amount or 0) - (r.advance_amount or 0)

    @api.depends('type_id', 'stage_id')
    def _compute_next_stage_ids(self):
        for record in self:
            routes = self.env['request.stage.route'].search(
                record._get_next_stage_route_domain())
            record.next_stage_ids = (
                    record.stage_id + routes.mapped('stage_to_id'))

    @api.onchange('type_id', 'default_urgency')
    def onchange_type_id_default_urgency(self):
        for r in self:
            if r.type_id and r.default_urgency:
                deadline_date = r._get_deadline_date()
                if deadline_date:
                    r.deadline_date = deadline_date - timedelta(hours=7)
                else:
                    r.deadline_date = False
            else:
                r.deadline_date = False

    @api.depends('stage_id.route_out_ids.stage_from_id.started')
    def _compute_can_be_started(self):
        for record in self:
            record.can_be_started = any((
                r.start for r in record.stage_id.route_out_ids))

    @api.onchange('attribute_ids')
    def onchange_attribute(self):
        for r in self:
            value_ids = []
            for att in r.attribute_ids:
                for line in att.line_ids:
                    value_ids.append(line.attribute_value_id.id)
            return {'domain': {'attribute_value_ids': [('id', 'in', value_ids)]}}

    @api.onchange('attribute_value_ids')
    def onchange_attribute_value(self):
        for r in self:
            if not r.attribute_value_ids:
                continue
            value_ids = []
            for att in r.attribute_ids:
                if r.attribute_value_ids:
                    not_line = self.env['bas.attribute.line'].search(
                        [('attribute_id', '=', att.id or att.id.origin), ('attribute_value_id', 'in', r.attribute_value_ids.ids)])
                    if not_line:
                        continue
                    else:
                        for line in att.line_ids:
                            value_ids.append(line.attribute_value_id.id)
            return {'domain': {'attribute_value_ids': [('id', 'in', value_ids)]}}
