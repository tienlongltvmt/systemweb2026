import logging

from odoo import models, fields, api, _, exceptions
from odoo.exceptions import ValidationError

_logger = logging.getLogger(__name__)


class GenericAssignPolicy(models.Model):
    _name = 'generic.assign.policy'
    _inherit = [
        'mail.thread',
    ]
    _description = 'Assignment Policy'

    name = fields.Char(required=True, index=True, translate=True)
    model_id = fields.Many2one(
        'ir.model', required=True, index=True, ondelete='cascade',
        tracking=True)  # TODO: Deprecated - need to remove
    assign_model_id = fields.Many2one(
        'generic.assign.policy.model',
        readonly=True, index=True, ondelete='set null',
        store=True, tracking=True)  # TODO: Deprecated - need to remove
    active = fields.Boolean(
        index=True, default=True, tracking=True)
    rule_ids = fields.One2many(
        'generic.assign.policy.rule', 'policy_id',
        tracking=True, copy=True)
    rule_count = fields.Integer(
        compute='_compute_rule_count', readonly=True)
    rule_not_unique = fields.Boolean(
        'Rules priority is not unique',
        compute='_compute_rule_unique', readonly=True)
    assign_user_field_id = fields.Many2one(
        'ir.model.fields',
        store=True, readonly=True, ondelete='cascade')  # TODO: Deprecated - need to remove
    description = fields.Text(translate=True)
    # category_id = fields.Many2one(
    #     'request.category', 'Category', index=True,
    #     required=True, ondelete="restrict", tracking=True,
    #     help="Category of request")
    type_id = fields.Many2one(
        'request.type', 'Type', ondelete='restrict',
        index=True, tracking=True,
        help="Type of request", copy=False)

    @api.depends('rule_ids')
    def _compute_rule_count(self):
        for rec in self:
            rec.rule_count = len(rec.rule_ids)

    @api.depends('rule_ids')
    def _compute_rule_unique(self):
        for rec in self:
            sequences = rec.rule_ids.mapped('sequence')
            rec.rule_not_unique = len(sequences) != len(set(sequences))

    @api.depends('model_id', 'model_id.assignment_model_ids')
    def _compute_assign_model_id(self):
        for rec in self:
            rec.assign_model_id = rec.model_id.assignment_model_ids

    @api.model
    def default_get(self, field_names):
        if self.env.context.get('default_model'):
            model = self.env['ir.model'].sudo().search(
                [('model', '=', self.env.context['default_model'])])
            if len(model) == 1:
                return super(
                    GenericAssignPolicy,
                    self.with_context(default_model_id=model.id)
                ).default_get(field_names)
        return super(GenericAssignPolicy, self).default_get(field_names)

    @api.onchange('model_id')
    def _onchange_model_id(self):
        for record in self:
            record.rule_ids = False

    def get_assign_data(self, record, debug_log=None):
        self.ensure_one()
        condition_cache = {}
        for rule in self.rule_ids:
            # if not rule.condition_ids.check(record, cache=condition_cache):
            #     rule._debug_log(
            #         debug_log, record,
            #         "Skipping because rule conditions not pass")
            #     continue

            assign_data = rule.get_assign_data(record, debug_log=debug_log)
            if assign_data is not False:
                return assign_data
        return False

    def convert_assign_data(self, assign_data, debug_log=None):
        self.ensure_one()
        if not self.sudo().assign_user_field_id:
            raise exceptions.UserError(
                _("This policy cannot be used to set assignee,"
                  " because policy model is not configured,"
                  " but it could be used to compute assign data"
                  " based on model: %s") % self.assign_model_id.name
            )
        assignee = assign_data and assign_data['user_id']
        # assignee is assign_data['user_id'] if assign_data is not False
        # TODO: what if returned value is False, do we need to unassign object
        #       or do nothing (keep previous assignee)
        return {self.sudo().assign_user_field_id.name: assignee}

    def do_assign(self, record):
        self.ensure_one()
        assign_data = self.get_assign_data(record)
        value = self.convert_assign_data(assign_data)
        record.write(value)

    def action_assign_policy_rule_view(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_assignment.action_assign_policy_rule',
            context={'default_policy_id': self.id},
            domain=[('policy_id', '=', self.id)])

    def action_show_test_wizard(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_assignment.action_generic_assign_policy_test_wizard_view',
            context={'default_assign_policy_id': self.id})

    # @api.constrains('rule_ids')
    # def check_duplicated_line(self):
    #     for p in self:
    #         for line in p.rule_ids:
    #             duplicated_line = (line.policy_id.rule_ids - line).filtered(
    #                 lambda l: l.department_id == line.department_id and l.stage_id == line.stage_id and l.assign_user_id == line.assign_user_id)
    #             if duplicated_line:
    #                 for cate in line.categ_ids:
    #                     if cate.id in duplicated_line.mapped('categ_ids').ids:
    #                         raise ValidationError(_('In a department, it is not allowed to show 2 employees with 1 type of function'))

    # @api.constrains('rule_ids')
    # def check_duplicated_line(self):
    #     for r in self:
    #         if r.rule_ids:
    #             for line in r.rule_ids:
    #                 if line.stage_id:
    #                     duplicated_line = (r.rule_ids-line).filtered(lambda l: l.department_id == line.department_id and l.stage_id == line.stage_id)
    #                     if duplicated_line:
    #                         # trong 1 phong ban khong dc phep cau hinh 2 nhan vien thuc hien 1 loai cong viec
    #                         raise ValidationError(_('In a department, it is not allowed to show 2 employees with 1 type of function'))
    #                 else:
    #                     duplicated_line_not_stage = (r.rule_ids.filtered(lambda x: not x.stage_id)-line).filtered(lambda l: l.department_id == line.department_id and not l.stage_id)
    #                     if duplicated_line_not_stage:
    #                         # trong 1 phong ban khong dc phep cau hinh 2 nhan vien thuc hien 1 loai cong viec
    #                         raise ValidationError(_('In a department, it is not allowed to show 2 employees with 1 type of function'))

    @api.constrains('type_id')
    def check_duplicated_type(self):
        for r in self:
            if r.type_id:
                duplicated_type = self.search([('type_id', '=', r.type_id.id)])
                if len(duplicated_type) > 1:
                    raise exceptions.ValidationError(_('Already existed assignment rule for this task type!'))

    # @api.onchange('category_id')
    # def onchange_category_id(self):
    #     for p in self:
    #         if p.category_id:
    #             if p.type_id and p.type_id.id not in p.category_id.request_type_ids.ids:
    #                 p.type_id = False
    #             return {'domain': {'type_id': [('id', 'in', p.category_id.request_type_ids.ids)]}}
    #         else:
    #             return {'domain': {'type_id': [('id', 'in', [])]}}