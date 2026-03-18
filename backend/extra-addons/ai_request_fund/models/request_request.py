# Created by trananhdung on 23/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression
from odoo.addons.generic_mixin import pre_write, post_write
from odoo.tools import float_is_zero
import logging

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    # _allow_fields_update = ['type_id', 'category_id', 'attribute_ids', 'attribute_value_ids', 'default_impact', 'default_urgency',
    #                         'short_name', 'name_request', 'request_text', 'partner_name', 'contract_department_sign',
    #                         'contract_department_sign', 'fund_reason', 'fund_reason_id', 'note', 'type_undefined']

    def _allow_fields_update(self):
        res = super(RequestRequest, self)._allow_fields_update()
        allow_fields_update = ['type_id', 'category_id', 'attribute_ids', 'attribute_value_ids', 'default_impact',
                               'default_urgency',
                               'short_name', 'name_request', 'request_text', 'partner_name', 'contract_department_sign',
                               'contract_department_sign', 'fund_reason', 'fund_reason_id', 'note', 'type_undefined']
        res.extend(allow_fields_update)
        return res

    fund_id = fields.Many2one(comodel_name='request.fund', readonly=1, copy=False)
    related_fund_id = fields.Many2one(comodel_name='request.fund', string=_('Fund'), readonly=1, copy=False)
    fund_reason = fields.Char(string=_('Fund Reason'), related='fund_reason_id.name')
    fund_reason_id = fields.Many2one(comodel_name='budget.submission.reason', string='Fund Reason', copy=False)
    fund_line_ids = fields.One2many(comodel_name='request.fund.line', inverse_name='request_id',
                                    readonly=1, string=_('Fund Details'), copy=False)
    is_fund_request = fields.Boolean(default=False, string=_('is Fund Request'), compute='_compute_is_fund_request')
    has_fund_advance = fields.Boolean(compute='_compute_has_fund_advance', store=True, readonly=True)
    amount_request_fund_advance = fields.Float(compute='_compute_has_fund_advance', store=True, readonly=True)
    total_budget_amount = fields.Float(string=_('Total Budget Amount'), digits='Product Price',
                                       compute='compute_fund_amount', store=True)
    total_advance_amount = fields.Float(string=_('Total Advance Amount'), digits='Product Price',
                                        compute='compute_fund_amount', store=True)
    # total_residual_amount = fields.Float(string=_('Total Residual Amount'), digits='Product Price',
    #                                      compute='compute_fund_amount', store=True)
    bypass_rejection = fields.Boolean(string=_('Bypass Rejection'), default=False)
    is_fund_advance_approval = fields.Boolean(string=_('for Fund Advance Approval'), default=False)
    related_fund_request_id = fields.Many2one('request.request', compute='_compute_related_fund_request_id')

    def _compute_related_fund_request_id(self):
        for rec in self:
            root_request_id = rec.root_request_id
            origin_request_id = rec.related_fund_id.origin_request_id

            if root_request_id == origin_request_id:
                rec.related_fund_request_id = False
            else:
                rec.related_fund_request_id = origin_request_id

    def _compute_is_fund_request(self):
        for r in self:
            r.is_fund_request = bool(r.related_fund_id.id)

    @api.depends('fund_line_ids', 'fund_line_ids.type', 'fund_line_ids.state', 'root_request_id')
    def _compute_has_fund_advance(self):
        for r in self:
            r.has_fund_advance = any([t == 'advance' for t in r.root_request_id.fund_line_ids.filtered(lambda l: l.state != 'cancel').mapped('type')])
            r.amount_request_fund_advance = sum(r.fund_line_ids.filtered(lambda l: l.type == 'advance' and not l.excluded and l.state != 'cancel').mapped('amount'))

    @api.depends('fund_line_ids.amount', 'fund_line_ids.type', 'related_fund_id')
    def compute_fund_amount(self):
        """

        @return:
        """
        for r in self:
            if r.related_fund_id:
                total_budget_amount = 0
                total_advance_amount = 0
                for line in r.related_fund_id.line_ids.filtered(lambda x: x.state != 'cancel' and (x.state != 'new' or x.request_id.id == r.id) and not x.excluded):
                    total_budget_amount += line.amount if line.type == 'fund' else 0
                    total_advance_amount += line.amount if line.type != 'fund' else 0
                r.total_budget_amount = total_budget_amount
                r.total_advance_amount = total_advance_amount
                # r.total_residual_amount = total_budget_amount - total_advance_amount

    def update_data(self, request_id, data):
        """
        Override from ai_masterdata_importer
        @param request_id:
        @param data:
        @return:
        """
        res = super(RequestRequest, self).update_data(request_id, data)
        self.env['request.fund'].action_update(request_id, data.get('fund_lines', []))
        return res

    def get_root(self):
        """

        @return:
        """
        if self.parent_id.id:
            return self.parent_id.get_root()
        else:
            return self

    def _get_subtask_info(self, key, group_subtasks):
        """

        @param key:
        @param group_subtasks:
        @return:
        """

        if key == -1:
            return {
                "department_name": "Trình Hồ sơ tạm ứng",
                "department_id": -1,
                "org_level": False,
                "org_level_4": '',
                "subtask": group_subtasks[key]
            }
        else:
            return super(RequestRequest, self)._get_subtask_info(key, group_subtasks)

    def _is_additional_request(self):
        if self.is_fund_advance_approval:
            return False
        return super(RequestRequest, self)._is_additional_request()

    # def _check_group_department(self, department_id, dict_children, subtask):
    #     """
    #
    #     @param department_id:
    #     @param dict_children:
    #     @param subtask:
    #     @param local:
    #     @return:
    #     """
    #     if subtask.is_fund_advance_approval:
    #         if -1 in dict_children:
    #             dict_children[-1].append(self._children_response(subtask))
    #         else:
    #             dict_children[-1] = [self._children_response(subtask)]
    #             dict_children.move_to_end(-1, False)  # move fund advance to first
    #         return dict_children
    #
    #     return super(RequestRequest, self)._check_group_department(department_id, dict_children, subtask)

    def _prepare_vals_for_update(self, data):
        """

        @param data: dict from frontend
        @return:
        """
        vals = super(RequestRequest, self)._prepare_vals_for_update(data)
        return vals

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        """
        Override from sz2_mobile_app_api/models/request_request.py
        Process fund information:
        frontend need to send fund info like:
        'fund_info': [{
            'fund_center_id': int           // ID fund center - Đơn vị nhận ngân sách
            'commitment_group_id': int      // ID commitment group - Nhóm phí
            'commitment_department_id': int // ID phòng ban - Đơn vị chịu phí
            'amount_fund': float            // Số tiền ngân sách
            'amount_advance': float         // Số tiền tạm tứng
        },
        ...
        ]
        @param api_vals:
        @param author_department:
        @return:
        """

        vals = super(RequestRequest, self)._prepare_request_vals_from_api(api_vals, author_department)
        vals.update(
            note=api_vals.get('note', ''),
            partner_name=api_vals.get('partner_name', False),
            contract_department_sign=api_vals.get('contract_department_sign', False)
        )
        fund_info = api_vals.get('fund_lines')
        if fund_info:
            related_fund = self.env['request.fund'].search([('id', '=', api_vals.get('related_fund_id', -1))], limit=1)
            request_fund, fund_lines = related_fund.action_create_info(fund_info)
            vals.update(fund_id=request_fund.id,
                        related_fund_id=request_fund.id,
                        fund_line_ids=[(6, 0, fund_lines.ids)],
                        # fund_reason=api_vals.get('fund_reason', False),
                        fund_reason_id=api_vals.get('fund_reason_id', False))
        return vals

    def _prepare_subrequest_vals(self, tag):
        """
        Update related fund for sub request generated by wkf
        @param tag:
        @return:
        """
        vals = super(RequestRequest, self)._prepare_subrequest_vals(tag)
        vals.update(related_fund_id=self.related_fund_id.id,
                    fund_reason_id=self.fund_reason_id.id,
                    partner_name=self.partner_name,
                    contract_department_sign=self.contract_department_sign,
                    is_fund_advance_approval=self.is_fund_advance_approval,
                    note=self.note)
        return vals

    def _update_fund_info(self):
        """

        @return:
        """
        self.ensure_one()
        if self.fund_id.id:
            if not self.fund_id.origin_request_id.id:
                _logger.info('REQUEST FUND: Update Fund Info')
                to_update_vals = {
                    'name': self.name,
                    'code': self.name,
                    'origin_request_id': self.id
                }
                self.fund_id.write(to_update_vals)

    def _update_fund_attribute(self):
        """
        Correct attribute value for fund request
        @return:
        """
        self.ensure_one()
        _logger.info('REQUEST FUND: Update Fund Request Attributes')
        to_remove = []
        to_add = []
        if self.fund_line_ids.ids:
            fund_attribute = self.attribute_ids.filtered(lambda x: x.is_fund)
            if not fund_attribute.id:
                fund_attribute = self.env['bas.attribute'].search([('is_fund', '=', True)], limit=1)
                if fund_attribute.id:
                    self.write({'attribute_ids': [(4, fund_attribute.id)]})
            if fund_attribute.id:
                fund_attribute_value = fund_attribute.get_attribute_value_by_number(
                    sum(self.related_fund_id.line_ids.filtered(lambda x: x.type == 'fund' and x.state != 'cancel' and not x.excluded).mapped('amount'))
                )
                if fund_attribute_value.id:
                    for vid in self.attribute_value_ids.ids:
                        if vid in fund_attribute.line_ids.mapped('attribute_value_id').ids:
                            to_remove.append(vid)
                    to_add.append(fund_attribute_value.id)

        if self.get_root().has_fund_advance and self.category_id.fund_advance_approval:
            fund_advance_attribute = self.attribute_ids.filtered(lambda x: x.is_fund_advance)
            if not fund_advance_attribute:
                fund_advance_attribute = self.env['bas.attribute'].search([('is_fund_advance', '=', True)], limit=1)
                if fund_advance_attribute:
                    self.write({'attribute_ids': [(4, fund_advance_attribute.id)]})
            if fund_advance_attribute:
                fund_advance_attribute_value = fund_advance_attribute.get_attribute_value_by_number(
                    sum(self.get_root().fund_line_ids.filtered(lambda x: x.type == 'advance' and x.state != 'cancel' and not x.excluded).mapped('amount'))
                )
                if fund_advance_attribute_value.id:
                    for vid in self.attribute_value_ids.ids:
                        if vid in fund_advance_attribute.line_ids.mapped('attribute_value_id').ids:
                            to_remove.append(vid)
                    to_add.append(fund_advance_attribute_value.id)
        if to_remove:
            self.write({
                'attribute_value_ids': [(3, att_value_id) for att_value_id in to_remove]
            })
        if to_add:
            self.write({
                'attribute_value_ids': [(4, att_value_id) for att_value_id in to_add]
            })

    def create_subrequests(self):
        """
        Override function from 3s
        Send context
        @return:
        """
        res = super(RequestRequest, self.with_context(auto_create_sub_request=True)).create_subrequests()
        return res

    @api.model
    def create(self, vals):
        """
        Update fund code for request
        @param vals: dict
        @return:
        """
        request = super(RequestRequest, self).create(vals)
        if not self.env.context.get('auto_create_sub_request', False):
            request._update_fund_info()
            request._update_fund_attribute()
        return request

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(RequestRequest, self).write(vals)
        if not self.env.context.get('auto_create_sub_request', False) and\
                'fund_line_ids' in vals and not self.child_ids.ids:
            for request in self:
                request._update_fund_attribute()
        return res

    def _prepare_fund_advance_request(self):
        """
        Prepare vals for fund advance request
        @return:
        """

        fund_advance_category = self.env['request.category'].search([('fund_advance_approval', '=', True)], limit=1)
        if not fund_advance_category.id:
            raise ValidationError(_('Cannot create fund advance request. '
                                    'Please config a category for fund advance request first'))

        attributes = self.attribute_ids
        attribute_values = self.attribute_value_ids

        attachments = []
        for att in self.attachment_ids:
            val_att = {
                'name': att.name,
                'datas': att.datas,
                'res_model': 'request.request',
                'res_id': self.id,
                'type': 'binary',
                'store_fname': att.store_fname,
            }
            attachments.append(val_att)

        return {
            'parent_id': self.id,
            'name_request': fund_advance_category.name,
            'related_fund_id': self.related_fund_id.id,
            'fund_reason_id': self.fund_reason_id.id,
            'category_id': fund_advance_category.id,
            # 'deadline_date': False,
            'assign_department': self.assign_department.id,
            'attribute_ids': [(6, 0, attributes.ids)],
            'attribute_value_ids': [(6, 0, attribute_values.ids)],
            # 'project_task_timesheet_ids': False,
            'bas_from_date': self.bas_from_date,
            'is_fund_advance_approval': True,
            'attachment_ids': [(0, 0, at_vals) for at_vals in attachments]
        }

    def _check_for_create_fund_advance_request(self):
        return not (float_is_zero(self.amount_request_fund_advance, precision_digits=2) or
                    self.category_id.fund_advance_approval or self.wkf_request or self.parent_id.id)

    def _create_fund_advance_request(self):
        """

        @return:
        """
        self.ensure_one()
        _logger.info('REQUEST FUND: Check whether need to create advance fund request')
        if not self._check_for_create_fund_advance_request():
            _logger.info('REQUEST FUND: Not need to create fund advance request')
            return

        _logger.info('REQUEST FUND: Start to create advance fund request')

        # TODO: get attribute value for fund advance attribute

        default_vals = self._prepare_fund_advance_request()
        request = self.with_context(not_push_notify=True).copy(default=default_vals)
        _logger.info('REQUEST FUND: Check workflow for fund advance request')
        workflow = request._get_workflow()

        if not workflow:
            _logger.info('REQUEST FUND: Not found workflow for fund advance request')
            assignment_code = request._get_assignment_code()
            if assignment_code:
                request.user_id = assignment_code.employee_id.user_id.id
            request.active_request()

        if workflow:
            _logger.info('REQUEST FUND: Generate fund requests by workflow')
            request.with_context(force_do_action=True).start_request(request.env.user, request.ids)
            _logger.info('REQUEST FUND: Generate fund requests by workflow - DONE')

        return request

    def _check_notify_start(self):
        """
        Not noti when start Fund advance request
        @return:
        """
        return super(RequestRequest, self)._check_notify_start() and not self.category_id.fund_advance_approval

    # def _action_start(self):
    #     """
    #
    #     @return:
    #     """
    #     self.fund_line_ids.filtered(lambda x: x.type == 'fund').action_confirm()
    #     self.fund_line_ids.filtered(lambda x: x.type == 'advance').action_confirm()
    #     res = super(RequestRequest, self)._action_start()
    #     self._create_fund_advance_request()
    #     return res

    def _action_start(self):
        """
        Start requests
        Wizard should call this function to start any request
        @return:
        """

        self.fund_line_ids.filtered(lambda x: x.type == 'fund').action_confirm()
        self.fund_line_ids.filtered(lambda x: x.type == 'advance').action_confirm()

        if self.env.context.get('check_deadline', False) and not self.env.context.get('auto_start_request_when_creating', False):
            if not self.bas_limit_time:
                raise ValidationError('Không thể tiếp nhận công việc khi chưa có deadline!')

        if not self.env.context.get('force_start_parent', False):
            wkf = self._get_workflow()
            tag_ids = wkf.get_workflow_lines(self.category_id, self.attribute_value_ids)

            if not self.project_management_id:
                if not tag_ids:
                    if not self.user_id:
                        if self.kind_line_id:
                            raise ValidationError(
                                _("Công việc %s đã map được với luồng quy trình %s, tuy nhiên chưa map được với giá trị thuộc tính trong các bước của luồng quy trình nên chưa xác định được người thực hiện. Vui lòng liên hệ quản trị viên kiểm tra lại cấu hình luồng quy trình.") % (self.category_id.name, self.kind_line_id.code))
                        raise ValidationError(
                            _("Bạn phải nhập người thực hiện trước khi bắt đầu công việc %s!") % self.category_id.name)
                    if not self.assign_department:
                        raise ValidationError(
                            _("Bạn phải nhập phòng ban thực hiện trước khi bắt đầu công việc %s!") % self.category_id.name)

            if self.prev_request_ids.ids and any(
                    [(not rq.closed or rq.type_validation == 'reject') and not rq.bypass_rejection for rq in self.prev_request_ids]):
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

        self.bas_change_deadline = False
        if self.public:
            self.public = False
        # self.time_remind_ids.filtered(lambda x: x.state == 'waiting_send').write({'state': 'not_send'})
        # self.trigger_event('started')

        self._create_fund_advance_request()

    def _action_reject_root(self, reason=False):
        """
        Prevent reject root request if fund advance request is reject
        @param reason:
        @return:
        """
        if not self.is_fund_advance_approval:
            return super(RequestRequest, self)._action_reject_root(reason)
        if self.category_id.fund_advance_approval:
            return self._action_reject(reason)
        else:
            return self.parent_id._action_reject_root(reason)

    def _action_reject(self, reason=False):
        """

        @param reason:
        @return:
        """
        res = super(RequestRequest, self)._action_reject(reason)
        self._action_cancel_fund()
        return res

    def test_create_fund_advance_request(self):
        """

        @return:
        """
        request = self._create_fund_advance_request()
        return {
            'type': 'ir.actions.act_window',
            'res_model': self._name,
            'res_id': request.id,
            'view_mode': 'form',
            'target': 'current'
        }

    def _check_closable(self):
        """
        Check parent can be closed if all child is closed except fund advance request
        @return:
        """

        return not self.child_ids.ids or all(self.child_ids.filtered(
            lambda x: not (not x.wkf_request and x.flag_cancel) and not x.category_id.fund_advance_approval and not x.bypass_rejection
        ).mapped('stage_id').mapped('closed'))

    def _action_approve_fund(self):
        fund_type = False
        if self.category_id.fund_advance_approval:
            fund_type = 'advance'
        elif not self.parent_id.id:
            fund_type = 'fund'
        if fund_type:
            to_approve_lines = self.root_request_id.fund_line_ids.filtered(
                lambda x: x.type == fund_type and x.state == 'wait')
            to_approve_lines.action_approve()

    def _action_close(self, reason=None):
        """

        @return:
        """

        res = super(RequestRequest, self)._action_close(reason)

        if self.related_fund_id.id and self.closed:
            self._action_approve_fund()
            self.env['request.fund'].action_sync_to_sap(self)
            fund_advance_request = self.child_ids.filtered(lambda x: x.category_id.fund_advance_approval)
            if fund_advance_request.ids:
                # Auto close all child for fund advance request
                fund_advance_request.with_context(recursive_close=True, force_stage_change=True).action_close()
            if not self.parent_id.id and self.fund_line_ids.ids and self.fund_id.id:
                related_advance_fund_request = self.search([('related_fund_id', '=', self.fund_id.id),
                                                            ('category_id.fund_advance_approval', '=', True),
                                                            ('parent_id', '=', False),
                                                            ('closed', '=', False)])
                related_advance_fund_request.with_context(recursive_close=True, force_stage_change=True).action_close()
        return res

    def _check_auto_cancel(self):
        """
        Override function
        Exclude check fund advance request is cancelled
        @return:
        """
        return any([s == 'flag_cancel' for s in self.child_ids.filtered(lambda x: x.wkf_request and not x.category_id.fund_advance_approval).mapped('status')])

    def _action_cancel_fund(self):
        if self.fund_line_ids:
            self.fund_line_ids.action_cancel()
        elif self.category_id.fund_advance_approval:
            self.root_request_id.fund_line_ids.filtered(lambda x: x.type == 'advance').action_cancel()

    def _action_cancel(self, cancel_stage, reason=None):
        """

        @param cancel_stage:
        @param reason:
        @return:
        """
        res = super(RequestRequest, self)._action_cancel(cancel_stage, reason)
        self._action_cancel_fund()
        return res

    def check_can_edit_fund(self):
        """

        @return:
        """
        self.ensure_one()
        return not bool(self.parent_id.id) and self.stage_id.started

    def read_group_fund(self, excluded=False):
        """

        @return:
        """
        res_dict = {}
        for line in self.related_fund_id.line_ids.filtered(
                lambda x: x.state != 'cancel'
                          and (x.state != 'new' or x.request_id.id in self.ids)
                          and (excluded == x.excluded or not x.excluded)):
            key = (line.fund_id.id, line.fund_center_id.id, line.commitment_group_id.id,
                   line.commitment_department_id.id, line.excluded)
            if key in res_dict:
                if line.type == 'fund':
                    res_dict[key]['amount_fund'] += line.amount
                    res_dict[key]['amount_related_fund'] += line.amount if line.request_id.id != self.get_root().id else 0
                else:
                    res_dict[key]['amount_advance'] += line.amount
                    res_dict[key]['amount_related_advance'] += line.amount if line.request_id.id != self.get_root().id else 0
            else:
                res_dict[key] = {
                    'fund_id': {
                        'id': line.fund_id.id,
                        'name': line.fund_id.name,
                    },
                    'request_id': line.request_id.id,
                    'request': {
                        'id': line.request_id.id,
                        'name': line.request_id.name
                    },
                    'fund_center_id': {
                        'id': line.fund_center_id.id,
                        'name': line.fund_center_id.name,
                        'code': line.fund_center_id.code
                    },
                    'commitment_group_id': {
                        'id': line.commitment_group_id.id,
                        'name': line.commitment_group_id.name,
                        'code': line.commitment_group_id.code
                    },
                    'commitment_department_id': {
                        'id': line.commitment_department_id.id,
                        'name': line.commitment_department_id.name,
                        'code': line.commitment_department_id.code
                    },
                    'amount_fund': line.amount if line.type == 'fund' else 0,
                    'amount_advance': line.amount if line.type == 'advance' else 0,
                    'amount_related_fund': line.amount if (line.type == 'fund' and line.request_id.id != self.get_root().id) else 0,
                    'amount_related_advance': line.amount if (line.type == 'advance' and line.request_id.id != self.get_root().id) else 0,
                    'excluded': line.excluded,
                    'state': line.state
                }
        res = list(res_dict.values())
        return res

    def _prepare_domain_for_list_request(self, domain, filter_condition):
        """
        Custom domain to filter list request by fund
        Handle key is_fund in `filter_condition`
        @param domain: list
        @param filter_condition: dict
        @return:
        """
        super(RequestRequest, self)._prepare_domain_for_list_request(domain, filter_condition)
        is_fund = filter_condition.get('is_fund', None)
        if is_fund is not None:
            domain = expression.AND([domain, [('related_fund_id', '!=' if is_fund else '=', False)]])
        return domain

    def get_request_info(self, request_id, user, type_api):
        """

        @param request_id: int
        @param user:
        @param type_api:
        @return:
        """
        result = super(RequestRequest, self).get_request_info(request_id, user, type_api)

        if 'info_request' in result:
            request = self.sudo().search([('id', '=', request_id)])
            result['info_request'].update(
                can_edit_fund=request.check_can_edit_fund(),
                fund_lines=request.read_group_fund(True),
                related_fund_id={
                    'id': request.related_fund_id.id,
                    'code': request.related_fund_id.code,
                    'name': request.related_fund_id.name,
                    'origin_request_id': request.related_fund_id.origin_request_id.id,
                } if request.related_fund_id.origin_request_id.id != request.get_root().id else False,
                is_request_fund=bool(request.get_root().fund_line_ids.ids),
                fund_reason=request.fund_reason,
                fund_reason_id={
                    'id': request.fund_reason_id.id,
                    'name': request.fund_reason_id.name
                },
                partner_name=request.partner_name,
                contract_department_sign=request.contract_department_sign,
                short_name=request.short_name,
                has_fund_advance=request.has_fund_advance,
                note=request.note,
                is_fund_advance_approval=request.is_fund_advance_approval
            )
        return result

    def get_request_detail_extend(self, request_id, user):
        """

        @param request_id:
        @param user:
        @return:
        """
        result = super(RequestRequest, self).get_request_detail_extend(request_id, user)

        if 'request_detail_info' in result:
            request = self.sudo().search([('id', '=', request_id)])
            result['request_detail_info'].update(
                can_edit_fund=request.check_can_edit_fund(),
                related_fund_id={
                    'id': request.related_fund_id.id,
                    'code': request.related_fund_id.code,
                    'name': request.related_fund_id.name,
                    'origin_request_id': request.related_fund_id.origin_request_id.id,
                } if request.related_fund_id.origin_request_id.id != request.get_root().id else False,
                fund_lines=request.read_group_fund(True),
                is_request_fund=bool(request.get_root().fund_line_ids.ids),
                fund_reason=request.fund_reason,
                fund_reason_id={
                    'id': request.fund_reason_id.id,
                    'name': request.fund_reason_id.name
                },
                partner_name=request.partner_name,
                contract_department_sign=request.contract_department_sign,
                short_name=request.short_name,
                has_fund_advance=request.has_fund_advance,
                note=request.note,
                is_fund_advance_approval=request.is_fund_advance_approval
            )
        return result

    def get_request_detail(self, get_children=False, limit_recs=False):
        """

        @param get_children:
        @param limit_recs:
        @return:
        """
        res = super(RequestRequest, self).get_request_detail(get_children, limit_recs)
        res.update(short_name=self.short_name,
                   is_fund_advance_approval=self.is_fund_advance_approval)
        return res

    def clone_request(self, source_id, user, **kwargs):
        """

        @param source_id:
        @param user:
        @return:
        """
        res = super(RequestRequest, self).clone_request(source_id, user, **kwargs)
        if 'clone_request' not in res:
            return res

        request = self.search([('id', '=', source_id)])
        if not request.id:
            return res

        fund_lines = request.read_group_fund(excluded=True)
        res['clone_request'].update(
            fund_lines=fund_lines,
            fund_reason=request.fund_reason,
            fund_reason_id={
                'id': request.fund_reason_id.id,
                'name': request.fund_reason_id.name
            },
            partner_name=request.partner_name,
            contract_department_sign=request.contract_department_sign,
            note=request.note
        )
        return res

    def _action_bypass_rejection(self):
        """
        Trinh phe duyet vuot cap
        @return:
        """
        self.ensure_one()
        self._check_request_security('level_pass')
        rejected_requests = self.search([('id', 'child_of', self.id),
                                         ('stage_id.flag_reject', '=', True),
                                         ('bypass_rejection', '!=', True)],
                                        order='id')
        if not rejected_requests.ids:
            _logger.info('REQUEST: Do not have request to Bypass Rejection')
            return False
        _logger.info('REQUEST: Bypass Rejection for request %s' % self.name)
        for rejected_request in rejected_requests:
            next_request = rejected_request.next_request_ids
            if not next_request.ids:
                # Do not bypass rejection for ending requests
                continue
            prev_request = rejected_request.prev_request_ids
            for nq in next_request:
                nq.write({'prev_request_ids': [(3, rejected_request.id)]})
                nq.prev_request_ids |= prev_request
                if not nq.active_to_noti and nq.check_active():
                    _logger.info('REQUEST: Push notify for create request %s' % nq.name)
                    nq.active_request()
            rejected_request.bypass_rejection = True

            if rejected_request.parent_id.id:
                rejected_request._action_auto_close_parent_request()
            next_request._update_sla_for_requests(fields.Datetime.now())
            # next_request._correct_sla_for_affected_request()

        return rejected_requests

    def button_bypass_rejection(self):
        """

        @return:
        """
        return self._action_bypass_rejection()

    def action_bypass_rejection(self, request_id):
        """

        @param request_id: int
        @return:
        """
        request = self.search([('id', '=', request_id)])
        if not request.id:
            return False
        return request._action_bypass_rejection()

    def action_force_validation(self, request_id, reason=None):
        """

        @param request_id:
        @return:
        """
        request = self.search([('id', '=', request_id)])
        if not request.id or request.closed:
            return False, 'Không thể phê duyệt hồ sơ. Hồ sơ không tồn tại hoặc đã được đóng!'

        if not self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            return False, 'Không đủ thẩm quyền để phê duyệt hồ sơ!'
        request.with_context(recursive_close=True, force_stage_change=True).action_close()
        request.write({
            'reason_validation': reason,
            'done_reason': reason,
            'done_datetime': fields.Datetime.now(),
            'done_user_id': self.env.user.id,
        })

        return True, 'Phê duyệt hồ sơ thành công!'

    #   Function check status request when download request report
    def is_approved(self):
        """
        Checking for all last request in wkf is closed
        @return:
        """
        return all([r.closed or r.bypass_rejection for r in self._get_leafs().filtered(
            lambda x: x.wkf_request and not x.next_request_ids.ids and not x._is_additional_request())]
                   )
