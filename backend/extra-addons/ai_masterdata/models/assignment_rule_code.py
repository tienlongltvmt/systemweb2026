# Created by trananhdung on 01/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, _, api
from odoo.exceptions import ValidationError


class AssignmentRuleCode(models.Model):
    _inherit = ["mail.thread"]
    _name = "assignment.rule.code"
    _description = "Assignment Rule Code"
    _rec_name = 'code'

    code = fields.Char(string=_("Assignment Rule Code"), tracking=True)
    department_id = fields.Many2one(string=_("Department"), comodel_name='hr.department')
    department_code = fields.Char(string=_("Department Code"), related='department_id.code')
    employee_id = fields.Many2one('hr.employee', string=_("Employee"), tracking=True)
    employee_code = fields.Char(string=_("Employee Code"), related='employee_id.barcode')
    employee_mail = fields.Char(string=_("Employee Email"), related='employee_id.work_email')
    note = fields.Char(string=_("Note"))
    active = fields.Boolean(string=_("Active"), default=True)
    active_from = fields.Date(string=_("Active From"), default=fields.Date.today())
    active_to = fields.Date(string=_("Active To"))
    public = fields.Boolean(string=_("Public"), default=False, help="Đánh dấu assignment code là dùng chung cho phòng ban.")
    department_name = fields.Char(string=_("Department Name"), related='department_id.name', store=True)
    employee_name = fields.Char(string=_("Employee Name"), related='employee_id.name', store=True)
    prefix_code = fields.Char(compute='_compute_prefix_code', store=True)
    stt = fields.Integer(string='STT')
    employee_position_id = fields.Many2one('hr.employee.position', string=_("Employee Position"), tracking=True)

    _sql_constraints = [
        ('code_uniq', 'unique (code)',
            'The code of the country must be unique !')
    ]

    @api.depends('code')
    def _compute_prefix_code(self):
        for rec in self:
            if rec.code:
                rec.prefix_code = rec.code.split('_')[0]

    # Function just to run in debug mode backend
    def deactivate_old(self):
        old_recs = self.env['assignment.rule.code'].search([('code', 'ilike', '_old'), ('active', '=', True)])
        if old_recs:
            old_recs.write({'active': False})

    @api.constrains('code', 'active', 'department_id', 'employee_id')
    def check_code(self):
        rule_obj = self.env['assignment.rule.code'].with_context(active_test=False)
        err_msg = ''
        for rule_code in self:
            if not rule_code.code:
                err_msg += f"Chưa nhập mã quy tắc giao việc!!"
            else:
                check_code = rule_obj.search([('code', '=', rule_code.code),
                                              ('id', '!=', rule_code.id)], limit=1)
                if check_code:
                    err_msg += f"Trùng mã {rule_code.code}!"

            if not rule_code.department_id or not rule_code.employee_id:
                continue

            check_department_and_employee = rule_obj.search([('department_id', '=', rule_code.department_id.id),
                                                             ('employee_id', '=', rule_code.employee_id.id),
                                                             ('prefix_code', '=', rule_code.prefix_code),
                                                             ('id', '!=', rule_code.id)], limit=1)
            if check_department_and_employee:
                err_msg += f"Mã quy tắc giao việc {rule_code.code} đã tồn tại!"
        if err_msg:
            raise ValidationError(err_msg)

    def get_assignment_code(self, request_type, request_category, department, attribute_values):
        """

        @param request_type:
        @param request_category:
        @param department:
        @param attribute_values:
        @return:
        """
        assignment_rule = self.env['generic.assign.policy'].get_assignment_rule(
            request_type, request_category, attribute_values, department
        )

        return assignment_rule.assignment_code_id
