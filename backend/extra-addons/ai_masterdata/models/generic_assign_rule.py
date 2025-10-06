# Created by trananhdung on 26/11/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
import logging
from odoo.osv import expression


_logger = logging.getLogger(__name__)


class GenericAssignPolicyRule(models.Model):
    _inherit = 'generic.assign.policy.rule'

    type_id = fields.Many2one(comodel_name='request.type', related='policy_id.type_id', readonly=True, store=True)
    attribute_value_ids = fields.Many2many(comodel_name='bas.attribute.line', relation='assign_rule_attr_value_rel',
                                           column1='assign_rule_id', column2='attr_value_id',
                                           string=_('Attribute Values'), domain=[('attribute_id', '!=', False)])
    sla_normal = fields.Float(string=_('Normal SLA'))
    sla_emergency = fields.Float(string=_('Emergency SLA'))
    performance_standard = fields.Float(string=_('Định mức hiệu suất'))
    counter_unit_id = fields.Many2one(comodel_name='request.artifact.counter.unit', string=_('Đơn vị tính'))
    assignment_code_id = fields.Many2one(comodel_name='assignment.rule.code', string=_('Assignment Code'))
    admin = fields.Boolean(string="Admin", default=False)
    active = fields.Boolean(string=_("Active"), default=True)
    active_from = fields.Date(string="Active From", default=lambda self: fields.Date.context_today(self))
    active_to = fields.Date(string="Active To")
    sla_tag_id = fields.Many2one(comodel_name='sla.rule.tag.line', string=_('SLA line'))

    related_workflow_line_ids = fields.Many2many('request.kind.line.tag',
                                                 'request_workflow_line_assignment_rule_rel',
                                                 'assignment_rule_id',
                                                 'workflow_id',
                                                 compute='_compute_related_workflow_line_ids',
                                                 store=True)

    @api.constrains('attribute_value_ids')
    def _constraint_attribute_values(self):
        for r in self:
            attr_codes = []
            for attr in r.attribute_value_ids:
                # if attr.attribute_id.code in attr_codes:
                #     raise ValidationError(_("You cannot select more than one attribute value per attribute"))
                attr_codes.append(attr.attribute_id.code)

    @api.constrains('admin', 'department_id', 'type_id', 'categ_ids', 'attribute_value_ids')
    def _constraint_unique_assignment_rule(self):
        existed_ids = self.env.context.get('existed_rule_ids', [])
        for r in self:
            if self.env.context.get('action_from_copy', False):
                continue

            if r.admin:
                if r.department_id.id:
                    existed_admin_rule = self.search([('admin', '=', True),
                                                      ('department_id', '=', r.department_id.id),
                                                      ('id', '!=', r.id)])
                    if existed_admin_rule:
                        existed_ids.extend(existed_admin_rule.ids)
                        raise ValidationError(
                            _('Quy tắc giao việc Admin cho phòng ban [{}]-{} đã tồn tại'.format(r.department_id.code,
                                                                                                r.department_id.name)))
            else:
                check_domain = [
                    ('type_id', '=', r.type_id.id),
                    ('admin', '=', False),
                    ('department_id', '=', r.department_id.id),
                    ('categ_ids', '=', r.categ_ids.ids),
                    ('id', '!=', r.id),
                ]
                # if hasattr(r, 'assignment_code_id') and r.assignment_code_id:
                #     check_domain.append(('assignment_code_id', '=', r.assignment_code_id.id))
                
                check_assignment_rule = self.search(check_domain)

                new_attr_by_id = {}
                configured_attrs_new = set()
                for attr_val in r.attribute_value_ids:
                    attr_id = attr_val.attribute_id.id
                    configured_attrs_new.add(attr_id)
                    if attr_id not in new_attr_by_id:
                        new_attr_by_id[attr_id] = set()
                    new_attr_by_id[attr_id].add(attr_val.attribute_value_id.id)
                
                conflict_rules = self.env['generic.assign.policy.rule']
                conflict_info = []
                
                for check in check_assignment_rule:
                    check_attr_by_id = {}
                    configured_attrs_check = set()
                    for attr_val in check.attribute_value_ids:
                        attr_id = attr_val.attribute_id.id
                        configured_attrs_check.add(attr_id)
                        if attr_id not in check_attr_by_id:
                            check_attr_by_id[attr_id] = set()
                        check_attr_by_id[attr_id].add(attr_val.attribute_value_id.id)
                    
                    conflict = True

                    common_configured_attrs = configured_attrs_new & configured_attrs_check
                    for attr_id in common_configured_attrs:
                        if not (new_attr_by_id[attr_id] & check_attr_by_id[attr_id]):
                            conflict = False
                            break
                    
                    if conflict:
                        conflict_rules += check
                        conflict_info.append("Mã: {}".format(check.name))
                        if hasattr(check, 'policy_id') and check.policy_id.type_id:
                            conflict_info.append("Chủ đề: {}".format(check.policy_id.type_id.name))
                
                if conflict_rules:
                    existed_ids.extend(conflict_rules.ids)
                    error_message = "Quy tắc giao việc xung đột với:\n" + "\n".join(conflict_info)
                    raise ValidationError(error_message)

    @api.depends('admin', 'policy_id.type_id', 'department_id', 'categ_ids')
    def _compute_related_workflow_line_ids(self):
        for rec in self:
            type_id = rec.policy_id.type_id.id  # chủ đề
            categ_ids = rec.categ_ids.mapped('id')  # Loại công việc
            department_id = rec.department_id.id  # Đơn vị/Phòng ban
            is_admin_rule = rec.admin

            domain_related_workflow_lines = [('department_id', '=', department_id)]

            domain_related_workflow_lines = expression.OR([domain_related_workflow_lines, [
                ('department_id', '=', False),
                ('kind_line_id.department_id', '=', department_id)
            ]])

            if not is_admin_rule:
                domain_related_workflow_lines = expression.AND([domain_related_workflow_lines, [
                    ('kind_line_id.request_type_id', '=', type_id),
                    ('category_id', 'in', categ_ids)
                ]])

            related_workflow_lines = self.env['request.kind.line.tag'].search(domain_related_workflow_lines)
            rec.related_workflow_line_ids = [(6, False, related_workflow_lines.ids)]

    def _create_or_link_sla_rule(self):
        self.ensure_one()
        sla_domain = [
            ('assignment_rule_linked', '=', False),
            ('department_id', '=', self.department_id.id),
            ('sla_rule_id.request_type_id', '=', self.policy_id.type_id.id)
        ]
        # compare = lambda x, y: collections.Counter(x) == collections.Counter(y)

        # related_sla_lines = self.env['']

        # if rule.policy_id.type_id:
        #     domain.append(('type_id', 'in', rule.policy_id.type_id.ids))

        related_sla_lines = self.env['sla.rule.tag.line'].search(sla_domain)
        related_sla_lines = related_sla_lines.filtered(
            lambda x: set(x.attr_value_ids.ids) == set(self.attribute_value_ids.mapped('attribute_value_id').ids)
                      and set(x.categ_ids.ids) == set(self.categ_ids.ids)
        )

        if related_sla_lines:
            self.sla_tag_id = related_sla_lines[0]
            _logger.info("Linked existed SLA %s" % self.sla_tag_id)
            if self.categ_ids.ids[0] != self.sla_tag_id.categ_ids.ids[0]:
                raise ValidationError('Linking Error!')
        else:
            self.sla_tag_id = self.env['request.sla.rule'].create_or_update_from_import(
                request_type_obj=self.policy_id.type_id,
                request_categ_obj=self.categ_ids,
                department_obj=self.department_id,
                attributes=self.attribute_value_ids,
                n_sla=self.sla_normal or 8,
                e_sla=self.sla_emergency or 4,
                admin=self.admin,
                active=self.active
            )

            _logger.info("Create new linked SLA %s" % self.sla_tag_id)

    def _remove_linked_sla(self):
        self.ensure_one()
        if not self.sla_tag_id.id:
            return
        self.sla_tag_id.write({
            'assignment_rule_linked': False,
            'admin': False
        })
        self.with_context(remove_linked_sla_tag_line=True).write({'sla_tag_id': False})

    def update_sla_rule(self, data):
        """
        data = {
            'sla_normal': float,
            'sla_emergency': float,
            'department_id': int,
            'attribute_values': [] (list ids): int,
            'sla_admin': true | false,
            ...
        }
        """
        for rule in self:
            sla_rule_tag_line = rule.sla_tag_id
            attribute_values = rule.attribute_value_ids.mapped('attribute_value_id')
            if sla_rule_tag_line:
                # Because request type is readonly so we not need to check to update request in sla
                vals = {
                    'department_id': rule.department_id.id,
                    'attr_value_ids': [(6, 0, attribute_values.ids)],
                    'categ_ids': [(6, 0, rule.categ_ids.ids)],
                    'admin': rule.admin,
                    'active': rule.active,
                }

                sla_rule_tag_line.write(vals)

                default_level = sla_rule_tag_line.tag_line_ids.filtered(lambda l: l.default_urgency == '0')
                if data.get('sla_normal') or data.get('sla_emergency'):
                    default_level.unlink()

                normal_level = sla_rule_tag_line.tag_line_ids.filtered(lambda l: l.default_urgency == '1')
                if data.get('sla_normal') is not None:
                    if normal_level:
                        normal_level.write({
                            'limit_time': data.get('sla_normal')
                        })

                    else:
                        sla_rule_tag_line.write({'tag_line_ids': [(0, 0, {
                            'default_urgency': '1',
                            'time': 'hour',
                            'compute_time': 'calendar',
                            'limit_time': data.get('sla_normal'),
                            'warn_time': 0,
                        })]})

                urgent_level = sla_rule_tag_line.tag_line_ids.filtered(lambda l: l.default_urgency == '2')
                if data.get('sla_emergency') is not None:
                    if urgent_level:
                        urgent_level.write({
                            'limit_time': data.get('sla_emergency')
                        })

                    else:
                        sla_rule_tag_line.write({'tag_line_ids': [(0, 0, {
                            'default_urgency': '2',
                            'time': 'hour',
                            'compute_time': 'calendar',
                            'limit_time': data.get('sla_emergency'),
                            'warn_time': 0,
                        })]})
            else:
                sla_tag_line = self.env['request.sla.rule'].create_or_update_from_import(
                    rule.policy_id.type_id, rule.categ_ids, rule.department_id,
                    rule.attribute_value_ids, rule.sla_normal, rule.sla_emergency, rule.admin, rule.active)

                rule.sla_tag_id = sla_tag_line

        return True

    def write(self, vals):
        """
        Update assignment_rule_linked in sla tag
        @param vals:
        @return:
        """
        res = super(GenericAssignPolicyRule, self).write(vals)
        if 'sla_tag_id' in vals and self.sla_tag_id.id:
            self.with_context(action_from_assignment_rule=True).sla_tag_id.write(
                {'assignment_rule_linked': True, 'name': self.name})

        # Update sla rules.
        if not self.env.context.get('remove_linked_sla_tag_line', False) and not self.env.context.get(
                'update_sla_from_assignment_rule', False):
            self.with_context(action_from_assignment_rule=True, update_sla_from_assignment_rule=True).update_sla_rule(
                vals)
        return res

    @api.model
    def create(self, vals):
        """
        Update assignment_rule_linked in sla tag
        @param vals:
        @return:
        """
        rule = super(GenericAssignPolicyRule, self).create(vals)
        if rule.sla_tag_id.id:
            rule.sla_tag_id.write({'assignment_rule_linked': True, 'name': self.name})
        else:
            rule.with_context(action_from_assignment_rule=True).update_sla_rule(vals)
        return rule
    
    def unlink(self):
        """
        Deleted related SLA too
        @return:
        """
        self.with_context(action_from_assignment_rule=True).mapped('sla_tag_id').unlink()
        return super(GenericAssignPolicyRule, self).unlink()

    def _standard_format(self):
        self.ensure_one()
        if not self.categ_ids.ids or len(self.categ_ids.ids) > 1 or not self.assignment_code_id.id:
            self.unlink()
            return 1

        if self.sla_tag_id.id:
            self.sla_tag_id.write({'assignment_rule_linked': True,
                                   'name': self.name,
                                   'admin': self.admin,
                                   'active': self.active})

        return 0


class GenericAssignPolicy(models.Model):
    _inherit = 'generic.assign.policy'

    active_from = fields.Date(string="Active From", default=fields.Date.today())
    active_to = fields.Date(string="Active To")

    @api.constrains('rule_ids')
    def check_duplicated_line(self):
        for p in self:
            for line in p.rule_ids:
                duplicated_line = (line.policy_id.rule_ids - line).filtered(
                    lambda l: l.department_id.id == line.department_id.id
                              and set(l.attribute_value_ids.ids) == set(line.attribute_value_ids.ids)
                )
                if duplicated_line:
                    duplicated_categ = []
                    for cate in line.categ_ids:
                        if cate.id in duplicated_line.mapped('categ_ids').ids:
                            duplicated_categ.append(cate.code)

                    if duplicated_categ:
                        raise ValidationError(
                            _('It is not allowed to config more than one rule with same mapping logic. '
                              'Duplicated categories %s' % ', '.join(duplicated_categ)))

    def button_update_sla_line(self):
        rules = self.env['generic.assign.policy.rule'].search([])
        for rule in rules.with_context(action_from_assignment_rule=True):
            rule._create_or_link_sla_rule()

    def button_reset_linked_sla(self):
        rules = self.with_context(action_from_assignment_rule=True).env['generic.assign.policy.rule'].search([])
        for rule in rules:
            rule._remove_linked_sla()

    def button_standard_rules(self, test=False):
        rules = self.with_context(action_from_assignment_rule=True).env['generic.assign.policy.rule'].search([])
        deleted_rules = 0
        for rule in rules:
            deleted_rules += rule._standard_format()

        sla_tag_lines = self.with_context(action_from_assignment_rule=True).env['sla.rule.tag.line'].search([])
        deleted_sla_lines = 0
        for sla_tag_line in sla_tag_lines:
            deleted_sla_lines += sla_tag_line._standard_format()
        if test:
            raise ValidationError("System will be deleted %s records Assignment Rule & %s records SLA rules"
                                  % (deleted_rules, deleted_sla_lines))
        return True

    def button_test_standard_rules(self):
        self.with_context(action_from_assignment_rule=True).button_standard_rules(True)

    def button_clean_data(self):
        unused_sla_line = self.env['sla.rule.tag.line'].search([('assignment_rule_linked', '=', False)])
        unused_sla_line.with_context(action_from_assignment_rule=True).unlink()
