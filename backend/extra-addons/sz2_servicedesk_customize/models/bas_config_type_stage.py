# -*- coding: utf-8 -*-

from datetime import datetime
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class BasConfigTypeStage(models.Model):
    _name = 'bas.config.type.stage'
    _description = 'Bảng cấu hình stage'

    name = fields.Char(string="Name", required=True)
    line_ids = fields.One2many('bas.config.type.stage.line', 'config_type_id', string="Line", copy=True)

    @api.returns('self', lambda value: value.id)
    def copy(self, default=None):
        default = dict(default or {})
        default.update(
            name=_("%s (copy)") % (self.name or ''))
        return super(BasConfigTypeStage, self).copy(default)


class BasConfigTypeStageLine(models.Model):
    _name = 'bas.config.type.stage.line'
    _description = 'Chi tiết'

    config_type_id = fields.Many2one('bas.config.type.stage', string="Config type stage", required=True, ondelete='cascade')
    stage_id = fields.Many2one('request.stage', string="Stage", required=True)
    route_id = fields.Many2one('request.stage.route', string="Route", required=True)

    @api.constrains('stage_id')
    def _check_line_stage(self):
        for record in self:
            if record.config_type_id.line_ids:
                if not (record.config_type_id.line_ids.mapped('stage_id').filtered(lambda x: x.started)):
                    raise ValidationError(_('Trạng thái phải có bắt đầu!'))

    @api.constrains('route_id')
    def _check_line_route(self):
        for record in self:
            if record.config_type_id.line_ids:
                if not (record.config_type_id.line_ids.mapped('route_id').mapped('stage_to_id').filtered(lambda x: x.closed)):
                    raise ValidationError(_('Route phải có trạng thái kết thúc!'))

    @api.onchange('stage_id')
    def _onchange_stage_id(self):
        for rec in self:
            if rec.stage_id:
                if rec.stage_id.closed:
                    rec.route_id = False
                    route_ids = self.env['request.stage.route'].search([('stage_from_id', 'in', rec.stage_id.ids)])
                    return {'domain': {'route_id': [('id', 'in', route_ids.ids)]}}
                route_ids = self.env['request.stage.route'].search([('stage_from_id', 'in', rec.stage_id.ids)])
                rec.route_id = False
                return {'domain': {'route_id': [('id', 'in', route_ids.ids)]}}
            else:
                return {'domain': {'route_id': [('id', 'in', [])]}}