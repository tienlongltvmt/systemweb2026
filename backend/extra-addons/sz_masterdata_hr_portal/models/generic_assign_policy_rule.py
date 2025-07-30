from odoo import models, fields, _
from odoo.exceptions import ValidationError


class GenericAssignPolicyRule(models.Model):
    _inherit = "generic.assign.policy.rule"

    def _get_published_model_action(self):
        published_model_action = super(GenericAssignPolicyRule, self)._get_published_model_action()
        published_model_action.extend([
            'get_assignment_rule_code'
        ])
        return published_model_action

    def get_assignment_rule_code(self, department, request_type, attributes):
        assignment_rule = False
        if not request_type:
            raise ValidationError(_("Thiếu key: request_type (chủ đề)!"))
        else:
            if 'code' not in request_type:
                raise ValidationError(_("Thiếu key: code (mã chủ đề)!"))

        request_type = self.env['request.type'].search([('code', '=', request_type['code'].strip())], limit=1)
        if not request_type:
            raise ValidationError(_("Không tìm thấy chủ đề có mã: " + str(request_type['code'].strip())))
        if not department:
            raise ValidationError(_("Thiếu key: department (Bộ phận)!"))
        else:
            if 'code' not in department:
                raise ValidationError(_("Thiếu key: code (mã phòng ban)!"))

        department = self.env['hr.department'].search([('code', '=', department['code'].strip())], limit=1)
        if not department:
            raise ValidationError(_("Không tìm thấy phòng ban có mã: " + str(department['code'].strip())))

        attr_lines = []
        if not attributes:
            raise ValidationError(_("Thiếu key: attributes (Thuộc tính)!"))
        for attr in attributes:
            if 'code' not in attr:
                raise ValidationError(_("Thiếu key: code (Mã thuộc tính)!"))
            if 'attribute_values' not in attr:
                raise ValidationError(_("Thiếu key: attribute_values (Giá trị thuộc tính)!"))
            attribute = self.env['bas.attribute'].search([('code', '=', attr['code'].strip())], limit=1)
            if not attribute:
                raise ValidationError(_("Không tìm thấy thuộc tính với mã " + str(attr['code'].strip())))
            for attr_value in attr['attribute_values']:
                attr_line = self.env['bas.attribute.line'].search([('attribute_id.code', '=', attr['code'].strip()),
                                                                   ('attribute_value_id.code', '=', attr_value['code'].strip())], limit=1)
                if not attr_line:
                    raise ValidationError(_("Giá trị thuộc tính: " + str(attr_value['code'].strip() + ' không nằm trong thuộc tính: ' + str(attr['code'].strip()))))
                else:
                    attr_lines.append(attr_line.id)
        policy_rules = self.env['generic.assign.policy.rule'].search(
            [('type_id', '=', request_type.id), ('department_id', '=', department.id)], order='write_date DESC')
        for p_r in policy_rules:
            ids = p_r.attribute_value_ids.ids
            if ids.sort() == attr_lines.sort():
                assignment_rule = p_r
                break
        if not assignment_rule:
            raise ValidationError(_("Không tìm thấy thông tin khớp với data lọc!"))

        return {
            'assignment_rule_code': assignment_rule.assignment_code_id.code,
            'name': assignment_rule.assignment_code_id.employee_id.name,
            'code': assignment_rule.assignment_code_id.employee_id.barcode,
            'email': assignment_rule.assignment_code_id.employee_id.work_email
        }