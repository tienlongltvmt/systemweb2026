# Created by trananhdung on 27/01/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api


class RequestSlaRule(models.Model):
    _inherit = 'request.sla.rule'

    @api.model
    def get_rule(self, request_type, request_category, department, attribute_values, urgency):
        """
        Override super in sz2_servicedesk_customize to get sla admin for department if don't have any sla rule is matched
        @param request_type: request.type() - Chu de
        @param request_category: request.category() - loai cong viec
        @param department: hr.department() - phong ban/don vi
        @param attribute_values: bas.attribute.value() - gia tri thuoc tinh
        @param urgency: str value '0', '1', '2' - muc do khan cap
        @return: sla.rule.tag.line(), kind.line.tag.line(), limit time - float, warning time - float
        """

        sla_line, sla_tag, time_limit, time_warn = super(RequestSlaRule, self).get_rule(request_type, request_category, department, attribute_values, urgency)
        if not sla_line.id or not sla_tag.id:
            admin_sla_lines = self.env['sla.rule.tag.line'].search([
                ('department_id', '=', department.id), ('admin', '=', True)
            ])
            admin_sla_tags = admin_sla_lines.mapped('tag_line_ids').filtered(
                lambda x: x.default_urgency == '0' or x.default_urgency == urgency
            ).sorted(lambda x: x.default_urgency, reverse=True)
            if admin_sla_tags:
                sla_line = admin_sla_tags[0].tag_line_id
                sla_tag = admin_sla_tags[0]
                time_limit = admin_sla_tags[0].limit_time or 0
                time_warn = admin_sla_tags[0].warn_time
        return sla_line, sla_tag, time_limit, time_warn
