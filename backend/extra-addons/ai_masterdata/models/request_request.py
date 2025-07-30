# -*- coding: utf-8 -*-
import collections

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, UserError
from datetime import datetime


class RequestRequest(models.Model):
    _inherit = 'request.request'

    _response_fields = ['id', 'name', 'name_request', 'public', 'service_id', 'type_id',
                        'category_id', 'attribute_ids', 'attribute_value_ids']

    def _get_employee_status(self):
        return self.env['hr.employee']._fields['employee_status'].selection

    quality_of_work_by_executor = fields.Selection([('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
                                       default='0', string='Chất lượng công việc')
    comment_by_executor = fields.Text('Ghi chú')
    personal_attitude_by_executor = fields.Selection([('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
                                         tracking=True, default='0',
                                         string='Thái độ nhân sự')
    comment_attitude_by_executor = fields.Text('Comment Attitude')
    done_approve_attachment_ids = fields.Many2many('ir.attachment', compute='_compute_done_approve_attachment_ids')
    progress_rate_by_executor = fields.Selection(
        [('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
        tracking=True, default='0', string='Progress Rate')
    executor_rate_id = fields.Many2one('res.users', 'Employee rate')
    time_rate_by_executor = fields.Datetime(string="Time rate")
    partner_name = fields.Char(string=_('Partner Name'))
    contract_department_sign = fields.Char(string=_('Signed Department'))

    public = fields.Boolean(string=_("Public"), default=False, help="Đánh dấu task dùng chung cho phòng ban.")
    same_department = fields.Boolean('Same Department', compute='_compute_same_department')
    employee_status = fields.Selection(_get_employee_status, string='Employee Status', default='1',
                                       compute='_compute_employee_status', store=True)
    process = fields.Char(string='Process', compute='_compute_process')
    # assignment_rule_id = fields.Many2one(comodel_name='generic.assign.policy.rule')

    def _compute_process(self):
        """

        @return:
        """
        for r in self:
            if r.deadline_date and not r.closed and not r.stage_id.flag_cancel:
                resource_calendar = r.calendar_id
                compute_time = r.compute_time or 'calendar'

                now = datetime.now()
                if now <= r.deadline_date:
                    process = self.calculate_working_time(now, r.deadline_date, resource_calendar, compute_time) / 60
                else:
                    process = -self.calculate_working_time(r.deadline_date, now, resource_calendar, compute_time) / 60

                # process = diff.days * 24 + diff.seconds / 3600
                prefix = "Còn "
                if process < 0:
                    prefix = "Quá hạn "
                    process = -process
                hour = int(process // 1)
                minute = int((process % 1) * 60)
                if hour == 0:
                    hour = ""
                else:
                    hour = f"{hour}h"
                r.process = prefix + hour + f"{minute}m"
            else:
                r.process = False

    @api.depends('user_id.employee_ids.employee_status')
    @api.depends_context('company')
    def _compute_employee_status(self):
        for request in self:
            if request.user_id.employee_ids:
                employee = self.env['hr.employee'].search([('id', 'in', request.user_id.employee_ids.ids),
                                                           ('company_id', '=', self.env.company.id)], limit=1)
                request.employee_status = employee.employee_status

    @api.depends('assign_department')
    def _compute_same_department(self):
        for rec in self:
            rec.same_department = True if rec.assign_department.id == self.env.user.current_department_id.id else False

    @api.model
    def create(self, vals):
        res = super(RequestRequest, self).create(vals)
        if 'public' not in vals:
            res._mark_public_request()

        return res

    def _mark_public_request(self):
        self.ensure_one()

        assignment_code = self._get_assignment_code()

        self.public = assignment_code.public

    def _get_assignment_code(self):
        """

        @return:
        """
        return self.env['assignment.rule.code'].get_assignment_code(
            self.type_id,
            self.category_id,
            self.assign_department,
            self.attribute_value_ids
        )

    def get_request_rules(self, request_type, request_category, department, attribute_values, urgency):
        """

        @param request_type:
        @param request_category:
        @param department:
        @param attribute_values:
        @param urgency: '0' | '1'
        @return: generic.assignment.policy.rule(), sla.rule.tag.line()
        """
        assignment_rule = self.env['generic.assign.policy'].get_assignment_rule(
            request_type, request_category, attribute_values, department
        )
        sla_rule = assignment_rule.sla_tag_id
        sla_tags = sla_rule.mapped('tag_line_ids').filtered(
                lambda x: x.default_urgency == '0' or x.default_urgency == urgency
            ).sorted(lambda x: x.default_urgency, reverse=True)

        return assignment_rule, sla_tags[:1]

    def _prepare_subrequest_vals(self, tag):
        """

        @param tag:
        @return:
        """
        res = super(RequestRequest, self)._prepare_subrequest_vals(tag)
        assignment_rule, sla_tag = self.get_request_rules(
            self.type_id,
            tag.category_id,
            tag.department_id or tag.kind_line_id.department_id,
            self.attribute_value_ids,
            self.default_urgency
        )
        assignment_rule_code = assignment_rule.assignment_code_id
        if assignment_rule_code:
            res.update(
                user_id=assignment_rule_code.employee_id.user_id.id,
                public=assignment_rule_code.public,
                sla_tag_id=sla_tag.id
            )
        return res

    def _compute_done_approve_attachment_ids(self):
        for rec in self:
            domain = [('res_model', '=', 'request.request'), ('res_id', '=', rec.id), ('is_approval', '=', True)]
            approve_attachments = self.env['ir.attachment'].search(domain)

            done_approve_attachment_ids = rec.done_attachment_ids.ids + approve_attachments.ids
            rec.done_approve_attachment_ids = [(6, False, done_approve_attachment_ids)]

    def action_request_assign(self):
        res = super(RequestRequest, self).action_request_assign()
        err_msg = ''
        for rec in self:
            if rec.env.user.current_department_id.id != rec.author_department_id.id:
                err_msg += _(
                    f"Bạn không có quyền phân công lại task {rec.name} - {rec.name_request}.\n"
                )
            if not rec.public and rec.env.user.current_department_id.id != rec.created_by_id.id:
                err_msg += _(
                    f"Task {rec.name} - {rec.name_request} không phải dùng chung.\n"
                )
        if err_msg:
            raise UserError(err_msg)
        return res

    def get_request_url(self):
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_url')
        request_url = base_url + '/detail-business/' + str(self.id)
        return request_url
