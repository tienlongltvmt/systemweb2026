# -*- coding: utf-8 -*-

from datetime import datetime
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _


class RequestSlaRule(models.Model):
    _inherit = 'request.sla.rule'

    line_tag_ids = fields.Many2many('request.kind.line.tag', 'sla_rule_tag_line_rel', 'rule_id', 'tag_id')
    line_ids = fields.One2many('sla.rule.tag.line', 'sla_rule_id')
    bas_categ_line_id = fields.Many2one('bas.categ.line', required=True)
    categ_line_ids = fields.Many2many('bas.categ.line', compute='compute_categ_line_ids', store=True)

    @api.depends('request_type_id', 'request_type_id.categ_line_ids')
    def compute_categ_line_ids(self):
        for r in self:
            r.categ_line_ids = [(6, False, r.request_type_id.categ_line_ids.ids)]

    @api.onchange('request_type_id', 'bas_categ_line_id')
    def request_type_id_change(self):
        for r in self:
            line_ids = [(6, False, list())]
            if r.bas_categ_line_id:
                for line in r.request_type_id.kind_line_ids.filtered(lambda l: r.bas_categ_line_id.id in (l.categ_line_ids.ids or [])):
                    if line.tag_ids:
                        for tag in line.tag_ids.filtered(lambda l: l.active):
                            vals = {
                                'stage_id': tag.stage_id.id,
                                'r_department_id': tag.r_department_id.id,
                                'type_id': tag.type_id.id or tag.kind_line_id.request_type_id.id,
                                'categ_ids': [(6, False, tag.category_id.ids or tag.categ_ids.ids)],
                                'attr_value_ids': [(6, False, tag.attr_value_ids.ids)],
                                'department_id': tag.department_id.id,
                                'step': tag.step,
                            }
                            line_ids.append((0, 0, vals))
                    else:
                        vals = {
                            'attr_value_ids': [(6, False, line.attribute_ids.mapped('line_ids').ids)],
                            'department_id': line.department_id.id,
                        }
                        line_ids.append((0, 0, vals))
            r.line_ids = line_ids

    def action_update_khanh(self):
        self.env['request.sla.rule'].sudo().search([('line_ids', '=', False)]).request_type_id_change()


# class RequestSlaRuleLine(models.Model):
#     _inherit = 'request.sla.rule.line'
#
#     def open_config(self):
#         self.ensure_one()
#         kind_line_ids = self.sla_rule_id.request_type_id.kind_line_ids
#         if kind_line_ids:
#             action = self.env.ref('sz2_servicedesk_customize.action_kine_line_view').read()[0]
#             action['domain'] = [('id', 'in', kind_line_ids.ids)]
#             return action
