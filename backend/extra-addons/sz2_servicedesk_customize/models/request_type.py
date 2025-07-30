# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class BasSubCategoryLine(models.Model):
    _name = 'bas.sub.stage.line'
    _description = 'Bảng cấu hình Stage, Route cho sub request theo request type'

    request_type_id = fields.Many2one('request.type', string='Type', required=True, ondelete='cascade')
    sub_stage_ids = fields.Many2many('request.stage', 'bas_categ_line_sub_stage_ref', 'categ_line_id', 'stage_id', required=True, string="Stages")
    sub_route_ids = fields.Many2many('request.stage.route', 'bas_categ_line_sub_route_ref', 'categ_line_id', 'route_id', required=True, string="Route")


class BasRequestType(models.Model):
    _name = 'bas.request.type'
    _description = 'Bảng cấu hình type cms, task, service desk'

    name = fields.Char(string='Name', required=True)
    code = fields.Char(string='Code', required=True)


class BasCategoryLine(models.Model):
    _name = 'bas.categ.line'
    _description = 'Bảng cấu hình Loại công việc theo chủ đề'

    @api.depends('categ_ids')
    def _compute_domain_categ(self):
        for record in self:
            record.categ_domain_ids = record.request_type_id.categ_line_ids.mapped('categ_ids')

    name = fields.Char(string='Category Name', required=True, default="1")
    categ_domain_ids = fields.Many2many('request.category', string="Domain Category", compute=_compute_domain_categ)
    categ_ids = fields.Many2many('request.category', 'bas_categ_line_categ_ref', 'categ_line_id', 'categ_id', string="Category")
    request_type_id = fields.Many2one('request.type', string='Type', ondelete='cascade', required=True)
    route_ids = fields.Many2many('request.stage.route', 'categ_line_route_ref', 'categ_line_id', 'route_id', required=True, string="Route")
    stage_ids = fields.Many2many('request.stage', 'categ_line_stage_ref', 'categ_line_id', 'stage_id', required=True, string="Stages")
    type_ids = fields.Many2many('bas.request.type', 'categ_line_type_ref', 'categ_line_id', 'type_id', string="Công việc")
    kind_line_ids = fields.Many2many(comodel_name='request.kind.line', relation='kind_line_categ_line_rel',
                                     column1='categ_line_id', column2='kind_line_id', string=_('Workflows'))

    @api.onchange('stage_ids')
    def _onchange_stage_ids(self):
        for line in self:
            if line.stage_ids:
                return {'domain': {'route_ids': [('stage_from_id', 'in', line.stage_ids.ids)]}}
            else:
                return {'domain': {'route_ids': [('id', 'in', [])]}}

    @api.onchange('request_type_id')
    def _onchange_request_type_id(self):
        for line in self:
            if line.request_type_id.bas_config_stage_id.line_ids:
                line.stage_ids = [(6, False, line.request_type_id.bas_config_stage_id.line_ids.mapped('stage_id').ids)]
                line.route_ids = [(6, False, line.request_type_id.bas_config_stage_id.line_ids.mapped('route_id').ids)]
            else:
                line.stage_ids = [(6, False, self.env['request.stage'].search([('default_create', '=', True)]).ids)]
                line.route_ids = [(6, False, self.env['request.stage.route'].search([('default_create', '=', True)]).ids)]

    @api.onchange('name')
    def _onchange_name(self):
        for line in self:
            if len(line.request_type_id.categ_line_ids) > 1 and line.name != str(len(line.request_type_id.categ_line_ids)) and line.name != '1':
                continue
            else:
                line.name = line.name if len(line.request_type_id.categ_line_ids) == 1 else len(line.request_type_id.categ_line_ids)


class RequestType(models.Model):
    _inherit = 'request.type'

    bas_config_stage_id = fields.Many2one('bas.config.type.stage', string="Sample config")
    attribute_ids = fields.Many2many('bas.attribute', 'request_type_attribute_rel', 'type_id', 'attribute_id')
    kind_line_ids = fields.One2many('request.kind.line', 'request_type_id', string='Kind line')
    # time_active = fields.Date(string="Time active")
    from_active = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    to_active = fields.Date(string="To active", default="9998-12-31")
    categ_line_ids = fields.One2many('bas.categ.line', 'request_type_id', string='Categories')
    sub_stage_line_ids = fields.One2many('bas.sub.stage.line', 'request_type_id', string='Sub stage')
    parent_id = fields.Many2one(
        'request.type', 'Parent', index=True, ondelete='cascade')
    child_ids = fields.One2many('request.type', 'parent_id', string='Child request type')
    parent_path = fields.Char(index=True)
    parent_domain_ids = fields.Many2many('request.type', compute='get_parent_domain')
    undefined = fields.Boolean('Other Request Type', compute='_compute_undefined', store=True)

    @api.model
    def create(self, vals):
        # chan ko tao stages va route theo luong cua base
        if self.env.context.get('create_default_stages'):
            ctx = {}
            ctx.update(self._context)
            ctx['create_default_stages'] = False
            res = super(RequestType, self.with_context(ctx)).create(vals)
            line_ids = [(6, False, list())]
            vals_substage = {
                'sub_stage_ids': [(6, False, self.env['request.stage'].search([('default_create', '=', True)]).ids)],
                'sub_route_ids': [(6, False, self.env['request.stage.route'].search([('default_create', '=', True)]).ids)],
            }
            line_ids.append((0, 0, vals_substage))

            res.sub_stage_line_ids = line_ids
            if not res.categ_line_ids:
                line1_ids = [(6, False, list())]
                vals = {
                    'stage_ids': [(6, False, self.env['request.stage'].search([('default_create', '=', True)]).ids)],
                    'route_ids': [(6, False, self.env['request.stage.route'].search([('default_create', '=', True)]).ids)],
                }
                line1_ids.append((0, 0, vals))

                res.categ_line_ids = line1_ids
            return res
        return super(RequestType, self).create(vals)

    @api.depends('name', 'code')
    def name_get(self):
        res = []
        for record in self:
            value = '[' + (record.code or '') + ']' + ' ' + (record.name or '')
            res.append((record.id, value))
        return res

    @api.constrains('from_active', 'to_active')
    def _from_active_lower_to_active(self):
        if self.from_active > self.to_active:
            raise ValidationError(_("The from active must be lower than to active."))
        if self.to_active < fields.Date.today():
            raise ValidationError(_("The to active must be greater than to day."))

    @api.depends('stage_ids', 'stage_ids.sequence',
                 'stage_ids.request_type_id', 'categ_line_ids', 'categ_line_ids.categ_ids', 'categ_line_ids.stage_ids', 'categ_line_ids.route_ids')
    def _compute_start_stage_id(self):
        #overwrite base tính lại theo cách mới
        for rtype in self:
            if rtype.categ_line_ids.stage_ids:
                rtype.start_stage_id = rtype.categ_line_ids.stage_ids.filtered(lambda x: x.started)[0] if rtype.categ_line_ids.stage_ids.filtered(lambda x: x.started) else False
            else:
                rtype.start_stage_id = False

    @api.constrains('categ_line_ids', 'categ_line_ids.categ_ids', 'categ_line_ids.stage_ids', 'sub_stage_line_ids', 'sub_stage_line_ids.sub_stage_ids')
    def _check_unique_categ_ids(self):
        for type in self:
            # for cate_line in type.categ_line_ids:
            #     if not (cate_line.mapped('stage_ids').filtered(lambda x: x.waiting_done)):
            #         raise ValidationError(_('Missing stage Waiting confirm done'))
            # for subcate_line in type.sub_stage_line_ids:
            #     if not (subcate_line.mapped('sub_stage_ids').filtered(lambda x: x.waiting_done)):
            #         raise ValidationError(_('Missing stage Waiting confirm done'))
            if type.categ_line_ids and len(type.categ_line_ids.filtered(lambda x: not x.categ_ids)) > 1:
                raise ValidationError(_("Configuration already exists"))
            if type.categ_line_ids and type.categ_line_ids.filtered(lambda x: not x.categ_ids) and len(type.categ_line_ids) > 1:
                raise ValidationError(_("Configuration already exists"))

    @api.onchange('bas_config_stage_id')
    def _onchange_bas_config_stage_id(self):
        for line in self:
            line_ids = [(6, False, list())]
            if line.bas_config_stage_id.line_ids:
                vals = {
                    'stage_ids': [(6, False, line.bas_config_stage_id.line_ids.mapped('stage_id').ids)],
                    'route_ids': [(6, False, line.bas_config_stage_id.line_ids.mapped('route_id').ids)],
                }
                line_ids.append((0, 0, vals))
            line.categ_line_ids = line_ids

    @api.depends('kind_line_ids', 'kind_line_ids.department_id', 'kind_line_ids.active')
    def _compute_undefined(self):
        for rec in self:
            if rec.kind_line_ids.filtered(lambda x: x.department_id.id is False and x.active):
                rec.undefined = False
            else:
                rec.undefined = True

    def get_parent_domain(self):
        current_id = self.id
        if current_id:
            list_ids = self.search([('id', '!=', current_id)])
            self.parent_domain_ids = [(6, False, list_ids.ids)]
        else:
            list_ids = self.search([])
            self.parent_domain_ids = [(6, False, list_ids.ids)]
