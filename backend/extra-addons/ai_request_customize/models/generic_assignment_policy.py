# Created by trananhdung on 30/06/2022
# -*- coding: utf-8 -*-
from odoo import models


class GenericAssignPolicy(models.Model):
    _inherit = 'generic.assign.policy'

    def get_assignment_rule(self, type_id, category_id, attribute_value_ids, department_id=None):
        assignment_rule = super(GenericAssignPolicy, self).get_assignment_rule(
            type_id, category_id, attribute_value_ids, department_id
        )
        if not assignment_rule.ids:
            if department_id is not None and not isinstance(department_id, int):
                department_id = department_id.id

            assignment_rule = self.env['generic.assign.policy.rule'].search([
                ('department_id', '=', department_id),
                ('admin', '=', True)
            ])
        return assignment_rule

