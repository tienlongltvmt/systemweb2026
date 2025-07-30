# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.osv import expression
from odoo.exceptions import MissingError


class RequestKindLine(models.Model):
    _inherit = 'request.kind.line'

    active_from = fields.Date(string=_("Active From"), default=fields.Date.today())
    active_to = fields.Date(string=_("Active To"))
    is_private = fields.Boolean(string='Workflow Private', default=False)
    name = fields.Char(string='Name', required=False, translate=False)
    category_id = fields.Many2one('request.category', compute='_compute_category_id', store=True)
    step_with_related_workflow_ids = fields.Many2many(comodel_name='request.kind.line.tag',
                                                      relation='request_workflow_workflow_step_rel',
                                                      column1='workflow_id', column2='workflow_step_id',
                                                      compute='_compute_step_with_related_workflows', store=True)
    stt = fields.Integer(string='STT')
    active = fields.Boolean(string=_('Hiệu lực'))
    department_id = fields.Many2one(string=_('Đơn vị'))

    @api.model
    def create(self, vals):
        kind_line = self.search([('active', 'in', [True, False]), ('stt', '!=', None),
                                 ('request_type_id', '=', vals['request_type_id'])], order='stt desc', limit=1)
        request_type = self.env['request.type'].search([('id', '=', vals['request_type_id'])])
        if kind_line:
            vals['name'] = str(request_type.code) + ' - ' + str(kind_line.stt + 1)
            vals['stt'] = kind_line.stt + 1
        else:
            vals['name'] = str(request_type.code)
            vals['stt'] = 0
        obj = super(RequestKindLine, self).create(vals)
        return obj

    #   Comment lai tam thoi vi ham nay khong dap ung dung het voi data cu
    # def convert_name_kind_line(self):
    #     query = f'''
    #             SELECT a.id,  b.code, a.name,
    #             ROW_NUMBER() OVER(
    #                 PARTITION BY b.id
    #                 ORDER BY a.create_date
    #             ) AS "sequence"
    #             FROM request_kind_line a
    #             LEFT JOIN request_type b ON a.request_type_id = b.id
    #             ORDER BY b.code, a.create_date
    #     '''
    #     self._cr.execute(query)
    #     datas = self._cr.dictfetchall()
    #     for i in datas:
    #         kind_line = self.env['request.kind.line'].search(['|', ('active', '=', True), ('active', '=', False), ('id', '=', i['id'])])
    #         kind_line.write({
    #             'name': str(i['code']) + ' - ' + str(i['sequence']),
    #             'stt': i['sequence'] or 0
    #         })

    @api.depends('categ_line_ids.categ_ids')
    def _compute_category_id(self):
        for rec in self:
            categories = rec.categ_line_ids.mapped('categ_ids')
            category = categories and categories[0] or False
            rec.category_id = category

    @api.depends('department_id', 'request_type_id', 'category_id')
    def _compute_step_with_related_workflows(self):
        for r in self:
            department_id = r.department_id.id
            request_type_id = r.request_type_id.id
            category_id = r.category_id.id

            step_with_related_workflows = self.env['request.kind.line.tag'].search([
                '|',
                ('department_id', '=', department_id),
                '&',
                ('department_id', '=', False),
                ('kind_line_id.department_id', '=', department_id),
                ('kind_line_id.request_type_id', '=', request_type_id),
                ('category_id', '=', category_id)])
            r.step_with_related_workflow_ids = [(6, 0, step_with_related_workflows.ids)]

    @api.model
    def button_compute_name(self):
        request_kind_lines = self.env['request.kind.line'].search([])
        request_kind_lines._compute_name()

    def action_request_workflow_line_assignment_rule(self):
        self.env['request.kind.line.tag'].search([])._compute_related_assignment_rule_ids()


class RequestKindLineTag(models.Model):
    _inherit = 'request.kind.line.tag'
    _order = 'step'
    _rec_name = 'display_name'

    display_name = fields.Char(compute='_compute_workflow_step_name')
    related_workflow_ids = fields.Many2many(comodel_name='request.kind.line',
                                            relation='request_workflow_workflow_step_rel',
                                            column1='workflow_step_id', column2='workflow_id',
                                            compute='_compute_related_workflows', store=True)
    has_related_workflow = fields.Boolean(compute='_compute_related_workflows', store=True)

    related_assignment_rule_ids = fields.Many2many('generic.assign.policy.rule',
                                                   'request_workflow_line_assignment_rule_rel',
                                                   'workflow_id',
                                                   'assignment_rule_id',
                                                   compute='_compute_related_assignment_rule_ids',
                                                   store=True)
    has_related_assignment_rule = fields.Boolean(compute='_compute_has_related_assignment_rule', store=True)
    attribute_ids = fields.Many2many(comodel_name='bas.attribute', string=_('Thuộc tính'),
                                     compute='_compute_attributes')
    department_id = fields.Many2one(string=_('Đơn vị/Bộ phận xử lý'))

    @api.depends('attr_value_ids')
    def _compute_attributes(self):
        attribute_line_model = self.env['bas.attribute.line']
        for r in self:
            r.attribute_ids = attribute_line_model.search([('attribute_value_id', 'in', self.attr_value_ids.ids)]).mapped('attribute_id')

    def _compute_workflow_step_name(self):
        for r in self:
            r.display_name = f'[{r.kind_line_id.name}] {r.category_id.name}'

    @api.depends('department_id', 'kind_line_id.department_id', 'kind_line_id.request_type_id', 'category_id')
    def _compute_related_workflows(self):
        for r in self:
            department_id = r.department_id.id or r.kind_line_id.department_id.id
            category_id = r.category_id.id
            request_type_id = r.kind_line_id.request_type_id.id
            workflows = self.env['request.kind.line'].search([('department_id', '=', department_id),
                                                              ('request_type_id', '=', request_type_id),
                                                              ('category_id', '=', category_id)])
            r.related_workflow_ids = [(6, 0, workflows.ids)]
            r.has_related_workflow = bool(workflows.ids)

    @api.depends('category_id', 'department_id', 'kind_line_id.request_type_id',
                 'kind_line_id.department_id')
    def _compute_related_assignment_rule_ids(self):
        for rec in self:
            type_id = rec.kind_line_id.request_type_id.id  # chủ đề
            categ_id = rec.category_id.ids  # Loại công việc
            department_id = rec.department_id.id or rec.kind_line_id.department_id.id  # Đơn vị/Phòng ban
            related_assignment_rules = self.env['generic.assign.policy.rule'].search([
                '|',
                '&',
                '&',
                ('policy_id.type_id', '=', type_id),
                ('department_id', '=', department_id),
                ('categ_ids', 'in', categ_id),
                '&',
                ('admin', '=', True),
                ('department_id', '=', department_id)
            ])
            rec.related_assignment_rule_ids = [(6, False, related_assignment_rules.ids)]

    @api.depends('related_assignment_rule_ids')
    def _compute_has_related_assignment_rule(self):
        for rec in self:
            rec.has_related_assignment_rule = bool(rec.related_assignment_rule_ids.ids)
