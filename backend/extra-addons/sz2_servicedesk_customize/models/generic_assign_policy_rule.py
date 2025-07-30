# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
import collections


class GenericAssignPolicy(models.Model):
    _inherit = 'generic.assign.policy'

    def get_assignment_rule(self, type_id, category_id, attribute_value_ids, department_id=None):
        """
        Get assignment rule within/without department
        If department_id is not given, function will don't care about department on rules
        @param type_id: int - id chu de
        @param category_id: int - id loai cong viec
        @param attribute_value_ids: list of int - list id gia tri thuoc tinh
        @param department_id: int - id phong ban
        @return: generic.assign.policy.rule()
        """
        if not isinstance(type_id, int):
            type_id = type_id.id
        if not isinstance(category_id, int):
            category_id = category_id.id
        if not isinstance(attribute_value_ids, list):
            attribute_value_ids = attribute_value_ids.ids
        if department_id is not None and not isinstance(department_id, int):
            department_id = department_id.id

        attribute_ids = self.env['request.type'].browse(type_id).attribute_ids.mapped('id')
        assignment_rule_with_maximum_attribute_values = self.env['generic.assign.policy.rule']
        max_attribute_values_number = -1
        assignment_rules = self.env['generic.assign.policy'].search(
            [('type_id', '=', type_id)], limit=1).mapped('rule_ids')
        for assignment_rule in assignment_rules:
            if department_id is not None and department_id != assignment_rule.department_id.id:
                # If department is given then we need to check department is matched or not
                continue

            if category_id not in assignment_rule.categ_ids.ids:
                continue

            rule_attr_value_ids = assignment_rule.attribute_value_ids.mapped('attribute_value_id').ids
            assignment_rule_attr_ids = assignment_rule.attribute_value_ids.mapped('attribute_id').ids
            if len(attribute_ids) != len(assignment_rule_attr_ids) or set(attribute_ids) != set(assignment_rule_attr_ids):
                different_attr_ids = list(set(attribute_ids) - set(assignment_rule_attr_ids))
                value_ids = self.env['bas.attribute'].browse(different_attr_ids).mapped('line_ids').mapped('attribute_value_id').ids
                rule_attr_value_ids.extend(value_ids)

            if any(attr_value_id not in rule_attr_value_ids for attr_value_id in attribute_value_ids):
                continue

            if max_attribute_values_number < len(assignment_rule.attribute_value_ids.mapped('attribute_value_id').ids):
                assignment_rule_with_maximum_attribute_values = assignment_rule
                max_attribute_values_number = len(assignment_rule.attribute_value_ids.mapped('attribute_value_id').ids)

        return assignment_rule_with_maximum_attribute_values


class GenericAssignPolicyRule(models.Model):
    _inherit = 'generic.assign.policy.rule'

    unit_code_ids = fields.Many2many('bas.unit.code', 'policy_rule_bas_unit_code_rel', 'rule_id', 'unit_code_id', string='Mã đơn vị cơ sở')

    @api.onchange('department_id')
    def department_id_change(self):
        res = super(GenericAssignPolicyRule, self).department_id_change()
        for r in self:
            r.assign_user_id = False
            if r.department_id:
                user_ids = r.department_id.member_ids.mapped('user_id').ids or list()
                group_user_ids = self.env['bas.group.department'].search([('department_id', '=', r.department_id.id)]).mapped('user_id').ids or list()
                return {'domain': {'assign_user_id': [('id', 'in', user_ids + group_user_ids)]}}
            else:
                return {'domain': {'assign_user_id': [('id', 'in', [])]}}
        return res

    @api.constrains('unit_code_ids', 'categ_ids', 'department_id', 'assign_user_id', 'stage_id')
    def check_duplicated_rule_line(self):
        for r in self:
            if r.unit_code_ids:
                if r.stage_id:
                    if r.categ_ids and r.department_id and r.assign_user_id:
                        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
                        line_ids = self.search([('assign_user_id', '=', r.assign_user_id.id),
                                                ('policy_id', '=', r.policy_id.id),
                                                ('department_id', '=', r.department_id.id),
                                                ('stage_id', '=', r.stage_id.id)]).filtered(
                            lambda l: compare(l.categ_ids.ids, r.categ_ids.ids) and compare(l.unit_code_ids.ids, r.unit_code_ids.ids))
                        if len(line_ids) > 1:
                            raise ValidationError(_("Không được phép tồn tại 2 dòng có dữ liệu Loại công việc, Mã đơn "
                                                    "vị cơ sở, Giai đoạn, Phòng ban, Người thực hiện giống nhau"))
                else:
                    if r.categ_ids and r.department_id and r.assign_user_id:
                        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
                        line_ids = self.search([('assign_user_id', '=', r.assign_user_id.id),
                                                ('policy_id', '=', r.policy_id.id),
                                                ('department_id', '=', r.department_id.id),
                                                ('stage_id', '=', False)]).filtered(
                            lambda l: compare(l.categ_ids.ids, r.categ_ids.ids) and compare(
                                l.unit_code_ids.ids, r.unit_code_ids.ids))
                        if len(line_ids) > 1:
                            raise ValidationError(
                                _("Không được phép tồn tại 2 dòng có dữ liệu Loại công việc, Mã đơn vị "
                                  "cơ sở, Giai đoạn, Phòng ban, Người thực hiện giống nhau"))
            else:
                if r.stage_id:
                    if r.categ_ids and r.department_id and r.assign_user_id:
                        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
                        line_ids = self.search([('assign_user_id', '=', r.assign_user_id.id),
                                                ('policy_id', '=', r.policy_id.id),
                                                ('department_id', '=', r.department_id.id),
                                                ('stage_id', '=', r.stage_id.id)]).filtered(
                            lambda l: compare(l.categ_ids.ids, r.categ_ids.ids) and not l.unit_code_ids)
                        if len(line_ids) > 1:
                            raise ValidationError(_("Không được phép tồn tại 2 dòng có dữ liệu Loại công việc, Mã đơn "
                                                    "vị cơ sở, Giai đoạn, Phòng ban, Người thực hiện giống nhau"))
                else:
                    if r.categ_ids and r.department_id and r.assign_user_id:
                        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
                        line_ids = self.search([('assign_user_id', '=', r.assign_user_id.id),
                                                ('policy_id', '=', r.policy_id.id),
                                                ('department_id', '=', r.department_id.id),
                                                ('stage_id', '=', False)]).filtered(
                            lambda l: compare(l.categ_ids.ids, r.categ_ids.ids) and not l.unit_code_ids)
                        if len(line_ids) > 1:
                            raise ValidationError(
                                _("Không được phép tồn tại 2 dòng có dữ liệu Loại công việc, Mã đơn vị "
                                  "cơ sở, Giai đoạn, Phòng ban, Người thực hiện giống nhau"))