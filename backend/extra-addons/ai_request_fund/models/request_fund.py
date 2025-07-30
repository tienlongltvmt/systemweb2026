# Created by trananhdung on 23/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo import tools
from odoo.exceptions import ValidationError
import requests
from requests.auth import HTTPBasicAuth
import json
import logging

_logger = logging.getLogger(__name__ + '[FUND]')
_sync_logger = logging.getLogger(__name__ + '[SYNC FUND TO SAP]')


class RequestFund(models.Model):
    _inherit = ['mail.thread']
    _name = 'request.fund'
    _table = 'request_fund'
    _description = _('Request Fund')

    name = fields.Char(string=_('Name'), required=True)
    code = fields.Char(string=_('Code'), required=True)
    sap_fund_code = fields.Char(string=_('SAP Fund Code'), tracking=True)
    currency_id = fields.Many2one(comodel_name='res.currency',
                                  default=lambda self: self.env.user.company_id.currency_id)
    line_ids = fields.One2many(comodel_name='request.fund.line', inverse_name='fund_id',
                               string=_('Details'), readonly=True)
    summary_ids = fields.One2many(comodel_name='request.fund.summary', inverse_name='fund_id',
                                  string=_('Summary'), readonly=True)
    request_ids = fields.One2many(comodel_name='request.request', inverse_name='fund_id',
                                  string=_('Requests'), readonly=True)
    origin_request_id = fields.Many2one(comodel_name='request.request', string=_('Original Request'),
                                        required=False, readonly=True)
    request_department_id = fields.Many2one(comodel_name='hr.department', readonly=True)
    request_user_id = fields.Many2one(comodel_name='res.users', readonly=True)
    date_create = fields.Datetime(string=_('Created Date'), readonly=True)
    date_approve = fields.Datetime(string=_('Approved Date'), readonly=True)
    date_done = fields.Datetime(string=_('Finished Date'), readonly=True)
    state = fields.Selection(selection=[('new', _('New')),
                                        ('wait', _('Waiting for Approval')),
                                        ('approved', _('Approved')),
                                        ('done', _('Done')),
                                        ('error', _('Error')),
                                        ('cancel', _('Cancelled'))],
                             default='new', string=_('Status'), required=True,
                             tracking=True, compute='_compute_fund_state', store=True)
    company_id = fields.Many2one(comodel_name='res.company', string=_('Company'),
                                 default=lambda self: self.env.user.company_id)
    error = fields.Boolean(string=_('Error'), default=False)
    error_msg = fields.Text(string=_('Error Msg.'))

    LINE_STATE_RANK = {
        'new': 1,
        'wait': 2,
        'approved': 3,
        'done': 4,
        'cancel': 5
    }

    LINE_STATE_MAP = {
        1: 'new',
        2: 'wait',
        3: 'approved',
        4: 'done',
        5: 'cancel'
    }

    @api.depends('line_ids', 'line_ids.state', 'line_ids.sync_sap_state', 'error')
    def _compute_fund_state(self):
        for r in self:
            if not r.line_ids:
                r.state = 'new'
                continue

            if r.error or 'error' in [sync_state for sync_state in r.line_ids.mapped('sync_sap_state')]:
                r.state = 'error'
                continue

            line_state_score = min([self.LINE_STATE_RANK[state] for state in r.line_ids.mapped('state') if state in self.LINE_STATE_RANK])
            r.state = self.LINE_STATE_MAP[line_state_score]

    def _prepare_vals(self):
        """

        @return:
        """
        # TODO: correct name and code
        vals = {
            'name': self.env.context.get('fund_name', '/'),
            'code': self.env.context.get('fund_code', 'N/A'),
            'request_user_id': self.env.user.id,
            'request_department_id': self.env.user.current_department_id.id,
            'date_create': fields.Datetime.now()
        }
        return vals

    def _prepare_fund_line_vals(self, info):
        """

        @param info:
        @return:
        """
        self.ensure_one()
        vals = []
        if info.get('amount_fund'):
            vals.append({
                'fund_id': self.id,
                'request_id': self.env.context.get('request_id', False),
                'fund_center_id': info.get('fund_center_id', False),
                'commitment_group_id': info.get('commitment_group_id', False),
                'commitment_department_id': info.get('commitment_department_id', False),
                'type': 'fund',
                'amount': info.get('amount_fund', 0),
                'excluded': info.get('excluded', False)
            })
        if info.get('amount_advance'):
            vals.append({
                'fund_id': self.id,
                'request_id': self.env.context.get('request_id', False),
                'fund_center_id': info.get('fund_center_id', False),
                'commitment_group_id': info.get('commitment_group_id', False),
                'commitment_department_id': info.get('commitment_department_id', False),
                'type': 'advance',
                'amount': info.get('amount_advance', 0),
                'excluded': info.get('excluded', False)
            })
        return vals

    def _check_valid_fund_info(self, fund_info):
        """

        @param fund_info:
        @return:
        """
        if not isinstance(fund_info, list):
            raise ValidationError("Thông tin ngân sách không hợp lệ")
        for info in fund_info:
            if not info.get('fund_center_id'):
                raise ValidationError("Thông tin ngân sách không hơp lệ! Không có thông tin Đơn vị nhận ngân sách.")
            if not info.get('commitment_group_id'):
                raise ValidationError("Thông tin ngân sách không hơp lệ! Không có thông tin Nhóm phí")
            if tools.float_is_zero(info.get('amount_fund', 0.00), precision_digits=2):
                raise ValidationError("Thông tin ngân sách không hơp lệ! "
                                      "Không có giá trị ngân sách hoặc giá trị ngân sách bằng 0 VND")
        else:
            return True

    def action_create_info(self, fund_info):
        """
        Process fund information:
        fontend need to send fund info like:
        'fund_info': [{
            'fund_center_id': int           // ID fund center - Đơn vị nhận ngân sách
            'commitment_group_id': int      // ID commitment group - Nhóm phí
            'commitment_department_id': int // ID phòng ban - Đơn vị chịu phí
            'amount_fund': float            // Số tiền ngân sách
            'amount_advance': float         // Số tiền tạm tứng,
            'excluded': boolean             // True là trong ngân sách
        },
        ...
        ]
        @param fund_info: list of dict
        @return: int - id
        """
        _logger.info('Create fund detail for request')
        fund_line_model = self.env['request.fund.line']
        fund_lines = self.env['request.fund.line']
        if not fund_info:
            return self, fund_lines
        self._check_valid_fund_info(fund_info)
        if self.id:
            request_fund = self
        else:
            request_fund = self.create(self._prepare_vals())

        for info in fund_info:
            if info.get('fund_center_id') and info.get('commitment_group_id'):
                fund_lines |= fund_line_model.create(request_fund._prepare_fund_line_vals(info))
        _logger.info('Created fund detail')
        return request_fund, fund_lines

    def _error_log(self, msg=None):
        return self.write({
            'error': True,
            'error_msg': msg
        })

    def _error_remove(self):
        return self.write({
            'error': False
        })

    def _check_amount(self):
        """
        Validate for fund & advance amount
        @return:
        """
        for r in self:
            summary = {}
            for line in r.line_ids.filtered(lambda x: x.state != 'cancel' and not x.excluded):
                key = '-'.join([str(getattr(line, f).id) for f in self.env['request.fund.line']._constraint_fields])
                if key in summary:
                    summary[key][0] += (line.amount if line.type == 'fund' else 0)
                    summary[key][1] += (line.amount_residual if line.type != 'fund' else 0)
                else:
                    summary[key] = [(line.amount if line.type == 'fund' else 0),
                                    (line.amount_residual if line.type != 'fund' else 0)]
            for key in summary:
                if summary[key][1] > summary[key][0]:
                    raise ValidationError(_('Giá trị tạm ứng không được lớn hơn giá trị ngân sách!'))

    @api.model
    def create(self, vals):
        """

        @param vals:
        @return:
        """
        obj = super(RequestFund, self).create(vals)
        obj._check_amount()
        return obj

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(RequestFund, self).write(vals)
        self._check_amount()
        return res

    def get_list(self, filter_condition, limit=100, page=1):
        """

        @param filter_condition: dict
            ex:
            {
                'id|ids': int or list of int,
                'keyword|key_word': '<string for name or code>',
                'state': string,
                'request_department_id': int or list of int,
                'request_user_id': int or list of int,
            }
        @param limit: int
        @param page: int
        @return: records and count total records
        """
        _logger.info('Get list existed funds')
        if filter_condition is None:
            filter_condition = {}

        ids = filter_condition.get('ids') or filter_condition.get('id')
        keyword = filter_condition.get('keyword') or filter_condition.get('key_word')
        state = filter_condition.get('state', ['done', 'approved'])  # default searching for approved request fund
        request_department_id = filter_condition.get('request_department_id')
        request_user_id = filter_condition.get('request_user_id')

        domain = []
        if ids is not None:
            if isinstance(ids, int):
                ids = [ids]
            domain.append(('id', 'in', ids))
        if keyword is not None:
            domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])
        if state is not None:
            if not isinstance(state, list):
                state = [state]
            domain.append(('state', 'in', state))
        if request_user_id is not None:
            if isinstance(request_user_id, int):
                request_user_id = [request_user_id]
            domain.append(('request_user_id', 'in', request_user_id))
        if request_department_id is not None:
            if isinstance(request_department_id, int):
                request_department_id = [request_department_id]
            domain.append(('request_department_id', 'in', request_department_id))
        if limit == -1:
            limit = None
            offset = None
        else:
            offset = limit * (page - 1)
        objs = self.search(domain,  limit=limit, offset=offset)
        records = []
        for r in objs:
            records.append({
                'id': r.id,
                'name': r.name,
                'code': r.code,
                'fund_lines': [{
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
                        'code': line.commitment_department_id.code,
                    },
                    'amount_fund': line.amount_fund,
                    'amount_advance': line.amount_advance,
                    'excluded': line.excluded
                } for line in r.summary_ids]
            })
        count = self.search_count(domain)
        _logger.info('Get list success with %s records' % count)
        return records, count

    @api.model
    def action_update(self, request_id, data):
        """

        @param request_id: int or string of int
        @param data: dict
               ex data: [{
                    'fund_center_id': int           // ID fund center - Đơn vị nhận ngân sách
                    'commitment_group_id': int      // ID commitment group - Nhóm phí
                    'commitment_department_id': int // ID phòng ban - Đơn vị chịu phí
                    'amount_fund': float            // Số tiền ngân sách
                    'amount_advance': float         // Số tiền tạm tứng
                    'excluded': boolean
                },
                ...
                ]
        @return:
        """
        _logger.info('Update fund detail for request')
        request = self.env['request.request'].search([('id', '=', request_id), ('created_by_id', '=', self.env.user.id)])
        if not request:
            return 'ERROR', _('Bạn không có thẩm quyền sửa ngân sách của hồ sơ này!')
        if not request.check_can_edit_fund():
            return 'ERROR', _('Không thể sửa ngân sách khi hồ sơ đã bắt đầu thẩm định!')
        fund = request.related_fund_id
        request.fund_line_ids.action_cancel()
        try:
            if data:
                fund.with_context(request_id=request.id).action_create_info(data)
            return 'SUCCESS', _('Sửa ngân sách thành công!')
        except Exception as e:
            return 'ERROR', _('Dữ liệu ngân sách không hợp lệ!')

    @api.model
    def action_sync_to_sap(self, request, delay=False):
        """
        Sync fund code to SAP
        @return:
        """
        _sync_logger.info('Check for sync with SAP')
        fund_type = False
        if request.category_id.fund_advance_approval:
            fund_type = 'advance'
        elif not request.parent_id.id:
            fund_type = 'fund'

        if fund_type:
            if delay:
                request.related_fund_id.with_delay()._synchronize_to_sap(request.id, fund_type)
            else:
                request.related_fund_id._synchronize_to_sap(request, fund_type)

    def _create_fund_program(self, fund, **kwargs):
        """

        @param fund:
        @param kwargs:
        @return:
        """
        _sync_logger.info('Start to create funded program')
        auth = kwargs.get('auth')
        # proxy = kwargs.get('proxy')
        funded_program_post_data = {
            "Mode": "C",
            "List": [
                {
                    "FMArea": "SGRO",
                    "FundedProgram": fund.code.upper() if fund.code else "",
                    "Name": fund.name or "",
                    "Description": fund.origin_request_id.short_name or "",
                    "ValidFrom": fields.Date.context_today(self).strftime('%Y-%m-%d'),
                    "ValidTo": "9999-12-31",
                    "AuthorGroup": ""
                }
            ]
        }
        funded_program_sap_url = self.env['ir.config_parameter'].sudo().get_param(
            'sz2_synchronize_sap.funded_program_sap_url')
        headers = {
            'Content-type': 'application/json',
        }
        funded_program_code = False
        try:
            _sync_logger.info('Send request to create funded program')
            # funded_program_req = requests.post(funded_program_sap_url, auth=auth,
            #                                    data=json.dumps(funded_program_post_data), headers=headers,
            #                                    proxies=proxy)
            funded_program_req = requests.post(funded_program_sap_url, auth=auth,
                                               data=json.dumps(funded_program_post_data), headers=headers)

            funded_program_req.raise_for_status()
            _sync_logger.info('Received response from SAP')

            funded_program_data = funded_program_req.json()
            if funded_program_data and funded_program_data.get('List'):
                if funded_program_data.get('List').get('Status') == 'E':
                    error_msg = funded_program_data.get('List').get('Message')
                    _sync_logger.error(f'{error_msg}')
                    return False, error_msg
                funded_program_code = funded_program_data.get('List').get('FundedProgram')
            _sync_logger.info('Create funded program "%s" from SAP is successful!' % funded_program_code)
            return funded_program_code, False
        except Exception as e:
            _sync_logger.error(f'{e.args[0]}')
            return False, e.args[0]

    def _push_fund_amount(self, fund_lines, request=None, is_return=False, **kwargs):
        """

        @param fund_lines:
        @param request:
        @param is_return:
        @param kwargs:
        @return: Synchronized lines, Error msg
        """

        to_day = fields.Date.context_today(self).strftime('%Y-%m-%d')
        auth = kwargs.get('auth')
        # proxy = kwargs.get('proxy')

        fund = fund_lines.mapped('fund_id')

        if request:
            root_request = request.root_request_id
        else:
            root_request = fund.origin_request_id
        funded_program_code = fund.sap_fund_code

        synchronized_lines = self.env['request.fund.line'].browse([])

        detail_list = []
        for line in fund_lines:
            if not line.excluded:
                if not tools.float_is_zero(line.amount_residual, precision_digits=2):
                    budget_line_val = {
                        "FundsCenter": line.fund_center_id.code or "",
                        "CommitmentItem": line.commitment_group_id.code or "",
                        "FundedProgram": funded_program_code,
                        "Amount": str(line.amount_residual) or "",
                        "TextItem": ""
                    }
                    detail_list.append(budget_line_val)
                    synchronized_lines |= line
        if not detail_list:
            _sync_logger.info('Do not have any fund line need to sync SAP')
            return synchronized_lines, False

        budget_post_data = {
            "Header": {
                "FMarea": "SGRO",
                "ValueType": "B1",
                "Process": "SUPL" if not is_return else "RETN",
                "DocumentType": "BAD",
                "Version": "0",
                "DocumentDate": to_day,
                "FiscalYear": str(fields.Date.context_today(self).year),
                "BudgetType": "A1",
                "Period": str(fields.Date.context_today(self).month),
                "HeaderText": f'{root_request.category_id.name} - {root_request.name_request}',
                "TextName": root_request.request_text or ""
            },
            "Details": detail_list
        }
        budget_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.budget_sap_url')
        headers = {
            'Content-type': 'application/json',
        }

        try:
            _sync_logger.info('Post request to sync fund detail to SAP')
            # budget_req = requests.post(budget_sap_url, auth=auth,
            #                            data=json.dumps(budget_post_data), headers=headers,
            #                            proxies=proxy)
            budget_req = requests.post(budget_sap_url, auth=auth,
                                       data=json.dumps(budget_post_data), headers=headers)
            budget_req.raise_for_status()
            _sync_logger.info('Receive response from SAP')
            budget_data = budget_req.json()
        except Exception as e:
            _sync_logger.error('Sync fund detail to SAP fail: %s' % e.args[0])
            synchronized_lines.action_error(e.args[0])
            return False, e.args[0]

        status = budget_data.get('Status', 'E')
        if status and status == 'E':
            # Force save sync state
            synchronized_lines.action_error(budget_data.get('Message'))
            _sync_logger.error('Sync fund detail to SAP fail: %s' % budget_data.get('Message'))
            return False, budget_data.get('Message')
        else:
            synchronized_lines.action_done(budget_data.get('FMDoc'))
            _sync_logger.info('Sync fund detail to SAP is successful!')
            return synchronized_lines, False

    # function đồng bộ data sap
    def _synchronize_to_sap(self, request=None, fund_type='fund', is_return=False, fund_lines=None):
        """

        @param request: int - id of request.request() or request.request()
        @param fund_type: string - fund | advance
        @param is_return: boolean
        @param fund_lines: boolean
        @return:
        """
        # to_day = fields.Date.context_today(self).strftime('%Y-%m-%d')
        user_name = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_user')
        password = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.proxy_pass')
        auth = HTTPBasicAuth(username=user_name,
                             password=password)

        # http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.http_proxy')
        # https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.https_proxy')
        # proxy_dict = {
        #     "http": http_proxy,
        #     "https": https_proxy,
        # }
        if fund_lines:
            fund = fund_lines.mapped('fund_id')
            if len(fund.ids) != 1:
                raise ValidationError('Cannot sync more than one fund per times')
        elif request:
            if isinstance(request, int):
                request = self.env['request.request'].browse(request)
            # fund = request.root_request_id.fund_id

            root_request = request.root_request_id
            fund = root_request.fund_id
            fund_lines = root_request.fund_line_ids.filtered(
                lambda x: x.type == fund_type and x.state == 'approved')
        else:
            return False, "Don't have any thing to process"

        # Make fund code for first time
        # create_fund_program_error = False
        if not fund.sap_fund_code:
            # funded_program_code, create_fund_program_error = self._create_fund_program(fund, auth=auth, proxy=proxy_dict)
            funded_program_code, create_fund_program_error = self._create_fund_program(fund, auth=auth)
            if not create_fund_program_error:
                fund.sap_fund_code = funded_program_code
                fund._error_remove()
            else:
                fund_lines.action_error(create_fund_program_error)
                fund._error_log(f'Create Funded Program Error! {create_fund_program_error}')
                return False, f'Create Funded Program Error! {create_fund_program_error}'
        else:
            funded_program_code = fund.sap_fund_code
            _sync_logger.info('Using existed funded program %s' % funded_program_code)

        # return self._push_fund_amount(fund_lines=fund_lines, request=request,
        #                               is_return=is_return, auth=auth, proxy=proxy_dict)
        return self._push_fund_amount(fund_lines=fund_lines, request=request,
                                      is_return=is_return, auth=auth)

    def action_resync_error_lines(self):
        """
        Function to sync fund lines to SAP manually
        Only for approved lines ran the sync action, but it crashed or error
        @return:
        """
        error_lines = self.line_ids.filtered(lambda x: x.sync_sap_state == 'error' and x.state == 'approved')
        synchronized_lines, error_msg = self._synchronize_to_sap(fund_lines=error_lines)
        title = 'Error!' if error_msg else 'Success!'
        message = error_msg if error_msg else f'Success to sync {len(synchronized_lines.ids)} line(s) to SAP'
        alert_type = 'warning' if error_msg else 'success'
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': message, 'title': title, 'type': alert_type,
                'next': {'type': 'ir.actions.act_window_close'}
            },
        }

    def action_get_from_sap(self):
        """

        @return:
        """
        raise ValidationError('Using this function to check synchronized data.\n'
                              'But it\'s not implemented yet, since SAP does not provide any API for checking!')


class RequestFundLine(models.Model):
    _name = 'request.fund.line'
    _table = 'request_fund_line'
    _description = _('Request Fund Details')
    _constraint_fields = ['fund_center_id', 'commitment_group_id', 'commitment_department_id']

    fund_id = fields.Many2one(comodel_name='request.fund', ondelete='cascade', required=True)
    fund_center_id = fields.Many2one(comodel_name='fund.center', string=_('Fund Center'), required=True)
    commitment_group_id = fields.Many2one(comodel_name='commitment.group', string=_('Commitment Group'), required=True)
    commitment_department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'))
    currency_id = fields.Many2one(comodel_name='res.currency', related='fund_id.currency_id')
    amount = fields.Monetary(string=_('Amount'), currency_field='currency_id')
    amount_residual = fields.Monetary(string=_('Residual Amount'), currency_field='currency_id')
    type = fields.Selection(selection=[('fund', _('Fund')), ('advance', _('Advance'))],
                            default='fund', string=_('Type'))
    excluded = fields.Boolean(string=_('Excluded'), default=False)
    request_id = fields.Many2one(comodel_name='request.request', string=_('Request'), ondelete='restrict')
    state = fields.Selection(selection=[('new', _('New')),
                                        ('wait', _('Waiting for Approval')),
                                        ('approved', _('Approved')),
                                        ('done', _('Done')),
                                        ('cancel', _('Cancelled'))],
                             default='new', string=_('Status'), required=True, tracking=True)
    sync_sap_state = fields.Selection(selection=[('not', _('Not Yet')),
                                                 ('sync', _('Synchronized')),
                                                 ('error', _('Error'))],
                                      string=_('Sync Status'),
                                      default='not')
    sync_sap_time = fields.Datetime(string=_('Sync Time'))
    sync_sap_msg = fields.Char(string=_('Sync Msg'))
    sap_fm_doc = fields.Char(string=_('FMDoc'))

    def action_approve(self):
        """
        Note:
        @return:
        """
        for r in self:
            if r.state != 'wait':
                continue

            r.write({
                'state': 'approved'
            })

    def action_done(self, fm_doc=None):
        """

        @param fm_doc: string
        @return:
        """
        for r in self:
            if r.state != 'approved':
                continue
            r.with_context(safe_change=True).write({
                'amount_residual': 0,
                'state': 'done',
                'sync_sap_state': 'sync',
                'sync_sap_time': fields.Datetime.now(),
                'sap_fm_doc': fm_doc
            })

    def action_error(self, error_msg=None):
        """

        @param error_msg: string
        @return:
        """
        for r in self:
            r.write({
                'sync_sap_state': 'error',
                'sync_sap_time': fields.Datetime.now(),
                'sync_sap_msg': error_msg
            })

    def _action_single_confirm(self):
        """
        Push state from new -> wait
        @return:
        """
        if self.state != 'new':
            return
        if self.excluded:
            self.state = 'wait'
            return
        if self.type == 'advance':
            # reduce residual amount for fund line
            self.amount_residual = self.amount
            approve_amount = self.amount_residual
            fund_lines = self.fund_id.line_ids.filtered(
                lambda x: x.state == 'wait' and x.type == 'fund' and not x.excluded and
                          (self.fund_center_id.id, self.commitment_group_id.id, self.commitment_department_id.id) ==
                          (x.fund_center_id.id, x.commitment_group_id.id, x.commitment_department_id.id))
            for line in fund_lines.sorted(key=lambda x: x.id):
                reduce_amount = min(line.amount_residual, approve_amount)
                line.amount_residual -= reduce_amount
                approve_amount -= reduce_amount
                if tools.float_is_zero(approve_amount, precision_digits=2):
                    break
            else:
                if tools.float_compare(approve_amount, 0, precision_digits=2) > 0:
                    if self.fund_id.origin_request_id.id == self.request_id.id:
                        raise ValidationError(_('Giá trị tạm ứng không được lớn hơn giá trị ngân sách cần phê duyệt cho từng hạng mục'))
                    else:
                        raise ValidationError(_('Cần tăng giá trị ngân sách nếu muốn tăng giá trị tạm ứng\n. '
                                                'Yêu cầu: Giá trị tổng ngân sách tăng >= Giá trị tổng tạm ứng tăng'))
        else:
            self.amount_residual = self.amount
        self.state = 'wait'

    def action_confirm(self):
        """

        @return:
        """
        for r in self.sorted(key=lambda x: x.type): # confirm fund line before advance line
            r._action_single_confirm()

    def _action_single_cancel(self):
        """

        @return:
        """
        if self.state == 'new':
            self.state = 'cancel'
            return

        if self.state != 'wait' or self.sync_sap_state == 'sync':
            # Don't allow cancel approved fund
            return

        if self.type == 'advance':
            # Increase residual amount for fund line
            to_remove_amount = self.amount_residual
            fund_lines = self.fund_id.line_ids.filtered(
                lambda x: x.state == 'wait' and x.type == 'fund' and not x.excluded and
                          (self.fund_center_id.id, self.commitment_group_id.id, self.commitment_department_id.id) ==
                          (x.fund_center_id.id, x.commitment_group_id.id, x.commitment_department_id.id))
            for line in fund_lines:
                increase_amount = min(to_remove_amount, line.amount - line.amount_residual)
                line.amount_residual += increase_amount
                to_remove_amount -= increase_amount
                if tools.float_is_zero(to_remove_amount, precision_digits=2):
                    break
        else:
            # reduce residual amount for advance line
            fund_lines = self.fund_id.line_ids.filtered(
                lambda x: x.state == 'wait' and x.id != self.id and x.type == 'fund' and not x.excluded and
                          (self.fund_center_id.id, self.commitment_group_id.id, self.commitment_department_id.id) ==
                          (x.fund_center_id.id, x.commitment_group_id.id, x.commitment_department_id.id))
            advance_lines = self.fund_id.line_ids.filtered(
                lambda x: x.state == 'wait' and x.type == 'advance' and not x.excluded and
                          (self.fund_center_id.id, self.commitment_group_id.id, self.commitment_department_id.id) ==
                          (x.fund_center_id.id, x.commitment_group_id.id, x.commitment_department_id.id))
            to_remove_amount = sum(advance_lines.mapped('amount_residual')) - sum(fund_lines.mapped('amount'))
            if tools.float_compare(to_remove_amount, 0, precision_digits=2) > 0:
                for line in advance_lines.sorted(key=lambda x: x.id, reverse=True):
                    reduce_amount = min(to_remove_amount, line.amount_residual)
                    line.amount_residual -= reduce_amount
                    to_remove_amount -= reduce_amount
                    if tools.float_is_zero(to_remove_amount, precision_digits=2):
                        break
        self.write({
            'state': 'cancel',
            'amount_residual': 0
        })

    def action_cancel(self):
        """

        @return:
        """
        for r in self:
            r._action_single_cancel()

    @api.model_create_multi
    @api.returns('self', lambda value: value.id)
    def create(self, vals_list):
        """

        @param vals:
        @return:
        """
        objs = super(RequestFundLine, self).create(vals_list)
        objs.mapped('fund_id')._check_amount()
        if objs.mapped('request_id'):
            for request in objs.mapped('request_id'):
                request._update_fund_attribute()
        return objs

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(RequestFundLine, self).write(vals)
        self.mapped('fund_id')._check_amount()
        if ('amount' in vals or 'type' in vals or 'state' in vals) and not self.env.context.get('safe_change'):
            for request in self.mapped('request_id'):
                request._update_fund_attribute()
        return res

    def read_group_data(self):
        """

        @return:
        """
        res_dict = {}
        for line in self:
            key = (line.fund_id.id, line.request_id.id, line.fund_center_id.id, line.commitment_group_id.id, line.commitment_department_id.id, line.excluded)
            if key in res_dict:
                if line.type == 'fund':
                    res_dict[key]['amount_fund'] += line.amount
                else:
                    res_dict[key]['amount_advance'] += line.amount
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
                    'excluded': line.excluded,
                    'state': line.state

                }
        res = list(res_dict.values())
        return res


class RequestFundSummary(models.Model):
    _name = 'request.fund.summary'
    _description = 'Request Fund Summary'
    _auto = False
    _table = 'request_fund_summary'

    fund_id = fields.Many2one(comodel_name='request.fund')
    fund_center_id = fields.Many2one(comodel_name='fund.center', string=_('Fund Center'), required=True)
    commitment_group_id = fields.Many2one(comodel_name='commitment.group', string=_('Commitment Group'), required=True)
    commitment_department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'))
    currency_id = fields.Many2one(comodel_name='res.currency', related='fund_id.currency_id')
    amount_fund = fields.Monetary(string=_('Fund'), currency_field='currency_id')
    amount_advance = fields.Monetary(string=_('Advance'), currency_field='currency_id')
    excluded = fields.Boolean(string=_('Excluded'))

    def init(self):
        """

        @return:
        """
        tools.drop_view_if_exists(self._cr, self._table)
        self.env.cr.execute(f"""
            CREATE OR REPLACE VIEW %s AS (
                SELECT
                    MIN(l.id)                  as id,
                    f.id                       as fund_id,
                    f.currency_id              as currency_id,
                    l.fund_center_id           as fund_center_id,
                    l.commitment_group_id      as commitment_group_id, 
                    l.commitment_department_id as commitment_department_id,
                    l.excluded                 as excluded,
                    SUM(CASE WHEN l.type = 'fund' THEN l.amount ELSE 0 END)    as amount_fund,
                    SUM(CASE WHEN l.type = 'advance' THEN l.amount ELSE 0 END) as amount_advance
                    
                FROM 
                    request_fund as f
                    JOIN request_fund_line as l ON f.id = l.fund_id
                WHERE
                    l.state NOT IN  ('new', 'cancel')
                GROUP BY
                    f.id, l.fund_center_id, l.commitment_group_id, l.commitment_department_id, l.excluded
            ) 
        """ % self._table)
