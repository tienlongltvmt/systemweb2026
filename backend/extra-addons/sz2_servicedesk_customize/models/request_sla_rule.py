# Created by trananhdung on 13/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestSLARule(models.Model):
    _inherit = 'request.sla.rule'

    def _get_department_root_list(self, department_id):
        if not department_id:
            return self.env['hr.department']
        result = department_id
        while department_id.parent_id:
            result |= department_id.parent_id
            department_id = department_id.parent_id
        return result

    @api.model
    def get_rule(self, request_type, request_category, department, attribute_values, urgency):
        """

        @param request_type: request.type() - Chu de
        @param request_category: request.category() - loai cong viec
        @param department: hr.department() - phong ban/don vi
        @param attribute_values: bas.attribute.value() - gia tri thuoc tinh
        @param urgency: str value '0', '1', '2' - muc do khan cap
        @return: sla.rule.tag.line(), kind.line.tag.line(), limit time - float, warning time - float
        """
        if not department:
            department = self.env.user.employee_id.department_id
        if department.id:
            all_parent_department = self._get_department_root_list(department)
            sla_rule_with_maximum_attribute_values = self.env['sla.rule.tag.line']
            max_attribute_values_number = -1
            sla_rules = self.search([('request_type_id', '=', request_type.id)]).mapped('line_ids')
            for sla_rule in sla_rules:
                if sla_rule.department_id.id in all_parent_department.ids \
                        and request_category.id in sla_rule.categ_ids.ids \
                        and set(attribute_values.ids).issubset(sla_rules.attr_value_ids.ids) \
                        and max_attribute_values_number < len(attribute_values.ids):
                    sla_rule_with_maximum_attribute_values = sla_rule
                    max_attribute_values_number = len(attribute_values.ids)
            sla_tags = sla_rule_with_maximum_attribute_values.mapped('tag_line_ids').filtered(
                lambda x: x.default_urgency == '0' or x.default_urgency == urgency
            ).sorted(lambda x: x.default_urgency, reverse=True)
            if sla_tags:
                return sla_tags[0].tag_line_id, sla_tags[0], sla_tags[0].limit_time, sla_tags[0].warn_time

        return self.env['sla.rule.tag.line'], self.env['kind.line.tag.line'], 0, 0

    @api.model
    def get_rule_by_request(self, request):
        """

        @param request: request.request()
        @return:
        """
        return self.get_rule(
            request_type=request.type_id,
            request_category=request.category_id,
            # department=request.assign_department,   # TODO: Check with BA which department's config level need to use for mapping SLA
            department=request.tag_id.department_id or request.assign_department,  # In case request is task then don't have wkf, we need to get SLA by assign department
            attribute_values=request.attribute_value_ids,
            urgency=request.default_urgency
        )
