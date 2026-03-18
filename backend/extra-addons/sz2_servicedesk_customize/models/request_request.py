# -*- coding: utf-8 -*-

import calendar
import collections
import math
from datetime import datetime, timedelta, date

import pytz
from odoo.addons.generic_mixin import pre_write, post_write

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError
from odoo.tools.misc import get_lang
import binascii
import os
import logging
from dateutil.relativedelta import relativedelta, SA , MO, SU, FR, TH, TU, WE

_logger_request = logging.getLogger(__name__ + ' [UPGRADE REQUEST]')

STATUS_SELECTION = [
    ('started', 'Started'),
    ('closed', 'Closed'),
    ('flag_active', 'Active'),
    ('flag_cancel', 'Cancel'),
    ('waiting_done', 'Waiting_done'),
    ('refuse_done', 'Refuse_done'),
    ('flag_reject', 'Flag_reject'),
    ('doing', 'Doing')
]

import passlib.context
DEFAULT_CRYPT_CONTEXT = passlib.context.CryptContext(
    # kdf which can be verified by the context. The default encryption kdf is
    # the first of the list
    ['pbkdf2_sha512', 'plaintext'],
    # deprecated algorithms are still verified as usual, but ``needs_update``
    # will indicate that the stored hash should be replaced by a more recent
    # algorithm. Passlib 1.6 supports an `auto` value which deprecates any
    # algorithm but the default, but Ubuntu LTS only provides 1.5 so far.
    deprecated=['plaintext'],
)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    active = fields.Boolean(default=True)
    kind_line_id = fields.Many2one('request.kind.line', string='Workflow')
    is_private_workflow = fields.Boolean(string=_('is Private Workflow'), default=False,
                                         help=_('It\'s a parent request that mapped with a workflow private '
                                                'to be generated private requests.\n '
                                                'Do not to be confused with private requests!'))
    started = fields.Boolean(
        related='stage_id.started', store=True, index=True, readonly=True)
    can_be_started = fields.Boolean(
        compute='_compute_can_be_started', readonly=True)
    next_stage_ids = fields.Many2many(
        'request.stage', compute="_compute_next_stage_ids", readonly=True)
    tag_id = fields.Many2one('request.kind.line.tag', string='Tag')
    is_private = fields.Boolean(default=False, string=_('is Private'))
    attribute_ids = fields.Many2many('bas.attribute', 'request_request_attribute_rel', 'request_id', 'attribute_id',
                                     string="Attribute")
    attribute_value_ids = fields.Many2many('bas.attribute.value', 'request_request_attribute_value_rel', 'request_id',
                                           'value_id',
                                           string='Attribute Value')
    parent_stage_id = fields.Many2one('request.stage')
    # worklist_line_ids = fields.One2many('bas.request.worklist.line', 'request_id', string='Worklist')
    # deliverables_line_ids = fields.One2many('bas.request.deliverables.line', 'request_id', string='Deliverables')
    # stop_create_flag = fields.Boolean(string='Stop create', default=False, copy=False)
    # budget_advance_stop_create = fields.Boolean(string='Budget advance stop create', default=False, copy=False)
    deadline_date = fields.Datetime(string='Deadline')
    personal_attitude = fields.Selection(
        [('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
        tracking=True, default='0',
        string='Personal Attitude')  # TODO: Deprecated - Need to remove  -- Frontend vẫn dùng

    quality_of_work = fields.Selection(
        [('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
        tracking=True, default='0', string='Quality')  # TODO: Deprecated - Need to remove  -- Frontend vẫn dùng

    # work_progress = fields.Char(string="Work Progress")  # TODO: Deprecated - Need to remove

    reason_id = fields.Many2one('bas.reason')
    security_level = fields.Selection([
        ('security', 'Security'),
        ('not_security', 'Not Security'),
    ], string="Security Level", default='not_security')
    channel_ids = fields.One2many('request.mail.channel', 'request_id', string='Group chat')
    note = fields.Text(string="Note")
    bas_sla_warn_date = fields.Datetime()  # TODO: Deprecated - Need to remove -- Vẫn dùng để thay cho sla_warn_date => Không xóa

    # bas_invi_button_update_deadline = fields.Boolean()  # TODO: Deprecated - Need to remove

    bas_change_deadline = fields.Boolean(default=True, copy=False)  # TODO: Deprecated - Need to remove

    # tra ve dang gio + phut bas_limit_time
    bas_limit_time = fields.Integer(compute='compute_bas_limit_time', store=True)
    deadline_log_ids = fields.One2many('deadline.log', 'request_id')
    preview_ids = fields.One2many('bas.preview.sub.task', 'request_id', string='Preview sub task')  # TODO: Deprecated - Need to remove

    parent_stage_ids = fields.Many2many('request.stage', 'bas_request_stage_rel', 'request_id', 'stage_id')
    original_request_id = fields.Many2one('request.request', string='Original Request')
    # method_receive_info = fields.Selection([
    #     ('receive_info_generic', 'Receive info generic'),
    #     ('receive_info_full', 'Receive info full')
    # ], string="Method receive info", default='')  # TODO: Deprecated - Need to remove

    flag_cancel = fields.Boolean(related='stage_id.flag_cancel', store=True, readonly=True)
    flag_active = fields.Boolean(related='stage_id.flag_active', store=True, readonly=True)
    flag_reject = fields.Boolean(related='stage_id.flag_reject', store=True, readonly=True)
    flag_refuse = fields.Boolean(compute='compute_flag_refuse')
    old_stage_active = fields.Many2one('request.stage', string="Old stage")
    # thoi gian da lam tinh den thoi diem bam luu tru bas_worked_time  don vi la giay
    bas_worked_time = fields.Integer()
    comment = fields.Text('Comment')
    prepare_close = fields.Boolean(compute='compute_prepare_close', store=True)
    # time_remind_ids = fields.One2many('bas.time.remind', 'request_id', string="Detail time remind", copy=False)
    stage_waiting_done = fields.Boolean(compute="_compute_next_stage_ids", readonly=True)
    waiting_done = fields.Boolean(related='stage_id.waiting_done', store=True, readonly=True)
    refuse_done = fields.Boolean(related='stage_id.refuse_done', store=True, readonly=True)
    request_assign_ids = fields.One2many('request.assignment', 'request_id')
    hr_rate_id = fields.Many2one('res.users', 'Employee rate')
    time_rate = fields.Datetime(string="Time rate")
    # Hồ sơ ngân sách
    is_request_budget = fields.Boolean(string='Is budget type', default=False)

    valid_date = fields.Date(string="Valid date", default=lambda self: fields.datetime.now())

    short_name = fields.Char(string='Short name')
    budget_lines = fields.One2many('request.budget', 'request_id', string='Budget lines')

    total_budget_amount = fields.Float(string='Total budget amount', digits=(16, 0), compute='compute_total_amount',
                                       store=True)  # TODO: Deprecated - Need to remove -- Frontend vẫn dùng

    total_advance_amount = fields.Float(string='Total advance amount', digits=(16, 0), compute='compute_total_amount',
                                        store=True)  # TODO: Deprecated - Need to remove -- Vẫn dùng ở đông bộ SAP

    # total_residual_amount = fields.Float(string='Tổng tiền còn lại', digits=(16, 0), compute='compute_total_amount',
    #                                      store=True)  # TODO: Deprecated - Need to remove

    # total_bqlg_approve_amount = fields.Float(string='Total approve amount', digits=(16, 0))  # TODO: Deprecated - Need to remove

    total_approved_amount = fields.Float(string='Tổng NS đã duyệt', digits=(16, 0))  # TODO: Deprecated - Need to remove -- Vẫn dùng

    fund_type = fields.Selection([('internal_budget', 'Internal Budget'), ('additional_budget', 'Additional Budget')],
                                 default='additional_budget',
                                 string='Fund type')  # TODO: Deprecated - Need to remove -- Vẫn dùng

    personal_responsible_id = fields.Many2one('res.users', string='Personal Responsible',
                                              default=lambda self: self.env.user)
    budget_submission_reason_id = fields.Many2one('budget.submission.reason', string='Fund Reason')
    # synchronize_sap_flag = fields.Boolean(string='Synchronize SAP', default=False)  # TODO: Deprecated - Need to remove

    submission_department_id = fields.Many2one('hr.department', string="Submission Unit")
    approver = fields.Many2one('res.users', string='Người duyệt')
    document_type_id = fields.Many2one('bas.document.type', string='Loại hồ sơ')
    partner = fields.Char(string='Đối tác')
    contract_unit = fields.Char(string='Đơn vị ký HĐ')
    # is_budget_advance = fields.Boolean(string='Là HS tạm ứng NS', default=False)  # TODO: Deprecated - Need to remove

    # is_budget_additional = fields.Boolean(string='Là NS bổ sung', default=False)  # TODO: Deprecated - Need to remove

    # root_document = fields.Char(string="Mã HS ngân sách gốc")  # TODO: Deprecated - Need to remove

    # end hồ sơ ngân sách
    # sub_bas_limit_time = fields.Integer()  # TODO: Deprecated - Need to remove

    bas_from_date = fields.Datetime(default=lambda self: fields.Datetime.now(), copy=False)
    flag_validation = fields.Boolean(related='parent_stage_id.flag_validation', store=True, readonly=True)
    type_validation = fields.Selection([
        ('ok', 'Đồng ý'),
        ('reject', 'Từ chối'),
    ], string="Loại thẩm định", default='')
    urgency_reason = fields.Char(string='Lý do khẩn')
    reason_validation = fields.Text(string="Lý do thẩm định")
    done_reason = fields.Html(string="Lý do HT")
    confirm_done_reason = fields.Html(string="ý kiến xác nhận HT", default=False)
    done_attachment_ids = fields.Many2many('ir.attachment', 'request_done_attachment_rel', 'request_id',
                                           'attachment_id')
    done_user_id = fields.Many2one('res.users', string='Done user')
    done_datetime = fields.Datetime()

    wait_done_reason = fields.Html(string="Lý do HT")
    wait_done_attachment_ids = fields.Many2many('ir.attachment', 'request_wait_done_attachment_rel', 'request_id',
                                                'attachment_id')
    wait_done_user_id = fields.Many2one('res.users', string='Done user')
    wait_done_datetime = fields.Datetime()

    # giao viec tu nguoi nay, field lam cho template mail thong bao reassign
    reassign_from_user_id = fields.Many2one('res.users')
    # flag_approved = fields.Boolean(related='stage_id.approved', store=True, depends=['stage_id'])
    flag_approved = fields.Boolean(related='parent_stage_id.approved', store=True, depends=['parent_stage_id'])
    project_milestone_id = fields.Many2one('project.milestone')
    progress_rate = fields.Selection(
        [('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
        tracking=True, default='0', string='Progress Rate')
    group_noti_ids = fields.Many2many('bas.group.noti', 'request_group_noti_rel', 'request_id', 'group_id',
                                      string='Nhóm nhận thông tin')
    user_ids = fields.Many2many('res.users', 'request_user_rel', 'request_id', 'user_id')
    reason_reject = fields.Html(string='Lí do từ chối', tracking=True)
    datetime_reject = fields.Datetime(string=_('Rejection Time'))
    reason_reject_sla = fields.Text(string='Lí do từ chối SLA', tracking=True)
    reason_cancellation = fields.Text(string='Lí do hủy')
    unit_code_id = fields.Many2one('bas.unit.code', string="Mã đơn vị cơ sở")
    # active_to_noti = fields.Boolean(default=False)
    date_before_complete = fields.Datetime(string="Ngày hoàn thành cv")
    step = fields.Integer(store=True)
    prev_request_ids = fields.Many2many(comodel_name='request.request', relation='request_request_sequence_rel',
                                        column1='prev_request_id', column2='next_request_id',
                                        string=_('Previous Requests'), help=_('Using to define which tasks need to '
                                                                              'finish before this task can be perform'))
    next_request_ids = fields.Many2many(comodel_name='request.request', relation='request_request_sequence_rel',
                                        column1='next_request_id', column2='prev_request_id')
    # task_identifier = fields.Integer(string='Temporary identifier to build graph')
    sla_tag_id = fields.Many2one(comodel_name='kind.line.tag.line', string=_('SLA Tag'))
    calendar_id = fields.Many2one(comodel_name='resource.calendar', string=_('Working Time'))
    compute_time = fields.Selection(selection=[
        ('absolute', 'Absolute time'),
        ('calendar', 'Working time'),
    ], string=_('Compute Time'))
    wkf_request = fields.Boolean(string=_('Task auto generated by system'), default=False)
    inverse_additional_request_id = fields.Many2one(comodel_name='request.request', string=_('Related Request'))
    additional_request_ids = fields.One2many(comodel_name='request.request',
                                             inverse_name='inverse_additional_request_id',
                                             string=_('Additional Request for Single Request'))
    root_request_id = fields.Many2one(comodel_name='request.request', compute='_compute_root_request', store=True)
    public = fields.Boolean(string=_("Public"), default=False, help="Đánh dấu task dùng chung cho phòng ban.")
    status = fields.Selection(STATUS_SELECTION, compute='_compute_status', store=True, index=True)
    is_single_root_request = fields.Boolean(compute='_compute_is_single_root_request', store=True)
    type_undefined = fields.Boolean(string='Non-workflow Request Type', default=False)
    returned_request_ids = fields.Many2many(comodel_name='request.request',
                                            relation='request_request_return_rework_rel',
                                            column1='returned_request_id', column2='rework_request_id')
    rework_request_ids = fields.Many2many(comodel_name='request.request', relation='request_request_return_rework_rel',
                                          column1='rework_request_id', column2='returned_request_id')
    display_type = fields.Selection(selection=[('cms', 'CMS'), ('service_desk', 'Service Desk'),
                                               ('task', 'Task'), ('project', 'Project')],
                                    string=_('Display Type'), compute='_compute_display_type', store=True)
    leaf_request_count = fields.Integer(string=_('Number of Leaf-requests'),
                                        compute='_compute_leaf_request_count', store=True)
    leaf_request_done_count = fields.Integer(string=_('Number of Closed Leaf-requests'),
                                             compute='_compute_leaf_request_done_count', store=True)
    is_leaf = fields.Boolean(string=_('is Leaf Request?'), compute='_compute_is_leaf', store=True)
    curr_request_seq = fields.Integer(default=0)
    refuse_done_reason = fields.Html(string="ý kiến từ chối xác nhận HT")
    pre_tax_value = fields.Char(string="Giá trị trước thuế")
    after_tax_value = fields.Char(string="Giá trị sau thuế")
    request_password = fields.Char(string="Request Password")
    performance_standard = fields.Float(string=_('Định mức hiệu suất'))
    actual_performance = fields.Float(string=_('Hiệu suất thực tế'))
    employee_actual_complete_date = fields.Datetime(string=_('Ngày hoàn thành thực tế'), help="Ngày hoàn thành do người dùng nhập ở popup Đồng ý")

    counter_unit_id = fields.Many2one(
        comodel_name='request.artifact.counter.unit', string=_('Đơn vị tính'))

    def get_request_encrypted_password(self, password):
        ctx = DEFAULT_CRYPT_CONTEXT
        hash_password = ctx.hash if hasattr(ctx, 'hash') else ctx.encrypt
        encrypted_password = hash_password(password)
        return encrypted_password

    def check_request_password(self, password):
        ctx = DEFAULT_CRYPT_CONTEXT
        return ctx.verify(password, self.request_password)

    @api.depends('child_ids')
    def _compute_is_leaf(self):
        """
        to check whether request is leaf or not
        @return:
        """
        self.env.cr.execute("""
            SELECT parent_id FROM request_request WHERE parent_id IN %s
        """, (tuple(self.ids),))
        dataset = {row[0] for row in self.env.cr.fetchall()}
        for r in self:
            r.is_leaf = r.id not in dataset

    @api.depends('type', 'parent_id', 'child_ids')
    def _compute_display_type(self):
        for r in self:
            if r.parent_id.id and not r.child_ids.ids:
                r.display_type = 'task'
            else:
                r.display_type = r.type

    @api.depends('child_ids', 'child_ids.leaf_request_count')
    def _compute_leaf_request_count(self):
        _logger_request.info('Start to migrate request_request.leaf_request_done_count ...')
        for r in self:
            if not r.child_ids.ids:
                r.leaf_request_count = 1
            else:
                r.leaf_request_count = sum([child.leaf_request_count for child in r.child_ids])
            _logger_request.info(f'Done migrate leaf_request_count for {r.name}')

    @api.depends('closed', 'flag_reject', 'flag_cancel', 'child_ids', 'child_ids.closed', 'child_ids.flag_reject',
                 'child_ids.flag_cancel', 'child_ids.leaf_request_done_count')
    def _compute_leaf_request_done_count(self):
        _logger_request.info('Start to migrate request_request.leaf_request_done_count ...')
        for r in self:
            if not r.child_ids.ids:
                r.leaf_request_done_count = 1 if r.closed or r.flag_cancel or r.flag_reject else 0
            else:
                r.leaf_request_done_count = sum([child.leaf_request_done_count for child in r.child_ids])
            _logger_request.info(f'Done migrate leaf_request_done_count for {r.name}')

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'action_confirm_offer',
            'action_offer_change_deadline',
            'validate_deadline_date_holiday',
            'action_rate_task'
        ])
        return published_model_action

    def is_add_request(self):
        self.ensure_one()

        current_request = self

        while current_request.parent_id:
            if not current_request.wkf_request:
                return True

            current_request = current_request.parent_id

        return False

    @api.depends('child_ids.wkf_request', 'parent_id', 'type')
    def _compute_is_single_root_request(self):
        for rec in self:
            if rec.parent_id or rec.type == 'cms':
                rec.is_single_root_request = False
                continue

            if rec.child_ids:
                rec.is_single_root_request = False
                continue

            rec.is_single_root_request = True

    @api.constrains('bas_from_date', 'deadline_date')
    def check_date_assigned(self):
        for request in self:
            if not request.deadline_date or not request.bas_from_date:
                continue

            if request.bas_from_date.replace(microsecond=0) > request.deadline_date.replace(microsecond=0):
                raise ValidationError("Deadline không được nhỏ hơn ngày bắt đầu công việc")

    @api.depends('started', 'waiting_done', 'refuse_done', 'closed', 'flag_active', 'flag_reject', 'flag_cancel', 'stage_id')
    def _compute_status(self):
        flags = ['started', 'waiting_done', 'refuse_done', 'closed', 'flag_active', 'flag_reject', 'flag_cancel']
        for r in self:
            status = 'doing'

            for flag in flags:
                if getattr(r, flag):
                    status = flag
                    break

            r.status = status

    @api.depends('parent_id', 'parent_id.root_request_id')
    def _compute_root_request(self):
        for r in self:
            if not r.parent_id:
                r.root_request_id = r
            else:
                r.root_request_id = r.parent_id.root_request_id

    @api.onchange('group_noti_ids')
    def group_noti_ids_change(self):
        for r in self:
            r.user_ids = [(6, False, r.group_noti_ids.mapped('user_ids').ids)]

    comment_attitude = fields.Text(string="Comment Attitude")

    @api.depends('budget_lines.budget_amount', 'budget_lines.advance_amount', 'budget_lines.residual_amount')
    def compute_total_amount(self):
        for r in self:
            if r.budget_lines:
                total = 0
                advance = 0
                # residual = 0
                for line in r.budget_lines:
                    total += line.budget_amount
                    advance += line.advance_amount
                    # residual += line.residual_amount
                r.total_budget_amount = total
                r.total_advance_amount = advance
                # r.total_residual_amount = residual

    def get_created_by_status(self):
        self.ensure_one()
        return self.created_by_id.employee_id.active

    def get_sla_rule(self, request):
        tag_lines = False
        line_ids = request.type_id.sla_rule_ids.mapped('line_ids')
        if line_ids:
            if request.attribute_value_ids:
                tag_lines = line_ids.filtered(lambda l: request.category_id.id in l.categ_ids.ids and l.department_id == request.assign_department and set(l.attr_value_ids.ids).issubset(request.attribute_value_ids.ids))
            if not tag_lines:
                tag_lines = line_ids.filtered(lambda l: request.category_id.id in l.categ_ids.ids and l.department_id == request.assign_department and not l.attr_value_ids)
        return tag_lines

    @api.model
    def calculate_working_time(self, from_date, to_date, resource_calendar, compute_time):
        """
        @param from_date: datetime
        @param to_date: datetime
        @param resource_calendar: resource.calendar()
        @param compute_time: string - working_time | absolute // default: working time
        @return: float - number minute range from_date to to_date
        """
        if not resource_calendar:
            resource_calendar = self.env.user.company_id.resource_calendar_id
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()

        working_time = resource_calendar.compute_working_time(
            from_date + timedelta(hours=diff_hour), to_date + timedelta(hours=diff_hour), compute_time)
        return working_time

    @api.depends('deadline_date', 'bas_from_date', 'sla_tag_id', 'calendar_id', 'compute_time')
    def compute_bas_limit_time(self):
        """

        @return:
        """
        for rec in self:
            # Actually, this function still depends on type_id, but it will not be changed after created,
            # so we not need to put it in dependencies
            if rec.sla_tag_id.id:
                # Get sla rule if this request have a mapped configured SLA
                resource_calendar = rec.calendar_id
                compute_time = rec.compute_time
            else:
                # If it not have any configured SLA, we will get default SLA for request type
                resource_calendar = False
                compute_time = 'calendar'
                # request_type_id = rec.type_id.id
                # sla_rule = self.env['request.sla.rule'].search([('request_type_id', '=', request_type_id)], limit=1)
                # resource_calendar = sla_rule.sla_calendar_id
                # compute_time = sla_rule.compute_time
            if rec.bas_from_date and rec.deadline_date:
                rec.bas_limit_time = self.calculate_working_time(
                    from_date=rec.bas_from_date, to_date=rec.deadline_date,
                    resource_calendar=resource_calendar, compute_time=compute_time
                )
            else:
                rec.bas_limit_time = 0

    def compute_flag_refuse(self):
        for r in self:
            r.flag_refuse = True
            if r.parent_id:
                if r.flag_cancel or r.closed or r.flag_active or r.child_ids:
                    r.flag_refuse = False
            else:
                if r.flag_cancel or r.closed or r.flag_active or r.child_ids:
                    r.flag_refuse = False

    @api.depends('parent_id')
    def compute_parent_stage_ids(self):
        for r in self:
            stage_ids = list()
            for line in r.parent_id.type_id.categ_line_ids:
                if line.categ_ids:
                    if r.parent_id.category_id in line.categ_ids:
                        stage_ids += line.stage_ids.ids
            r.parent_stage_ids = [(6, False, stage_ids)]

    # @api.depends('type_id', 'stage_id', 'child_ids')
    # def compute_bas_invi_button_update_deadline(self):
    #     for r in self:
    #         r.bas_invi_button_update_deadline = False
    #         if (r.type_id.start_stage_id == r.stage_id and not r.parent_id) or (r.child_ids and r.type != 'task') or r.flag_cancel or r.flag_active or r.closed:
    #             r.bas_invi_button_update_deadline = True

    @api.depends('type_id', 'stage_id')
    def _compute_next_stage_ids(self):
        for record in self:
            if record.parent_id and not record.stage_id.started:
                routes = record.type_id.sub_stage_line_ids.mapped('sub_route_ids'). \
                    filtered(lambda r: r.stage_from_id == record.stage_id and not r.close and not r.start)
                route_stage_done = record.type_id.sub_stage_line_ids.mapped('sub_route_ids'). \
                    filtered(lambda r: r.stage_from_id == record.stage_id and not r.start)
            else:
                routes = record.type_id.categ_line_ids.filtered(lambda x: record.category_id in x.categ_ids).mapped('route_ids'). \
                    filtered(lambda r: r.stage_from_id == record.stage_id and not r.close and not r.start)
                route_stage_done = record.type_id.categ_line_ids.filtered(lambda x: record.category_id in x.categ_ids).mapped('route_ids'). \
                    filtered(lambda r: r.stage_from_id == record.stage_id and not r.start)
            record.stage_waiting_done = route_stage_done.mapped('stage_to_id').closed
            record.next_stage_ids = (record.stage_id + routes.mapped('stage_to_id'))

    def get_user_id_status(self):
        """
        Not implemented yet
        This is interface for sub-modules to override to show user status (important!)
        @return:
        """
        pass

    def _get_leafs(self):
        """

        @return:
        """
        leafs = self.browse([])
        visible_departments = self.env['hr.department']
        if any(self.mapped('child_ids').mapped('is_private')):
            # In case we need to make visible private request for users who permit to see all department's requests
            # (lanhdao & quanly)

            # TODO: Check with BA this logic is correct or not

            user_department = self.env.user.current_department_id
            # user_groups = self.env.user.department_role_ids.filtered(
            #     lambda g: g.department_id.id == user_department.id
            # ).mapped('group_id')._get_implied_groups()
            # if self.env.ref('sz2_servicedesk_customize.bas_group_leader').id in user_groups.ids:
            if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
                visible_departments = user_department | user_department.child_ids
            elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
                visible_departments = user_department

        for task in self:
            if not task.child_ids.ids:
                leafs |= task
            elif self.env.context.get('include_private'):
                leafs |= task.child_ids._get_leafs()
            else:
                # For getting private request, if private request is invisible for all outer workflow,
                # we should be used the line below:
                # private_childs = task.child_ids.filtered(lambda x: x.is_private)
                # Otherwise:
                private_childs = task.child_ids.filtered(lambda x: x.is_private and x.assign_department.id not in visible_departments.ids)

                private_users = self.search([('id', 'child_of', private_childs.ids)]).mapped('user_id')
                if self.env.user.id in private_users.ids:
                    childs = task.child_ids
                else:
                    childs = task.child_ids - private_childs

                if childs:
                    leafs |= childs._get_leafs()
                    if len(childs.ids) < len(task.child_ids.ids):
                        # For case request is mapped with private workflow
                        leafs |= task
                else:
                    leafs |= task
        return leafs

    def action_start(self):
        """

        @return:
        """
        for r in self:
            r._action_start()

    def _action_start(self):
        """
        Start requests
        Wizard should call this function to start any request
        @return:
        """
        if self.env.context.get('check_deadline', False) and not self.env.context.get('auto_start_request_when_creating', False):
            if not self.bas_limit_time:
                raise ValidationError('Không thể tiếp nhận công việc khi chưa có deadline!')

        if not self.env.context.get('force_start_parent', False):
            if self.prev_request_ids.ids and any(
                    [not rq.closed or rq.type_validation == 'reject' for rq in self.prev_request_ids]):
                raise ValidationError(
                    _('Không thể bắt đầu công việc %s do công việc "%s" chưa hoàn thành !')
                    % (self.name, ', '.join(self.prev_request_ids.mapped('name')) + ' ' + self.category_id.name)
                )

        start_route = self.type_id.sub_stage_line_ids.mapped('sub_route_ids').filtered(
            lambda r: r.stage_from_id == self.stage_id and not r.close and r.start
        )
        self.stage_id = start_route.stage_to_id

        # Start parent request if it still in start stage
        if self.parent_id.id and self.parent_id.stage_id.started:
            self.parent_id.with_context(force_start_parent=True)._action_start()

        if not self.wkf_request and not self.env.context.get('force_start_parent', False):
            # Generate sub task if it have workflow configurated
            self.create_subrequests()

        if not self.project_management_id and not self.child_ids.ids:
            if not self.user_id:
                if self.kind_line_id:
                    raise ValidationError(
                    _("Công việc %s đã map được với luồng quy trình %s, tuy nhiên chưa map được với giá trị thuộc tính trong các bước của luồng quy trình nên chưa xác định được người thực hiện. Vui lòng liên hệ quản trị viên kiểm tra lại cấu hình luồng quy trình.") % (self.category_id.name, self.kind_line_id.code))
                raise ValidationError(
                    _("Bạn phải nhập người thực hiện trước khi bắt đầu công việc %s!") % self.category_id.name)
            if not self.assign_department:
                raise ValidationError(
                    _("Bạn phải nhập phòng ban thực hiện trước khi bắt đầu công việc %s!") % self.category_id.name)

        self.bas_change_deadline = False  # TODO: Check what bas_change_deadline is meaning??? Why 3s need to set it to False
        if self.public:
            self.public = False
        # self.time_remind_ids.filtered(lambda x: x.state == 'waiting_send').write({'state': 'not_send'})
        # self.trigger_event('started')

    def _check_closable(self):
        """Check closable for wkf task"""
        self.ensure_one()
        # is Closable if all child is closed
        res = not self.child_ids.ids or all(self.child_ids.filtered(lambda x: not (not x.wkf_request and x.flag_cancel)
                                                                    ).mapped('stage_id').mapped('closed'))
        return res

    def _update_sla_for_requests(self, bas_from_date):
        """
        bas_from_date = time when completing current task
        deadline_date = bas_from_date + SLA of next task
        :return:
        """
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_hour_time = timedelta(hours=diff_hour)
        default_calendar = self.env.user.company_id.resource_calendar_id
        for req in self:
            if req.prev_request_ids.ids and not all(req.prev_request_ids.mapped('closed')):
                # Only update from date and deadline date if all of previous requests is closed
                continue
            date_deadline = (req.calendar_id or default_calendar).compute_working_day(
                bas_from_date + diff_hour_time, req.bas_limit_time)
            vals = {
                'bas_from_date': bas_from_date,
                'deadline_date': date_deadline - diff_hour_time
            }
            req.write(vals)

        self._correct_sla_for_affected_request()
        return True

    def _action_auto_close_parent_request(self):
        """Auto close parent request if all child is closed"""
        if self._check_closable():
            self._action_close()
            if self.parent_id.id:
                self.parent_id._action_auto_close_parent_request()

    def _action_close(self, reason=None):
        """
        Close single record
        @return:
        """
        if self.closed or self.flag_reject or self.flag_cancel:
            # Do not close closed/rejected/cancelled request
            return False
        if self.env.context.get('recursive_close'):
            self.child_ids.with_context(force_stage_change=True).action_close(reason)

        if not self._check_closable():
            raise ValidationError(_('Không thể hoàn thành tác vụ khi chưa hoàn thành các tác vụ con'))

        # Get close stage
        state_close = self.type_id.sub_stage_line_ids.mapped('sub_stage_ids').filtered(lambda stage: stage.closed)
        if not state_close:
            raise ValidationError(_('Bạn cần phài thiết lập một giao đoạn hoàn thành'))

        update_vals = {
            'stage_id': state_close.id,
        }
        if reason is not None:
            reason_field = 'confirm_done_reason' if self.stage_id.waiting_done else 'done_reason'
            update_vals[reason_field] = reason

        self.write(update_vals)

        # close task cha khi cac task con đã close hết vs case trinh vượt khẩn
        if self.parent_id.id:
            self.parent_id.with_context(close_reason=reason)._action_auto_close_parent_request()

        # Correct sla for next requests
        if self.next_request_ids:
            if self._check_date_coincide_holiday_public_return_true_false(self.actual_completion_date):
                self.next_request_ids._update_sla_for_requests(self.actual_completion_date)
            else:
                adjusted_datetime = self._adjust_datetime_to_valid_working_time(self.actual_completion_date)
                self.next_request_ids._update_sla_for_requests(adjusted_datetime)
            #self.next_request_ids._update_sla_for_requests(self.actual_completion_date)
        return True

    def action_close(self, reason=None):
        """
        Action close request
        @return:
        """
        for r in self:
            r._action_close(reason)

    def get_root_request(self):
        self.ensure_one()

        if not self.parent_id:
            return self

        return self.parent_id.get_root_request()

    def get_all_smallest_child(self):
        self.ensure_one()

        if not self.child_ids:
            return [self.id]

        res = []
        for child in self.child_ids:
            child_ids = child.get_all_smallest_child()
            res.extend(child_ids)

        return res

    @api.onchange('parent_id')
    def parent_id_change(self):
        if self.parent_id.id:
            self.original_request_id = self.parent_id.original_request_id
            self.parent_stage_id = self.parent_id.stage_id

    def _hook_after_create(self):
        """
        Please make sure this function will only trigger after created a record
        @return:
        """
        if not self.env.context.get('not_auto_set_sla', False):
            self.with_context(update_from_create=True)._update_sla()
            if self.parent_id.id:
                self.parent_id._adjust_sla()
        if (self.type_id.undefined or (self.type == 'cms' and self.assign_department.id and self.user_id.id)) and not self.wkf_request:
            self.type_undefined = True

        if self.deadline_date:
            # if self.type == 'task' and not self.sla_tag_id:
            #     self._check_deadline_date_coincide_holiday_public(self.deadline_date)
            if self.sla_tag_id.id:
                if self.bas_limit_time < self.sla_tag_id.limit_time * 60:
                    diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
                    diff_hour_time = timedelta(hours=diff_hour)
                    deadline_time = self.sla_tag_id.sla_calendar_id.compute_working_day(from_datetime=self.bas_from_date + diff_hour_time,
                                                                                        delta=self.sla_tag_id.limit_time * 60)
                    raise ValidationError(_(f'Deadline yêu cầu phải diễn ra sau mốc thời gian {deadline_time}!'))

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'validate_deadline_date_holiday': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    def validate_deadline_date_holiday(self, deadline_date):
        error = False
        if isinstance(deadline_date, str):
            deadline_date = datetime.strptime(deadline_date, "%Y-%m-%d %H:%M:%S")
        deadline_date = deadline_date + timedelta(hours=self.env['kind.line.tag.line']._get_tz_hours_diff())
        check_holiday_public = self.env['hr.holidays.public.line'].search([('date', '=', deadline_date.date())],
                                                                          limit=1)
        if check_holiday_public:
            error = True

        if self.calendar_id:
            calendar_id = self.calendar_id.id
        else:
            calendar_id = self.env.user.company_id.resource_calendar_id.id

        search_working_time = self.env['resource.calendar.attendance'].search(
            [('calendar_id', '=', calendar_id), ('dayofweek', '=', str(deadline_date.weekday()))])
        if not search_working_time:
            error = True

        check_working_time = False

        time_to_float = deadline_date.hour + deadline_date.minute / 60 + deadline_date.second / 3600

        title_error = ''
        for record in search_working_time:
            if time_to_float >= record.hour_from and time_to_float <= record.hour_to:
                check_working_time = True
                break
            hour_from = '{0:02.0f}:{1:02.0f}'.format(*divmod(record.hour_from * 60, 60))
            hour_to = '{0:02.0f}:{1:02.0f}'.format(*divmod(record.hour_to * 60, 60))
            if title_error == '':
                title_error = title_error + f'{hour_from} - {hour_to}h'
            else:
                title_error = title_error + f', {hour_from} - {hour_to}h'

        if not check_working_time:
            error = True

        return {
            'error': error,
            'message_error': 'Không được tạo công việc có deadline ngoài giờ làm việc!' if error else '',
        }

    @api.model
    def create(self, vals):
        if self._context.get('default_parent_id', False):
            parent_id = self.env['request.request'].browse(self._context.get('default_parent_id', False))
            if parent_id:
                if parent_id.parent_id:
                    # tao subtask trong subtask
                    vals['parent_id'] = parent_id.parent_id.id
                    vals['parent_stage_id'] = parent_id.parent_id.stage_id.id
                    vals['original_request_id'] = parent_id.id
                    # vals['category_id'] = parent_id.category_id.id
                else:
                    vals['parent_stage_id'] = parent_id.stage_id.id

        res = super(RequestRequest, self).create(vals)
        res._hook_after_create()
        return res

    def _check_deadline_date_coincide_holiday_public(self, deadline_date):
        if self.env.context.get('not_auto_set_sla') or self.env.context.get('preview_request_steps') or self.status == 'flag_cancel':
            return True
        if isinstance(deadline_date, str):
            deadline_date = datetime.strptime(deadline_date, "%Y-%m-%d %H-%M-%S")
        deadline_date = deadline_date + timedelta(hours=self.env['kind.line.tag.line']._get_tz_hours_diff())
        check_holiday_public = self.env['hr.holidays.public.line'].search([('date', '=', deadline_date.date())],
                                                                          limit=1)
        if check_holiday_public:
            raise ValidationError(_(f'Deadline yêu cầu trùng với ngày nghỉ lễ. ({deadline_date.date()})'))

        if self.calendar_id:
            calendar_id = self.calendar_id.id
        else:
            calendar_id = self.env.user.company_id.resource_calendar_id.id

        search_working_time = self.env['resource.calendar.attendance'].search(
            [('calendar_id', '=', calendar_id), ('dayofweek', '=', str(deadline_date.weekday()))])
        if not search_working_time:
            raise ValidationError(_(f'Deadline yêu cầu trùng với ngày nghỉ. ({deadline_date.date()})'))

        check_working_time = False

        time_to_float = deadline_date.hour + deadline_date.minute / 60 + deadline_date.second / 3600

        title_error = ''
        for record in search_working_time:
            if time_to_float >= record.hour_from and time_to_float <= record.hour_to:
                check_working_time = True
                break
            hour_from = '{0:02.0f}:{1:02.0f}'.format(*divmod(record.hour_from * 60, 60))
            hour_to = '{0:02.0f}:{1:02.0f}'.format(*divmod(record.hour_to * 60, 60))
            if title_error == '':
                title_error = title_error + f'{hour_from} - {hour_to}h'
            else:
                title_error = title_error + f', {hour_from} - {hour_to}h'

        if not check_working_time:
            raise ValidationError(_(f'Deadline yêu cầu nằm ngoài giờ làm việc. (Giờ làm việc: {title_error})'))

        return True

    def _adjust_datetime_to_valid_working_time(self, deadline_date):
         # get calendar
        if self.calendar_id:
            calendar_id = self.calendar_id.id
        else:
            calendar_id = self.env.user.company_id.resource_calendar_id.id
        
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_hour_time = timedelta(hours=diff_hour)
        datetime_for_calc = deadline_date + diff_hour_time
        # get day number of week
        day_number = datetime_for_calc.weekday()

        search_working_time = self.env['resource.calendar.attendance'].search(
            [('calendar_id', '=', calendar_id), ('dayofweek', '=', str(day_number))])
        next_working_day = self._get_next_week_day(day_number,datetime_for_calc)
        if not search_working_time:
            min_dayofweek_record = self.env['resource.calendar.attendance'].search_read(
                [('calendar_id', '=', calendar_id)],
                fields=['dayofweek'],
                order='dayofweek asc',
                limit=1)
            min_dayofweek = min_dayofweek_record[0]['dayofweek'] if min_dayofweek_record else None
            if min_dayofweek:
                next_working_day = self._get_next_week_day(min_dayofweek, datetime_for_calc)
                check_holiday_public = True
                while check_holiday_public:
                    check_holiday_public = self.env['hr.holidays.public.line'].search([('date', '=', next_working_day.date())],limit=1)
                    if check_holiday_public:
                        next_working_day = next_working_day + timedelta(days=1)
                
                search_working_time = self.env['resource.calendar.attendance'].search(
                    [('calendar_id', '=', calendar_id), ('dayofweek', '=', str(next_working_day.weekday()))])
            else:
                return deadline_date
        else:
            check_holiday_public = True
            while check_holiday_public:
                check_holiday_public = self.env['hr.holidays.public.line'].search([('date', '=', next_working_day.date())],limit=1)
                if check_holiday_public:
                    next_working_day = next_working_day + timedelta(days=1)


        if search_working_time:
            time_to_float = datetime_for_calc.hour + datetime_for_calc.minute / 60 + datetime_for_calc.second / 3600
            one_minute = timedelta(minutes=1)
            # adjust datetime to calculate sla for next requests to fit into working hours
            sub_datetime_for_calc = datetime_for_calc
            sub_datetime_for_calc_list = []
            for record in search_working_time:
                # Calculate the number of days until the next Monday
                if next_working_day.date() != sub_datetime_for_calc.date():
                    # Find the next working day
                    sub_datetime_for_calc = next_working_day.replace(hour=0)
                    time_to_float = sub_datetime_for_calc.hour + sub_datetime_for_calc.minute / 60 + sub_datetime_for_calc.second / 3600

                if time_to_float < record.hour_from:
                    hours = int(record.hour_from)  # Extract integer part for hours
                    minutes = int((record.hour_from - hours) * 60)  # Extract decimal part, convert to minutes
                    sub_datetime_for_calc = sub_datetime_for_calc.replace(hour=hours, minute=minutes, second=0)
                    sub_datetime_for_calc = sub_datetime_for_calc + one_minute
                    sub_datetime_for_calc_list.append(sub_datetime_for_calc)
                
                if time_to_float > record.hour_to:
                    hours = int(record.hour_to)  # Extract integer part for hours
                    minutes = int((record.hour_to - hours) * 60)  # Extract decimal part, convert to minutes
                    sub_datetime_for_calc = sub_datetime_for_calc.replace(hour=hours, minute=minutes, second=0)
                    sub_datetime_for_calc = sub_datetime_for_calc - one_minute
                    sub_datetime_for_calc_list.append(sub_datetime_for_calc)                    

            nearest_datetime = min(sub_datetime_for_calc_list, key=lambda x: abs(x - datetime_for_calc))
            datetime_for_calc = nearest_datetime - diff_hour_time
            return datetime_for_calc
        return deadline_date

    def _get_next_week_day(self, week_day, datetime_for_calc):
        days_until_working_day = (int(week_day) - datetime_for_calc.weekday() + 7) % 7
        relative_days = timedelta(days=days_until_working_day)
        return datetime_for_calc + relative_days

    
    def _check_date_coincide_holiday_public_return_true_false(self, deadline_date):
        if self.env.context.get('not_auto_set_sla') or self.env.context.get('preview_request_steps') or self.status == 'flag_cancel':
            return True
        if isinstance(deadline_date, str):
            deadline_date = datetime.strptime(deadline_date, "%Y-%m-%d %H-%M-%S")
        deadline_date = deadline_date + timedelta(hours=self.env['kind.line.tag.line']._get_tz_hours_diff())
        check_holiday_public = self.env['hr.holidays.public.line'].search([('date', '=', deadline_date.date())],
                                                                          limit=1)
        if check_holiday_public:
            return False

        if self.calendar_id:
            calendar_id = self.calendar_id.id
        else:
            calendar_id = self.env.user.company_id.resource_calendar_id.id

        search_working_time = self.env['resource.calendar.attendance'].search(
            [('calendar_id', '=', calendar_id), ('dayofweek', '=', str(deadline_date.weekday()))])
        if not search_working_time:
            return False

        check_working_time = False

        time_to_float = deadline_date.hour + deadline_date.minute / 60 + deadline_date.second / 3600

        title_error = ''
        for record in search_working_time:
            if time_to_float >= record.hour_from and time_to_float <= record.hour_to:
                check_working_time = True
                break
            hour_from = '{0:02.0f}:{1:02.0f}'.format(*divmod(record.hour_from * 60, 60))
            hour_to = '{0:02.0f}:{1:02.0f}'.format(*divmod(record.hour_to * 60, 60))
            if title_error == '':
                title_error = title_error + f'{hour_from} - {hour_to}h'
            else:
                title_error = title_error + f', {hour_from} - {hour_to}h'

        if not check_working_time:
            return False

        return True

    # @api.depends('sla_control_ids', 'sla_control_ids.sla_state',
    #              'sla_control_ids.sla_active',
    #              'sla_control_ids.sla_rule_id.sequence', 'deadline_date')
    # def _compute_sla_state(self):
    #     res = super(RequestRequest, self)._compute_sla_state()
    #     for r in self:
    #         r.sla_limit_date = r.deadline_date
    #         r.sla_warn_date = r.bas_sla_warn_date
    #     return res

    @api.depends('stage_id.route_out_ids.stage_from_id.started')
    def _compute_can_be_started(self):
        for record in self:
            record.can_be_started = any((r.start for r in record.stage_id.route_out_ids))

    # def _get_work_lines(self, tag_lines):
    #     """
    #
    #     @param tag_lines:
    #     @return:
    #     """
    #     work_line_vals = []
    #     for wk_line in tag_lines.kind_line_id.worklist_id.line_ids:
    #         work_line_vals.append({
    #             'name': wk_line.name,
    #             'code': wk_line.code,
    #             'result': wk_line.result,
    #             'completed': wk_line.completed,
    #         })
    #     return work_line_vals

    # def _get_deliverable_lines(self, tag_lines):
    #     """
    #
    #     @param tag_lines:
    #     @return:
    #     """
    #     deliverable_line_vals = []
    #     for deliverable_line in tag_lines.kind_line_id.deliverables_id.line_ids:
    #         deliverable_line_vals.append({
    #             'name': deliverable_line.name,
    #             'code': deliverable_line.code,
    #             'result': deliverable_line.result,
    #             'completed': deliverable_line.completed,
    #             'require_complete': deliverable_line.require_complete,
    #         })
    #     return deliverable_line_vals

    def _is_single_request(self):
        """
        Checking for this request is single request or not
        TODO: Current situation: single request can add sub-request,
              so we need to confirm how to present all request in "Ket qua xu ly"
        @return: boolean
        """
        return not self.child_ids.ids and not self.parent_id.id and self.type != 'cms'

    def _prepare_subrequest_vals(self, tag):
        """

        @param tag:
        @return:
        """

        # work_lines_vals = self._get_work_lines(tag)
        # deliverable_lines_vals = self._get_deliverable_lines(tag)

        vals = {
            'wkf_request': True,
            'is_private': tag.kind_line_id.is_private,
            'bas_from_date': max([self.bas_from_date, datetime.now().replace(microsecond=0)]),
            'parent_id': self.id,
            'type_id': tag.type_id.id if tag.type_id else self.type_id.id,
            'category_id': tag.category_id.id if tag.category_id else self.category_id.id,
            'request_text': self.request_text,
            'created_by_id': self.created_by_id.id,
            'author_id': self.author_id.id,
            'service_id': self.service_id.id,
            'name_request': self.name_request,
            'expect_work_result': self.expect_work_result,
            'stage_id': self.type_id.sub_stage_line_ids.mapped('sub_stage_ids').filtered(lambda x: x.started)[
                0].id if self.type_id.sub_stage_line_ids.mapped('sub_stage_ids').filtered(
                lambda x: x.started) else False,
            'attribute_ids': [(6, 0, self.attribute_ids.ids)],
            'attribute_value_ids': [(6, 0, self.attribute_value_ids.ids)],
            'assign_department': tag.department_id.id or tag.kind_line_id.department_id.id,
            'parent_stage_id': tag.stage_id.id,
            'default_impact': self.default_impact or False,
            'default_urgency': self.default_urgency or False,
            # 'worklist_line_ids': [(0, 0, wl_vals) for wl_vals in work_lines_vals],
            # 'deliverables_line_ids': [(0, 0, dl_vals) for dl_vals in deliverable_lines_vals],
            # 'attachment_ids': [(0, 0, at_vals) for at_vals in attachments],
            'is_request_budget': self.is_request_budget,
            # 'is_budget_advance': self.is_budget_advance if self.parent_id else False,
            'short_name': self.short_name,
            'valid_date': self.valid_date,
            'personal_responsible_id': self.personal_responsible_id.id,
            'submission_department_id': self.submission_department_id.id,
            'fund_type': self.fund_type,
            'budget_submission_reason_id': self.budget_submission_reason_id.id,
            # 'budget_lines': [(0, 0, budget_line) for budget_line in budget_lines],
            'partner_department_id': self.partner_department_id.id or False,
            's_user_id': self.s_user_id.id or False,
            'project_id': self.project_id.id or False,
            'tag_id': tag.id,  # gan tag
            # k cho sua deadline subtask sinh ra tu dong khi xac nhan task
            'bas_change_deadline': False,
            # 'method_receive_info': tag.method_receive_info,
            'type': self.type,
            'reason_id': self.reason_id.id,
            'request_password': self.request_password,
            'urgency_reason': self.urgency_reason,
            'number_of_artifacts': self.number_of_artifacts
        }
        if self.env.context.get('_create_subrequest_for_undefined_type_request', False):
            default_stage = self.env['request.stage'].search([('default_for_non_wkf', '=', True)], limit=1)
            deadline_date = self.deadline_date
            if deadline_date:
                deadline_date = deadline_date + timedelta(hours=self.env['kind.line.tag.line']._get_tz_hours_diff())
            vals.update(
                deadline_date=deadline_date,
                assign_department=self.assign_department.id,
                user_id=self.user_id.id,
                parent_stage_id=default_stage.id,
                category_id=default_stage.default_category_id.id
            )
        return vals

    def _check_attribute_values_mapped(self, tag):
        """

        @param tag: request.kind.line.tag() - workflow's line
        @return: boolean
        """
        self.ensure_one()

        """ Build attribute value to dict for request and tag
        ex: dict = {
            attribute_id: [list of attr values ids],
            ...
        }
        """
        request_attr_values_dict = self.attribute_value_ids.get_attributes()
        tag_attr_values_dict = tag.attr_value_ids.get_attributes()

        for att_id in tag_attr_values_dict:
            # If attribute is re-define in tag, we need to check whether
            # the value of attribute in request is covered by values of attribute in tag
            if (att_id in request_attr_values_dict) and (
                    request_attr_values_dict[att_id].ids[0] not in tag_attr_values_dict[att_id].ids):
                # If tag's attr values not cover request's attr value,
                # this tag is not mapped for this request
                return False
        return True

    def _create_subrequest_for_undefined_type_request(self):
        """

        @return:
        """
        vals = self.with_context(
            _create_subrequest_for_undefined_type_request=True
        )._prepare_subrequest_vals(self.env['request.kind.line.tag'])
        request = self.create(vals)
        return request

    def _get_workflow(self):
        """
        Get configured workflow for cms request
        """

        return self.env['request.kind.line'].get_workflow_by_request(self)

    def _generate_subrequest_name(self):
        """

        @return:
        """
        leafs = self.with_context(include_private=True)._get_leafs()
        named_leafs = leafs.filtered(lambda x: x.name.startswith('HS.')
                                                 or x.name.startswith('TT.')
                                                 or x.name.startswith('GV.')
                                                 or x.name.startswith('DV.')
                                                 or x.name.startswith('DA.'))
        unnamed_leafs = (leafs - named_leafs).sorted(key=lambda x: x.bas_from_date)
        next_seq = len(named_leafs.ids) + 1
        for leaf in unnamed_leafs:
            leaf.name = self.name + '.' + str(next_seq).zfill(2)
            next_seq += 1
        return unnamed_leafs

    def _next_subrequest_name_sequence(self):
        """

        @return:
        """
        root_request = self.root_request_id
        root_request.curr_request_seq += 1
        return root_request.name + '.' + str(root_request.curr_request_seq).zfill(2)

    def create_subrequests(self):
        """
        Generate sub-requests by configured workflow
        @return:
        """
        created_subrequests = self.env['request.request']
        for r in self:

            # Create all sub-requests
            # Not need to set SLA for sub-requests after created, we will update later
            created_subrequests |= r.with_context(do_not_auto_trigger_notify=True,
                                                  not_auto_set_sla=True)._create_subrequests()

            # If request don't have child, we not need to build next/prev-request graph and update SLA
            if r.child_ids.ids:
                # Update graph of all sub-requests to allow all request can do step by step
                first_step_requests, _ = r._build_request_graph()

                # Find and set all sla for all sub-requests
                r._update_sla()

                # Notify to responsibility person
                for fr in first_step_requests:
                    fr.active_request()

            if r.parent_id.id:
                # If self have parent request, we need to adjust SLA for root request
                r.parent_id._adjust_sla()

        created_subrequests |= self

        return created_subrequests

    def _create_subrequests(self, created_wkf_ids=None):
        """

        @return:
        """
        self.ensure_one()
        if created_wkf_ids is None:
            created_wkf_ids = []

        current_created_wkf_ids = created_wkf_ids.copy()

        # Get workflow line that mapped with attribute values and category
        kind_line_obj = self._get_workflow().filtered(lambda x: x.id not in current_created_wkf_ids)
        current_created_wkf_ids.extend(kind_line_obj.ids)
        tag_ids = kind_line_obj.get_workflow_lines(self.category_id, self.attribute_value_ids)

        updating_vals = {'kind_line_id': kind_line_obj.id,
                         'is_private_workflow': kind_line_obj.is_private}
        # if kind_line_obj.is_private:
        #     # Remove assignee for private workflow request
        #     # TODO: Check with BA whether we need to remove assignee for all requests that have child
        #     updating_vals.update({'user_id': False})./
        self.write(updating_vals)

        sub_requests = self

        if self.type_undefined and self.type == 'cms' and not self.parent_id.id and not tag_ids.ids:
            sub_requests |= self._create_subrequest_for_undefined_type_request()

        # for tag in tag_ids.sorted(key=lambda x: int(x.step)):
        for tag in tag_ids.sorted(key=lambda x: x.sequence):
            subrequest_values = self._prepare_subrequest_vals(tag)
            # TODO: Check with BA whether we need to create sub requests by assignee of parent in case private workflow.
            #       That will help to prevent notify to user that create root request. We just need to use
            #       self.with_user(self.user_id).create(subrequest_vals) instead of self.create(subrequest_values)
            sub_request = self.create(subrequest_values)
            sub_requests |= sub_request
            sub_requests |= sub_request._create_subrequests(current_created_wkf_ids)

        return sub_requests

    def _build_request_graph(self, prev_requests=None):
        """
        Build request graph
        We expect that all the records in self are same step
        @return:
        """

        new_prev_requests = self.env['request.request']
        first_requests = self.env['request.request']
        for r in self:
            if r.child_ids:
                current_prev_requests = prev_requests
                # grouping request by step that configured in wkf line
                child_steps = {}
                for child in r.child_ids:
                    step = int(child.tag_id.step)
                    if step in child_steps:
                        child_steps[step] |= child
                    else:
                        child_steps[step] = child

                # Set previous requests for current requests
                # Using DFS to browse all leaf requests to build the graph
                child_steps_sorted = list(child_steps.items())
                child_steps_sorted.sort(key=lambda x: x[0])
                for step, sub_requests in child_steps_sorted:
                    # always update prev_request after old prev_requests is set for current sub-request
                    fq, current_prev_requests = sub_requests._build_request_graph(current_prev_requests)
                    first_requests |= fq

                new_prev_requests |= current_prev_requests
            else:
                if prev_requests:
                    r.write({
                        'prev_request_ids': [(6, 0, prev_requests.ids)]
                    })
                else:
                    first_requests |= r
                new_prev_requests |= r

        return first_requests, new_prev_requests

    def _adjust_sla(self, exclude=False):
        self.deadline_date = max(
            [d for d in self.child_ids.filtered(lambda x: x.id != exclude).mapped('deadline_date') if d])
        if self.parent_id.id:
            self.parent_id._adjust_sla()

    # def action_push_notify(self, action):
    #     """
    #
    #     @param action: string
    #     @return:
    #     """
    #     raise NotImplementedError('Function is not implemented!')

    def check_active(self):
        self.ensure_one()
        if not self.prev_request_ids:
            return True

        for prev_request in self.prev_request_ids:
            if not prev_request.stage_id.closed or prev_request.type_validation == 'reject':
                return False

        return True

    def active_request(self):
        self.ensure_one()
        # if not self.user_id.id:
        #     raise ValidationError(f'Không thể kích hoạt công việc {self.name} khi chưa giao cho người thực hiện')
        return self.write({'active_to_noti': True})

    def _get_next_stage_route_domain(self):
        self.ensure_one()
        return [
            ('request_type_id', '=', self.type_id.id),
            ('stage_from_id', '=', self.stage_id.id),
            ('close', '=', False),
            ('start', '=', False)
        ]

    def _get_from_date(self):
        """

        @return:
        """
        self.ensure_one()

        if self.prev_request_ids.ids:
            return max([prev.deadline_date or prev.bas_from_date for prev in self.prev_request_ids])
        elif not self.bas_from_date:
            return self.create_date.replace(microsecond=0)
        return self.bas_from_date.replace(microsecond=0)

    def _update_from_date(self):
        """

        @return:
        """
        self.ensure_one()

        if self.prev_request_ids.ids:
            self.bas_from_date = max([prev.deadline_date or prev.bas_from_date for prev in self.prev_request_ids])
        elif not self.bas_from_date:
            self.bas_from_date = self.create_date.replace(microsecond=0)

    def _update_sla(self, updated_ids=None, to_update_ids=None):
        """
        Update SLA for request
        @return:
        """
        if updated_ids is None:
            updated_ids = []

        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_hour_time = timedelta(hours=diff_hour)
        default_calendar = self.env.user.company_id.resource_calendar_id
        # sla_dict = {}
        for r in self:
            if r.id in updated_ids:
                continue
            else:
                updated_ids.append(r.id)
            # Get un-cancelled child requests for sla computing
            child_requests = r.child_ids.filtered(lambda x: not x.flag_cancel or x.flag_reject)
            if r.child_ids:
                child_requests._update_sla(updated_ids, to_update_ids)
                # We must iterate list for date to remove `False` value in list
                bas_from_date = min([d for d in child_requests.mapped('bas_from_date') if d] or [r.create_date])
                deadline_date = max([d for d in child_requests.mapped('deadline_date') if d] + [r.deadline_date or r.create_date])

                # FIXME: Don't know warning time is min or max of warning time in sub-requests
                bas_warn_time = min([d for d in child_requests.mapped('bas_sla_warn_date') if d] or [r.create_date])

                r.write({
                    'bas_from_date': bas_from_date,
                    'bas_sla_warn_date': bas_warn_time,
                    'deadline_date': deadline_date,
                    # 'sla_limit_date': deadline_date,
                    # 'sla_warn_date': bas_warn_time
                })
            elif to_update_ids is None or r.id in to_update_ids:
                if r.prev_request_ids:
                    r.prev_request_ids._update_sla(updated_ids, to_update_ids)
                # r._update_from_date()
                bas_from_date = r._get_from_date()
                if self.env.context.get('update_existed_sla_wkf_request'):
                    date_deadline = (r.calendar_id or default_calendar).compute_working_day(
                        bas_from_date + diff_hour_time, to_update_ids.get(r.id, r.sla_tag_id.limit_time * 60)
                    )
                    r.write({
                        'bas_from_date': bas_from_date,
                        'deadline_date': date_deadline - diff_hour_time,
                        # 'sla_limit_date': date_deadline - diff_hour_time
                    })
                else:
                    if r.sla_tag_id.id:
                        sla_tag = r.sla_tag_id
                    else:
                        _, sla_tag, _, _ = self.env['request.sla.rule'].get_rule_by_request(r)
                    # We need to + diff_hour_time then - diff_hour_time @@
                    # Yep, this is bad code, but we don't have time to solve it in _get_deadline_date()
                    # function so we need to handle here
                    resource_calendar = sla_tag.sla_calendar_id or self.env.user.company_id.resource_calendar_id
                    if sla_tag:
                        date_deadline = sla_tag._get_deadline_date(bas_from_date + diff_hour_time, number_of_artifacts=r.number_of_artifacts)
                        date_warning = sla_tag._get_deadline_date(bas_from_date + diff_hour_time, type='warn', number_of_artifacts=r.number_of_artifacts)
                        # sla = sla_tag.limit_time * 60
                    else:
                        # We need to add diff_hour_time to sync with block if
                        date_deadline = date_warning = resource_calendar.compute_working_day(
                            bas_from_date + diff_hour_time, delta=0
                        )
                        # sla = 0
                    if r.deadline_date:
                        date_deadline = max([r.deadline_date, date_deadline])
                    if sla_tag.id or r.wkf_request:
                        val = {
                            'bas_from_date': bas_from_date,
                            'bas_sla_warn_date': date_warning - diff_hour_time,
                            # 'sla_limit_date': date_deadline - diff_hour_time,
                            'deadline_date': date_deadline - diff_hour_time,
                            # 'sla_warn_date': date_warning - diff_hour_time,
                            'sla_tag_id': sla_tag.id,
                            'calendar_id': resource_calendar.id,
                            'compute_time': sla_tag.compute_time or 'calendar'
                        }
                        if not r.deadline_date or not r._context.get('update_from_create', False):
                            val['deadline_date'] = date_deadline - diff_hour_time
                        if sla_tag and sla_tag.tag_line_id:
                            rule = self.env['generic.assign.policy.rule'].search([('sla_tag_id', '=', sla_tag.tag_line_id.id)], limit=1)
                            if rule:
                                val['performance_standard'] = rule.performance_standard
                                if rule.counter_unit_id:
                                    val['counter_unit_id'] = rule.counter_unit_id.id
                        r.write(val)
                    else:
                        r.write({
                            'bas_from_date': bas_from_date,
                        })
        return True

    def _hook_before_write(self, vals):
        """

        @param vals:
        @return:
        """
        # Update undefined request
        old_type_id = self['type_id'].id
        new_type_id = vals['type_id'] if 'type_id' in vals else False
        if new_type_id and new_type_id != old_type_id:
            vals['type_undefined'] = self.env['request.type'].search([('id', '=', new_type_id)]).undefined

    def _hook_after_write(self, vals):
        if ('partner_department_id' in vals or 's_user_id' in vals) and self.child_ids:
            for req in self.child_ids:
                req.partner_department_id = self.partner_department_id.id
                req.s_user_id = self.s_user_id.id

        if 'stage_id' in vals:
            wait_done_record = self.deadline_log_ids.filtered(lambda rec: rec.state == 'offer')
            if wait_done_record:
                if self.closed:
                    wait_done_record.state = "refuse"
                    wait_done_record.reason_reject = "Công việc đã được hoàn thành!"

                elif self.flag_reject:
                    wait_done_record.state = "refuse"
                    wait_done_record.reason_reject = "Công việc đã bị từ chối!"

                elif self.flag_cancel:
                    wait_done_record.state = "refuse"
                    wait_done_record.reason_reject = "Công việc đã bị hủy!"

        # if self.deadline_date and 'deadline_date' in vals:
        #     self._check_deadline_date_coincide_holiday_public(self.deadline_date)

    def write(self, val):
        self._hook_before_write(val)
        data = self.send_invitation_prev_request(val)
        res = super(RequestRequest, self).write(val)
        self._hook_after_write(val)
        if data:
            for rec in data:
                rec.action_invitation_next_request("prev_request")

        return res

    def send_invitation_prev_request(self, val):
        result = []
        if 'user_id' in val:
            for rec in self:
                if rec.user_id.id or rec.user_id.id == val['user_id']:
                    continue
                result.append(rec)

        return result

    def _prepare_new_request_name(self, request_type):
        """

        @param request_type:
        @return:
        """
        return self.env['ir.sequence'].sudo().next_by_code('%s.request.name' % request_type)

    def _create_update_from_type(self, r_type, vals):
        """

        @param r_type:
        @param vals:
        @return:
        """
        parent = self.search([('id', '=', vals.get('parent_id', False))])
        if not parent.id:
            # Do not generate sequence for name if request is not root
            request_type = vals.get('type', 'cms')
            vals.update(name=self._prepare_new_request_name(request_type))
        else:
            name = parent._next_subrequest_name_sequence()
            vals.update(name=name)
        if not r_type.undefined:
            if 'category_id' in vals:
                stage_start_ids = r_type.categ_line_ids.filtered(lambda y: vals['category_id'] in y.categ_ids.ids).stage_ids.filtered(lambda x: x.started)
                if stage_start_ids:
                    vals['stage_id'] = stage_start_ids[0].id
                elif 'stage_id' not in vals:
                    raise ValidationError(_('Không xác định được giai đoạn cho HS/GV/DVHT.\n'
                                            'Vui lòng liên hệ quản trị viên hệ thống để được hỗ trợ'))
        else:
            start_stage = r_type.sub_stage_line_ids.mapped('sub_stage_ids').filtered(lambda route: route.started)
            if start_stage:
                vals.update(stage_id=start_stage.ids[0])

        if 'parent_id' in vals and vals['parent_id']:
            vals['stage_id'] = r_type.sub_stage_line_ids.mapped('sub_stage_ids').filtered(lambda x: x.started)[0].id if \
                r_type.sub_stage_line_ids.mapped('sub_stage_ids').filtered(lambda x: x.started) else False
        return vals

    def action_open_wizard_update_deadline(self):
        self.ensure_one()
        return {
            'name': _('Update Deadline'),
            'type': 'ir.actions.act_window',
            'view_mode': 'form',
            'res_model': 'wizard.update.deadline',
            'no_destroy': True,
            'target': 'new',
            'view_id': self.env.ref('sz2_servicedesk_customize.wizard_update_deadline_view_form') and self.env.ref(
                'sz2_servicedesk_customize.wizard_update_deadline_view_form').id or False,
            'context': {'default_request_id': self.id, 'default_warn_date': self.bas_sla_warn_date},
        }

    def action_button_ok(self):
        self.ensure_one()
        return {'type': 'ir.actions.act_window_close'}

    def action_request_wizard_start(self):
        self.ensure_one()
        if self.partner_department_id:
            sum_rq_urgency = self.search(
                [('default_urgency', '=', '2'), ('partner_department_id', '=', self.partner_department_id.id),
                 ('create_date', '>=', datetime.today().replace(day=1, hour=0, minute=0, second=0, microsecond=0)),
                 ('create_date', '<=',
                  datetime.today().replace(day=calendar.monthrange(datetime.today().year, datetime.today().month)[-1],
                                           hour=23, minute=59, second=59, microsecond=999999))])
            sum_rq = self.search([('partner_department_id', '=', self.partner_department_id.id),
                                  ('create_date', '>=',
                                   datetime.today().replace(day=1, hour=0, minute=0, second=0, microsecond=0)),
                                  ('create_date', '<=',
                                   datetime.today().replace(
                                       day=calendar.monthrange(datetime.today().year, datetime.today().month)[-1],
                                       hour=23, minute=59, second=59, microsecond=999999))])
            if len(sum_rq) != 0:
                # warning_ids = self.env['bas.warning'].search([('department_id', '=', self.partner_department_id.id)])
                # if warning_ids and (len(sum_rq_urgency) / len(sum_rq)) > (warning_ids[0].rate / 100):
                #     return {
                #         'name': _('Warning'),
                #         'type': 'ir.actions.act_window',
                #         'view_mode': 'form',
                #         'res_model': 'bas.warning',
                #         'no_destroy': True,
                #         'res_id': warning_ids[0].id,
                #         'target': 'new',
                #         'view_id': self.env.ref(
                #             'sz2_servicedesk_customize.bas_warning_view_form_message') and self.env.ref(
                #             'sz2_servicedesk_customize.bas_warning_view_form_message').id or False,
                #         'context': {'default_request_id': self.id, 'name_only': True},
                #     }
                # else:
                return {
                    'name': _('Start'),
                    'type': 'ir.actions.act_window',
                    'view_mode': 'form',
                    'res_model': 'request.wizard.start',
                    'no_destroy': True,
                    'target': 'new',
                    'view_id': self.env.ref(
                        'sz2_servicedesk_customize.request_wizard_start_form_view') and self.env.ref(
                        'sz2_servicedesk_customize.request_wizard_start_form_view').id or False,
                    'context': {'default_request_id': self.id, 'name_only': True},
                }
            else:
                return {
                    'name': _('Start'),
                    'type': 'ir.actions.act_window',
                    'view_mode': 'form',
                    'res_model': 'request.wizard.start',
                    'no_destroy': True,
                    'target': 'new',
                    'view_id': self.env.ref('sz2_servicedesk_customize.request_wizard_start_form_view') and self.env.ref(
                        'sz2_servicedesk_customize.request_wizard_start_form_view').id or False,
                    'context': {'default_request_id': self.id, 'name_only': True},
                }
        else:
            return {
                'name': _('Start'),
                'type': 'ir.actions.act_window',
                'view_mode': 'form',
                'res_model': 'request.wizard.start',
                'no_destroy': True,
                'target': 'new',
                'view_id': self.env.ref('sz2_servicedesk_customize.request_wizard_start_form_view') and self.env.ref(
                    'sz2_servicedesk_customize.request_wizard_start_form_view').id or False,
                'context': {'default_request_id': self.id, 'name_only': True},
            }

    @post_write('stage_id')
    def _after_stage_id_changed(self, changes):
        old_stage, new_stage = changes['stage_id']
        if not old_stage.approved and not new_stage.approved and not new_stage.flag_active and not old_stage.flag_active and not new_stage.flag_cancel \
                and not old_stage.flag_cancel  and not new_stage.flag_reject and not old_stage.flag_reject:
            if self.last_route_id.id:
                self.last_route_id.hook_after_stage_change(self)

    def _check_auto_cancel(self):
        """

        @return:
        """
        return any([s == 'flag_cancel' for s in self.child_ids.filtered(lambda x: x.wkf_request).mapped('status')])

    def _action_cancel(self, cancel_stage, reason=None):
        """
        Push
        @return:
        """
        self.ensure_one()

        if self.flag_cancel or self.closed:
            return False
        self.write({'stage_id': cancel_stage.id, 'reason_cancellation': reason})
        self.deadline_log_ids.filtered(lambda x: x.state == 'offer').action_cancel()
        if not self.wkf_request and self.parent_id.id:
            # Checking for close root request if all wkf is close and don't have any additional request is pending/doing
            self.parent_id._action_auto_close_parent_request()
        self.child_ids.action_cancel(reason)
        self.additional_request_ids.action_cancel(reason)
        if self.parent_id.id:
            if self.parent_id._check_auto_cancel():
                self.parent_id.with_context(cancel_parent=True).action_cancel(reason)
            if not self.env.context.get('cancel_parent'):
                self.root_request_id._update_sla(to_update_ids=[])

        return True

    def action_cancel(self, reason=None):
        """

        @param reason: string
        @return:
        """
        cancel_stage = self.env['request.stage'].search([('flag_cancel', '=', True),
                                                         ('flag_reject', '=', False)], limit=1)
        if not cancel_stage:
            raise ValidationError(_('You have to config at least 1 stage for cancelled request'))
        for request in self:
            request._action_cancel(cancel_stage, reason)


    def get_bas_worked_time(self):
        self.ensure_one()
        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
        if (self.type_id.start_stage_id == self.stage_id) or self.closed or not self.deadline_date:
            return 0
        else:
            tz = self._context.get('tz') or 'UTC'
            # tam sua cho sla
            tz = self._context.get('tz') or 'Asia/Ho_Chi_Minh'
            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
            today = datetime.now(pytz.timezone(tz)).replace(microsecond=0, tzinfo=None)
            deadline_date = (self.deadline_date + timedelta(hours=diff_hour)).replace(microsecond=0)
            # TODO: Get tag line in sla rule
            tag_line_ids = self.get_sla_rule(self)
            if tag_line_ids:
                tag_line_ids = tag_line_ids[0].tag_line_ids.filtered(lambda l: l.default_urgency == self.default_urgency or l.default_urgency == '0')
                if tag_line_ids:
                    tag_line_id = tag_line_ids[0]
                    if tag_line_id.compute_time == 'absolute':
                        return (deadline_date - today).total_seconds()
                    else:
                        def get_hour_minute(time):
                            """convert float thanh gio va phut"""
                            res = list()
                            for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
                                res.append(int(i))
                            return res

                        # case working time
                        dict_day = {'Monday': '0', 'Tuesday': '1', 'Wednesday': '2', 'Thursday': '3', 'Friday': '4',
                                    'Saturday': '5', 'Sunday': '6'}
                        data = dict()
                        for line in tag_line_id.sla_calendar_id.attendance_ids:
                            from_time = get_hour_minute(line.hour_from)
                            to_time = get_hour_minute(line.hour_to)
                            if line.dayofweek not in data:
                                data[line.dayofweek] = (datetime(2021, 1, 1, to_time[0], to_time[1]) - datetime(2021, 1, 1, from_time[0], from_time[1])).total_seconds()
                            else:
                                data[line.dayofweek] += (datetime(2021, 1, 1, to_time[0], to_time[1]) - datetime(2021, 1, 1, from_time[0], from_time[1])).total_seconds()

                        start_date = today.date()
                        worked_time = 0
                        for i in range((self.deadline_date - today).days):
                            start_date += timedelta(days=i)
                            worked_time += data.get(dict_day[start_date.strftime('%A')], 0)

                        for line in tag_line_id.sla_calendar_id.attendance_ids.filtered(lambda l: l.dayofweek == dict_day[deadline_date.strftime('%A')]).sorted('bas_from_date'):
                            from_time = get_hour_minute(line.hour_from)
                            to_time = get_hour_minute(line.hour_to)
                            from_date = deadline_date.replace(hour=from_time[0], minute=from_time[1])
                            to_date = deadline_date.replace(hour=to_time[0], minute=to_time[1])
                            if deadline_date >= to_date:
                                worked_time += (to_date - from_date).total_seconds()
                            elif from_date <= deadline_date <= to_date:
                                worked_time += (deadline_date - from_date).total_seconds()
                                break
                        return worked_time

    def action_active(self):
        stage_active = self.env['request.stage'].search([('flag_active', '=', True)], limit=1)
        if not stage_active:
            raise ValidationError(_('Bạn phải cấu hình 1 giai đoạn Lưu trữ'))
        for request in self:
            for r in (request | request.child_ids.filtered(lambda x: not x.closed) | request.parent_id | request.parent_id.child_ids.filtered(lambda x: not x.closed)).filtered(lambda x: not x.flag_cancel):
                r.write({'stage_id': stage_active.id,
                         'old_stage_active': r.stage_id.id,
                         'bas_worked_time': r.get_bas_worked_time(),
                         })
            # request.time_remind_ids.filtered(lambda x: x.state == 'waiting_send').write({'state': 'not_send'})

    def action_continue(self):
        self.ensure_one()

        def get_hour_minute(time):
            """convert float thanh gio va phut"""
            res = list()
            for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
                res.append(int(i))
            return res

        tz = self._context.get('tz') or 'UTC'
        # tam sua cho sla
        tz = self._context.get('tz') or 'Asia/Ho_Chi_Minh'
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        today = datetime.now(pytz.timezone(tz)).replace(microsecond=0, tzinfo=None)
        request_ids = (self | self.child_ids.filtered(lambda x: not x.closed) | self.parent_id | self.parent_id.child_ids.filtered(lambda x: not x.closed)).filtered(lambda x: not x.flag_cancel)
        if request_ids:
            for request in request_ids:
                request.write({'stage_id': request.old_stage_active.id})

            parent_request_id = request_ids.filtered(lambda r: not r.parent_id)
            child_request_ids = request_ids.filtered(lambda r: r.parent_id)

            # luc nao cung phai co parent_request_id
            if parent_request_id:
                compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
                # TODO: Using mapping wkf function
                if parent_request_id.category_id:
                    if parent_request_id.attribute_value_ids:
                        tag_ids = parent_request_id.type_id.kind_line_ids.filtered(lambda l: parent_request_id.category_id.id in l.categ_line_ids.mapped('categ_ids').ids and compare(parent_request_id.attribute_ids.ids, l.attribute_ids.ids)).mapped('tag_ids').filtered(lambda l: parent_request_id.category_id.id in l.categ_ids.ids and compare(l.attr_value_ids.ids, parent_request_id.attribute_value_ids.ids))
                    else:
                        tag_ids = parent_request_id.type_id.kind_line_ids.filtered(lambda l: parent_request_id.category_id.id in l.categ_line_ids.mapped('categ_ids').ids and compare(parent_request_id.attribute_ids.ids, l.attribute_ids.ids)).mapped('tag_ids').filtered(lambda l: not l.attr_value_ids and parent_request_id.category_id.id in l.categ_ids.ids)
                else:
                    if parent_request_id.attribute_value_ids:
                        tag_ids = parent_request_id.type_id.kind_line_ids.filtered(lambda l: not l.categ_line_ids.mapped('categ_ids') and compare(parent_request_id.attribute_ids.ids, l.attribute_ids.ids)).mapped('tag_ids').filtered(lambda l: compare(l.attr_value_ids.ids, parent_request_id.attribute_value_ids.ids) and parent_request_id.category_id.id in l.categ_ids.ids)
                    else:
                        tag_ids = parent_request_id.type_id.kind_line_ids.filtered(lambda l: not l.categ_line_ids.mapped('categ_ids') and compare(parent_request_id.attribute_ids.ids, l.attribute_ids.ids)).mapped('tag_ids').filtered(lambda l: not l.attr_value_ids and parent_request_id.category_id.id in l.categ_ids.ids)

                deadline_date = False
                tag_line_ids = self.get_sla_rule(parent_request_id)
                if tag_line_ids:
                    tag_line_ids = tag_line_ids[0].tag_line_ids.filtered(lambda l: l.default_urgency == parent_request_id.default_urgency or l.default_urgency == '0')
                    if tag_line_ids:
                        tag_line_id = tag_line_ids[0]
                        time_limit = (timedelta(hours=get_hour_minute(tag_line_id.limit_time)[0], minutes=get_hour_minute(tag_line_id.limit_time)[1]) - timedelta(seconds=parent_request_id.bas_worked_time)).total_seconds()
                        deadline_date = tag_line_id._get_deadline_date(today, 'cus', time_limit, number_of_artifacts = parent_request_id.number_of_artifacts)
                        # warn_date = tag_line_id._get_deadline_date(today, type='warn')
                if not child_request_ids:
                    if not tag_ids:
                        # case k co subtask
                        if deadline_date:
                            parent_request_id.deadline_date = deadline_date - timedelta(hours=diff_hour)

                    if tag_ids and not child_request_ids:
                        # case tinh dateline dua vao subtask
                        # TODO: TaskGraph use graph
                        order_subtask = tag_ids.sorted(lambda s: int(s.step))
                        list_tag_line_id = list()
                        list_step = list()
                        sla_rule_tag_line_ids = parent_request_id.type_id.sla_rule_ids.mapped('line_ids')
                        rule_tag_line_ids = False
                        # TODO: Using mapping SLA functions
                        if parent_request_id.attribute_value_ids:
                            rule_tag_line_ids = sla_rule_tag_line_ids.filtered(lambda l: set(l.attr_value_ids.ids).issubset(parent_request_id.attribute_value_ids.ids) and parent_request_id.category_id.id in l.categ_ids.ids)
                        if not rule_tag_line_ids:
                            rule_tag_line_ids = sla_rule_tag_line_ids.filtered(lambda l: not l.attr_value_ids and parent_request_id.category_id.id in l.categ_ids.ids)
                        if rule_tag_line_ids:
                            for tag in order_subtask:
                                tag_line_ids1 = rule_tag_line_ids.filtered(lambda l: l.department_id == tag.department_id).mapped('tag_line_ids').filtered(lambda l: l.default_urgency == parent_request_id.default_urgency or l.default_urgency == '0')
                                if tag_line_ids1:
                                    if not list_step:
                                        list_tag_line_id.append([tag_line_ids1[0]])
                                        list_step.append(tag.step)
                                    else:
                                        if tag.step == list_step[-1]:
                                            list_tag_line_id[-1].append(tag_line_ids1[0])
                                        else:
                                            list_tag_line_id.append([tag_line_ids1[0]])
                                            list_step.append(tag.step)
                        start_date = today
                        deadline_date1 = False
                        for list_line in list_tag_line_id:
                            list_deadline = list()
                            for i in list_line:
                                time_limit = (timedelta(hours=get_hour_minute(i.limit_time)[0], minutes=get_hour_minute(i.limit_time)[1]) - timedelta(seconds=parent_request_id.bas_worked_time)).total_seconds()
                                deadline_date = i._get_deadline_date(start_date, 'cus', time_limit, number_of_artifacts = parent_request_id.number_of_artifacts)
                                if deadline_date:
                                    list_deadline.append(deadline_date)
                            if list_deadline:
                                start_date = max(list_deadline)
                                deadline_date1 = start_date
                                # 18h
                                a = start_date.replace(hour=18, minute=0, second=0, microsecond=0)
                                # 8h sang ngay hom sau
                                b = (start_date + timedelta(days=1)).replace(hour=8, minute=0, second=0, microsecond=0)
                                if a < start_date < b:
                                    start_date = b
                        if deadline_date1:
                            parent_request_id.deadline_date = deadline_date1 - timedelta(hours=diff_hour)

                if child_request_ids:
                    list_tag_line_id = list()
                    list_step = list()
                    data = list()
                    # TODO: TaskGraph use graph
                    for task in child_request_ids.sorted(lambda t: int(t.tag_id.step)):
                        tag_line_ids = self.get_sla_rule(task)
                        if tag_line_ids:
                            tag_line_ids = tag_line_ids[0].tag_line_ids.filtered(lambda l: l.default_urgency == task.default_urgency or l.default_urgency == '0')
                            if tag_line_ids:
                                data.append(task)
                                if not list_step:
                                    list_tag_line_id.append([tag_line_ids[0]])
                                    list_step.append(task.tag_id.step)
                                else:
                                    if task.tag_id.step == list_step[-1]:
                                        list_tag_line_id[-1].append(tag_line_ids[0])
                                    else:
                                        list_tag_line_id.append([tag_line_ids[0]])
                                        list_step.append(task.tag_id.step)
                    today = datetime.now(pytz.timezone(self._context.get('tz') or 'UTC')).replace(microsecond=0, tzinfo=None)
                    today = datetime.now(pytz.timezone(self._context.get('tz') or 'Asia/Ho_Chi_Minh')).replace(microsecond=0, tzinfo=None)
                    start_date = today
                    deadline_date1 = False
                    data_idx = -1
                    for list_line in list_tag_line_id:
                        list_deadline = list()
                        for i in list_line:
                            data_idx = data_idx + 1
                            time_limit = (timedelta(hours=get_hour_minute(i.limit_time)[0], minutes=get_hour_minute(i.limit_time)[1]) - timedelta(seconds=parent_request_id.bas_worked_time)).total_seconds()
                            deadline_date = i._get_deadline_date(start_date, 'cus', time_limit, number_of_artifacts=parent_request_id.number_of_artifacts)
                            if deadline_date:
                                data[data_idx].deadline_date = deadline_date - timedelta(hours=diff_hour)
                                list_deadline.append(deadline_date)
                        if list_deadline:
                            start_date = max(list_deadline)
                            deadline_date1 = start_date
                            # 18h
                            a = start_date.replace(hour=18, minute=0, second=0, microsecond=0)
                            # 8h sang ngay hom sau
                            b = (start_date + timedelta(days=1)).replace(hour=8, minute=0, second=0, microsecond=0)
                            if a < start_date < b:
                                start_date = b
                    if deadline_date1:
                        parent_request_id.deadline_date = deadline_date1 - timedelta(hours=diff_hour)

    @api.depends('stage_id', 'type_id', 'category_id')
    def compute_prepare_close(self):
        for r in self:
            r.prepare_close = False
            route_ids = r.type_id.categ_line_ids.filtered(lambda l: r.category_id.id in l.categ_ids.ids).mapped('route_ids').filtered(lambda route: route.close)
            # da chan tren form nen den day chi tim dc 1 route
            if route_ids:
                if r.stage_id == route_ids[0].stage_from_id:
                    r.prepare_close = True

    def _auto_close_task(self):
        # SUNM-150
        # function dong task tu dong, se chay cung luc quet noti
        today = datetime.today()
        # request_ids = self.env['request.request'].search([('deadline_date', '!=', False), ('prepare_close', '=', True)])
        # if request_ids:
        #     request_ids = request_ids.filtered(lambda r: r.deadline_date >= today and (not r.deliverables_line_ids or all(l.completed for l in r.r.deliverables_line_ids)))

    def _action_reject_root(self, reason=False):
        """
        Reject parent if all child is rejected
        @return:
        """
        if self.wkf_request and self.parent_id.id:
            # self.env['bas.push.noti'].action_push_noti('refuse', self.parent_id.id)
            return self.parent_id._action_reject_root()
        else:
            return self._action_reject(reason)

    def _check_reject_root(self) -> bool:
        """

        @return:
        """
        return not self.next_request_ids.ids

    def _action_reject(self, reason=False):
        """

        @param reason: string
        @return:
        """
        if self.closed or self.flag_reject or self.flag_cancel:
            # Not reject closed request
            return False

        reject_stage_id = self.env['request.stage'].search([('flag_reject', '=', True),
                                                            ('flag_cancel', '=', True)],
                                                           limit=1).id or False
        if not reject_stage_id:
            raise ValidationError(_('You have to configure 1 Stage Reject'))

        self.stage_id = reject_stage_id

        if self.child_ids.ids:
            self.child_ids.action_reject(reason)
        elif self._check_reject_root():
            self._action_reject_root(reason)

        if reason:
            self.write({'reason_reject': reason, 'datetime_reject': fields.datetime.now()})

        if not self.wkf_request and self.parent_id.id:
            # Checking for close root request if all wkf is close and don't have any additional request is pending/doing
            self.parent_id._action_auto_close_parent_request()

        return True

    def action_reject(self, reason=False):
        """

        @param reason:
        @return:
        """

        for request in self:
            request._action_reject(reason)

    def action_refuse(self, reason=False):
        """

        @param reason:
        @return:
        """
        return self.action_reject(reason)

    def button_refuse(self):
        self.ensure_one()
        return {
            'name': _('Refuse'),
            'type': 'ir.actions.act_window',
            'view_mode': 'form',
            'res_model': 'request.wizard.refuse',
            'no_destroy': True,
            'target': 'new',
            'view_id': self.env.ref('sz2_servicedesk_customize.request_wizard_refuse_form_view') and self.env.ref(
                'sz2_servicedesk_customize.request_wizard_refuse_form_view').id or False,
            'context': {'default_request_id': self.id},
        }

    def action_waiting_done(self, wait_done_reason='', actual_performance=0, employee_actual_complete_date=False, **kwargs):
        self.ensure_one()
        # if self.parent_id and self.parent_stage_id and not self.parent_stage_id.approved and not self.tag_id:
        stage_wd = self.env['request.stage'].search([('waiting_done', '=', True)], limit=1)
        if not stage_wd:
            raise ValidationError(_('Bạn phải cấu hình 1 stage có cờ là chờ xác nhận hoàn thành.'))

        vals = {
            'stage_id': stage_wd.id,
            'action_wait_done_datetime': datetime.now(),
            'date_before_complete': datetime.now(),
            'wait_done_user_id': self.env.user.id,
            'wait_done_datetime': datetime.now(),
            'actual_performance': actual_performance,
            'employee_actual_complete_date': employee_actual_complete_date,
        }
        if wait_done_reason:
            vals['wait_done_reason'] = wait_done_reason
        self.write(vals)

        # self.hr_rate_id = self.created_by_id.id
        return True

    def action_refuse_done(self, comment):
        self.ensure_one()
        refuse_done = self.env['request.stage'].search([('refuse_done', '=', True)], limit=1)
        if not refuse_done:
            raise ValidationError(_('Bạn phải cấu hình stage từ chối hoàn thành.'))
        self.stage_id = refuse_done.id
        self.refuse_done_reason = comment
        # Reset tiến độ về 0 khi từ chối xác nhận hoàn thành
        # self.request_progress = 0

    def action_rate_invitation_task(self):
        self.ensure_one()
        # for deliver in self.deliverables_line_ids.filtered(lambda x: x.require_complete):
        #     if not deliver.completed:
        #         raise ValidationError(_('Please update deliverable before done task.'))
        return {
            'name': 'Rate Invitation task',
            'type': 'ir.actions.act_window',
            'view_mode': 'form',
            'res_model': 'request.wizard.waiting.done',
            'no_destroy': True,
            'target': 'new',
            'view_id': self.env.ref('sz2_servicedesk_customize.request_wizard_waiting_done_form_view') and self.env.ref(
                'sz2_servicedesk_customize.request_wizard_waiting_done_form_view').id or False,
            'context': {'default_request_id': self.id, 'default_hr_rate_id': self.created_by_id.id},
        }

    def _action_rate_task(self, personal_attitude="0", quality_of_work="0", comment='', comment_attitude='',
                          progress_rate='', user_id=False, department=False):
        """

        @param personal_attitude:
        @param quality_of_work:
        @param comment:
        @param comment_attitude:
        @param progress_rate:
        @param user_id:
        @param department: TODO: we just declare this param due to old logic, still don't know what need to do with it
        @return:
        """
        self.write({
            'personal_attitude': personal_attitude,
            'quality_of_work': quality_of_work,
            'comment': comment,
            'comment_attitude': comment_attitude,
            'progress_rate': progress_rate,
            'hr_rate_id': user_id or self.env.user.id,
        })

    def action_rate_task(self, personal_attitude="0", quality_of_work="0", comment='', comment_attitude='',
                         progress_rate='', user_id=False, department=False):
        """

        @return:
        """
        for r in self:
            r._action_rate_task(
                personal_attitude,
                quality_of_work,
                comment,
                comment_attitude,
                progress_rate,
                user_id,
                department,
            )
        return True

    def button_rate_task(self):
        self.ensure_one()
        return {
            'name': 'Rate task',
            'type': 'ir.actions.act_window',
            'view_mode': 'form',
            'res_model': 'request.wizard.rate.task',
            'no_destroy': True,
            'target': 'new',
            'view_id': self.env.ref('sz2_servicedesk_customize.request_wizard_rate_task_form_view') and self.env.ref(
                'sz2_servicedesk_customize.request_wizard_rate_task_form_view').id or False,
            'context': {'default_request_id': self.id},
        }

    def action_print(self):
        self.ensure_one()
        wizard_pheduyet_obj = self.env['wizard.pheduyet']
        data = wizard_pheduyet_obj.get_data(self.id)
        report_name = 'Phiếu trình ' + (self.name or '') + '.docx'
        report = wizard_pheduyet_obj.create({'data': data, 'file_name': report_name})
        return {
            'type': 'ir_actions_z_download_report',
            'data': {'model': 'wizard.pheduyet',
                     'options': {},
                     'output_format': report_name,
                     'financial_id': report.id,
                     }
        }

    def _send_default_notification_started(self, event):
        partner_ids = []
        if self.sudo().s_user_id:
            partner_ids.append(self.sudo().s_user_id.mapped('partner_id'))
        if self.sudo().user_id:
            partner_ids.append(self.sudo().user_id.mapped('partner_id'))
        self._send_default_notification__send(
            'sz2_servicedesk_customize.message_request_start__user_id',
            partner_ids,
            event,
            lazy_subject=lambda self: _(
                "Request %s successfully started!") % self.name,
        )

    def handle_request_event(self, event):
        if event.event_type_id.code == 'started':
            self._send_default_notification_started(event)
        return super(RequestRequest, self).handle_request_event(event)

    # validate tổng giá trị ngân sách có vượt quá điều kiện WF
    # @api.constrains('total_budget_amount')
    # def check_total_budget_amount(self):
    #     for r in self:
    #         if r.total_budget_amount and r.attribute_value_ids and r.attribute_value_ids.condition_value_lines:
    #             validate_flag = True
    #             for line in r.attribute_value_ids.condition_value_lines:
    #                 if line.condition == 'eq' and r.total_budget_amount != line.condition_value:
    #                     validate_flag = False
    #                 if line.condition == 'lt' and r.total_budget_amount >= line.condition_value:
    #                     validate_flag = False
    #                 if line.condition == 'lt_or_eq' and r.total_budget_amount > line.condition_value:
    #                     validate_flag = False
    #                 if line.condition == 'gt' and r.total_budget_amount <= line.condition_value:
    #                     validate_flag = False
    #                 if line.condition == 'gt_or_eq' and r.total_budget_amount < line.condition_value:
    #                     validate_flag = False
    #             if validate_flag == False:
    #                 raise ValidationError(_("Tổng tiền ngân sách đang sai giá trị cho phép theo Giá trị thuộc tính của WF!"))
    #         if r.total_budget_amount and r.parent_id:
    #             if r.total_budget_amount > r.parent_id.total_budget_amount:
    #                 raise ValidationError(_("Tổng tiền ngân sách phê duyệt đang vượt quá giá trị trình ngân sách trên hồ sơ cha!"))

    def get_request_type_value(self):
        self.ensure_one()
        if self.type == 'cms':
            return 'Hồ sơ'
        elif self.type == 'task':
            return 'Giao việc'
        elif self.type == 'service_desk':
            return 'Dịch vụ hỗ trợ'
        else:
            return ''

    def get_request_type_value_add_string(self):
        self.ensure_one()
        if self._is_additional_request():
            root_request_id = self.root_request_id
            if root_request_id:
                if root_request_id.type == 'cms':
                    return 'Hồ sơ'
                elif root_request_id.type == 'task':
                    return 'Công việc'
                elif root_request_id.type == 'service_desk':
                    return 'Dịch vụ hỗ trợ'
                else:
                    return ''
        if self.type == 'cms':
            return 'Hồ sơ'
        elif self.type == 'task':
            return 'Công việc'
        elif self.type == 'service_desk':
            return 'Dịch vụ hỗ trợ'
        else:
            return ''

    def get_request_type_value_add_string_body(self):
        self.ensure_one()
        return 'Công việc'

    def get_special_string_by_request_type(self):
        self.ensure_one()
        if self._is_additional_request():
            root_request_id = self.root_request_id
            if root_request_id:
                if root_request_id.type == 'cms':
                    return 'trình'
                elif root_request_id.type == 'task':
                    return 'yêu cầu'
                elif root_request_id.type == 'service_desk':
                    return 'yêu cầu'
                else:
                    return ''
        if self.type == 'cms':
            return 'trình'
        elif self.type == 'task':
            return 'yêu cầu'
        elif self.type == 'service_desk':
            return 'yêu cầu'
        else:
            return ''

    def _send_invitation_rating_for_parent_request(self):
        return
        if self.child_ids and self.closed:
            exist_not_done_request = self.child_ids.filtered(lambda rec: not rec.closed)
            if not exist_not_done_request:
                wizard_id = self.env['request.wizard.waiting.done'].create({
                    'request_id': self.id,
                    'hr_rate_id': self.created_by_id.id,
                })
                wizard_id.action_confirm()
                # self.env['bas.push.noti'].action_push_noti('invitation', self.id)

    def action_invitation_next_request(self, type, reason=False, done_reason=False, done_datetime=False, done_user_id=False):
        return 
        if type == 'next_request':
            requests = self.next_request_ids
        else:
            requests = self.prev_request_ids.filtered(lambda rec: rec.closed)

        if requests:
            for rec in requests:
                if type == 'next_request':
                    if not rec.user_id:
                        continue

                    request_id = self.id
                    hr_rate_id = rec.user_id.id
                else:
                    if rec.quality_of_work == '0':
                        request_id = rec.id
                        hr_rate_id = self.user_id.id
                    else:
                        continue

                wizard_id = self.env['request.wizard.waiting.done'].create({
                    'request_id': request_id,
                    'hr_rate_id': hr_rate_id,
                })
                wizard_id.action_confirm()
                # self.env['bas.push.noti'].action_push_noti('invitation', request_id)

        if type == 'next_request':
            vals = {
                'time_rate': datetime.now(),
                'reason_validation': reason,
                'done_reason': done_reason,
                'done_datetime': done_datetime,
                'done_user_id': done_user_id,
            }
            if self.type != 'cms':
                vals['hr_rate_id'] = self.s_user_id.id if self.s_user_id else self.created_by_id.id

            self.write(vals)

        if self.parent_id:
            self.root_request_id._send_invitation_rating_for_parent_request()

        return {'type': 'ir.actions.act_window_close'}

    def _check_request_security(self, actions=None):
        """
        @Abstract function
        we will implement security in module
        @param actions:
        @return:
        """
        return True

    def action_reassign(self, user_id, request_ids, comment, assign_department, *args, **kwargs):
        """

        @param user_id:
        @param request_ids:
        @param comment:
        @param assign_department:
        @param args:
        @param kwargs:
        @return:
        """
        if isinstance(request_ids, int):
            request_ids = [request_ids]
        request = self.env['request.request'].search([('id', 'in', request_ids)])
        if not request:
            raise MissingError('Không tìm thấy công việc!')

        request._check_request_security('action_reassign')

        user_reassign = self.env['res.users'].sudo().search([('id', '=', user_id)], limit=1)
        if not user_reassign:
            raise ValidationError('Không có thông tin người phân công!')

        if user_id in request.user_id.ids:
            raise ValidationError('Không được phân công lại cho người đang được phân công!')

        if assign_department:
            department_reassign = self.env['hr.department'].sudo().search([('id', '=', assign_department)], limit=1)
            if not department_reassign:
                raise ValidationError('Không có thông tin phòng ban phân công!')

        wizard_obj = self.env['generic.wizard.assign']
        # model = self.env['ir.model'].sudo().search(
        #     [('model', '=', 'request.request')])
        # assign_model = model.sudo().assignment_model_ids
        # assign_model_id = assign_model.id
        wizard_id = wizard_obj.sudo().create({
            'assign_model': 'request.request',
            'assign_user_id': user_id,
            'assign_comment': comment,
            'assign_type': 'user',
            # 'assign_model_id': assign_model_id
        })
        wizard_id.with_context(default_assign_object_ids=request.ids,
                               default_assign_model='request.request',
                               default_department_reasign=assign_department).do_assign()
        
        # Reset tiến độ về 0 khi phân công lại cho người khác
        request.write({'request_progress': 0})
        
        for req in request:
            if req.public:
                req.public = False
            if not req.active_to_noti:
                continue

            self.env['bas.push.noti'].action_push_noti('reassign', req.id)
            res_id = self.env['request.assignment'].search([('request_id', '=', req.id)], order='create_date desc',
                                                           limit=1).id
            self.env['bas.push.noti'].action_push_noti('noti_old_assignee', res_id)

        return request.ids

    # Phân công lại
    def action_reasign(self, user_id, request_ids, comment, assign_department, *args, **kwargs):
        try:
            self.action_reassign(user_id, request_ids, comment, assign_department, *args, **kwargs)

        except Exception as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'reason': e
            }

        return_data = {
            'RESULT': 'SUCCESS',
            'MESSAGE': _('Phân công thành công!'),
        }
        return return_data

    # api đề xuất thay đổi deadline
    @api.model
    def action_offer_change_deadline(self, request_id, deadline_date, reason=False):
        """

        @param request_id:
        @param deadline_date:
        @param reason:
        @return:
        """
        request = self.search([('id', '=', request_id)])
        if not request:
            raise MissingError("Không tìm thấy công việc với ID: %s" % request_id)

        return request.offer_change_deadline(deadline_date=deadline_date, reason=reason)

    def offer_change_deadline(self, deadline_date, reason=False):
        """

        @param deadline_date:
        @param reason:
        @return:
        """
        self.ensure_one()
        create_uid = self.create_uid.id
        assigned_id = self.s_user_id.id

        wait_offer_id = self.env['deadline.log'].search([('request_id', '=', self.id)]).filtered(
            lambda rec: rec.state == 'offer')

        if wait_offer_id:
            raise ValidationError(
                "Không thể điều chỉnh Deadline do công việc này đang có một đề xuất điều chỉnh Deadline chưa được phê duyệt!")

        if isinstance(deadline_date, str):
            convert_deadline_date = datetime.strptime(deadline_date, '%Y-%m-%d %H:%M:%S')
        elif isinstance(deadline_date, datetime):
            convert_deadline_date = deadline_date
        else:
            raise ValidationError("Định dạng Deadline không đúng!")

        # Noted: We not need to to avoid user adjust deadline to the past, that's confirmed by BA Yenvt!
        # if convert_deadline_date < datetime.now():
        #     raise ValidationError("Bạn không được điều chỉnh deadline về thời gian trong quá khứ")
        if self.bas_from_date and self.bas_from_date > convert_deadline_date:
            raise ValidationError("Bạn không được điều chỉnh deadline nhỏ hơn thời gian dự kiến bắt đầu của công việc!")
        if convert_deadline_date < datetime.now():
            raise ValidationError("Bạn không được điều chỉnh deadline nhỏ hơn thời gian hiện tại!")
        old_date = self.deadline_date

        val = {
            'request_id': self.id,
            'old_deadline_date': old_date,
            'deadline_date': convert_deadline_date,
            'user_id': self.env.user.id,
            'name': reason,
            'recommend_date': datetime.now()
        }
        log = self.env['deadline.log'].create(val)

        if create_uid == log.create_uid.id or assigned_id == log.create_uid.id:
            log.action_approve()
            self.env['bas.push.noti'].action_push_noti('change_deadline', log.id)
            return {
                "MESSAGE": "Điều chỉnh SLA thành công"
            }

        self.env['bas.push.noti'].action_push_noti('change_sla', log.id)
        return {
            "MESSAGE": "Đề xuất điều chỉnh SLA thành công"
        }

    def get_sla_format(self, sla=False):
        minute = int(sla % 60)

        sla_convert = '{}h{}'.format(math.floor(sla / 60), minute)
        return sla_convert

    def case_create_request(self):
        return self.env.user.id == self.create_uid.id

    def case_create_for_other(self):
        return self.env.user.id == self.s_user_id.id

    def get_list_button(self):
        res = []

        if self.case_create_request() or self.case_create_for_other():
            res = ['approve', 'refuse']

        return res

    def get_wait_approve_offer(self):
        wait_done_record = self.deadline_log_ids.filtered(lambda rec: rec.state == 'offer')
        if wait_done_record:
            return True
        return False

    @api.model
    def gel_offer_change_sla_list(self):
        domain = [('request_id', '=', self.id)]
        offer_list = self.env['deadline.log'].search(domain, order='recommend_date DESC')

        data = []
        for rec in offer_list:
            user_id = {
                "id": rec.user_id.id,
                "name": rec.user_id.name,
                "position": {
                    'id': rec.user_id.employee_id.job_id.id or 0,
                    'name': rec.user_id.employee_id.job_id.name or ''
                },
                "avatar": rec.user_id.get_avatar_url() or ''
            }
            app_user_id = {
                "id": rec.app_user_id.id,
                "name": rec.app_user_id.name,
                "position": {
                    'id': rec.app_user_id.employee_id.job_id.id or 0,
                    'name': rec.app_user_id.employee_id.job_id.name or ''
                },
                "avatar": rec.app_user_id.get_avatar_url() or ''
            }
            state = {
                "code": rec.state,
                "name": dict(rec._fields['state'].selection).get(rec.state),
            }

            res = {
                "id": rec.id,
                "recommend_date": rec.recommend_date,
                "user_id": user_id,
                "app_user_id": app_user_id,
                "old_deadline_date": rec.old_deadline_date,
                "request_sla": rec.request_id.get_sla_format(rec.request_sla),
                "deadline_date": rec.deadline_date,
                "recommend_sla": rec.request_id.get_sla_format(rec.recommend_sla),
                "name": rec.name,
                "reason_reject": rec.reason_reject,
                "state": state,
                "button": rec.request_id.get_list_button() if rec.state == 'offer' else []
            }
            data.append(res)

        return data

    def _get_affected_request(self):
        affected_requests = self.env['request.request']
        for r in self:
            affected_requests |= r.next_request_ids
            affected_requests |= r.next_request_ids._get_affected_request()
        return affected_requests

    def _correct_sla_for_affected_request(self):
        """

        @return:
        """
        to_update_requests = self._get_affected_request()
        self.root_request_id.with_context(update_existed_sla_wkf_request=True)._update_sla(
            to_update_ids={r.id: r.bas_limit_time for r in to_update_requests}
        )

    def action_confirm_offer(self, offer_id, reason, type):
        """
        Take an action with proposed deadline changes
        :param offer_id:
        :param reason:
        :param type:
        :return:
        """
        offer = self.env['deadline.log'].search([('id', '=', offer_id), ('state', '=', 'offer')])

        if not offer:
            raise ValidationError("Không tìm thấy đề xuất thay đổi deadline phù hợp!")

        if type == "approve":
            offer.action_approve()
            self.env['bas.push.noti'].action_push_noti('confirm_sla', offer_id)
            return {
                "MESSAGE": "Thay đổi SLA thành công!"
            }
        elif type == 'refuse':
            offer.action_refuse(reason)
            self.env['bas.push.noti'].action_push_noti('refuse_sla', offer_id)
            return {
                "MESSAGE": "Từ chối thay đổi SLA thành công"
            }
        else:
            raise ValidationError("Không tìm thấy hành động phù hợp cho đề xuất thay đổi deadline này!")

    def check_is_last_private_request(self):
        """
        Check whether request is last request in workflow private or not
        @return: boolean
        """
        self.ensure_one()
        if self.parent_id.is_private_workflow and self.wkf_request:
            next_parents = self.next_request_ids.mapped('parent_id')
            if self.parent_id.id not in next_parents.ids:
                return True
        return False

    def get_deadline_date_email(self):
        if self.deadline_date:
            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
            deadline_date = (self.deadline_date + timedelta(hours=diff_hour)).strftime('%Y-%m-%d %H:%M')
            return deadline_date
        else:
            return ''
