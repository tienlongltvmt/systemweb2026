from odoo import models, fields, api, exceptions, _
import collections
from odoo.exceptions import ValidationError
import datetime
import odoo
from requests.auth import HTTPBasicAuth
import json
import requests
import logging

_logger = logging.getLogger(__name__)


class RequestWizardRateTask(models.TransientModel):
    _name = 'request.wizard.rate.task'
    _description = 'Đánh giá công việc'

    request_id = fields.Many2one('request.request', 'Request', required=True)
    personal_attitude = fields.Selection([('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
                                         default='0', string='Personal Attitude', required=True)
    quality_of_work = fields.Selection([('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
                                       default='0', string='Quality')
    progress_rate = fields.Selection(
        [('0', 'Not set'), ('1', 'Very Low'), ('2', 'Low'), ('3', 'Normal'), ('4', 'High'), ('5', 'Very High')],
        default='0', string='Progress Rate')
    comment = fields.Text('Comment')
    comment_attitude = fields.Text('Comment Attitude')
    reason = fields.Char('Reason')
    done_reason = fields.Text()
    done_user_id = fields.Many2one('res.users', string='Done user')
    done_datetime = fields.Datetime()
    department_list = fields.Many2many('hr.department', compute='_compute_department_list')
    department_id = fields.Many2many('hr.department', domain="[('id', 'in', department_list)]")

    def get_parent_department(self, department):
        if department.org_level == 4:
            data = department.id
        else:
            parent_department = department.parent_id
            result = self.get_parent_department(parent_department)
            data = result

        return data

    @api.depends('request_id')
    def _compute_department_list(self):
        for rec in self:
            request_id = rec.request_id.id
            domain = ['|', ('parent_id', '=', request_id), ('id', '=', request_id)]
            requests = self.env['request.request'].search(domain)
            list_department = []
            for request in requests:
                department = request.assign_department
                if department.org_level > 4:
                    department_list = self.get_parent_department(department)
                    if department_list in list_department:
                        continue
                    list_department.append(department_list)
                else:
                    if department.id in list_department:
                        continue
                    list_department.append(department.id)

            rec.department_list = list_department

    def check_rate_task(self, request, department_ids):
        if request.assign_department.id in department_ids:
            return True
        else:
            if request.assign_department.org_level <= 4:
                return False

            parent_department_id = self.get_parent_department(request.assign_department)
            if parent_department_id in department_ids:
                return True
            return False

    def action_confirm(self):
        """
        Wrong logic
        TODO: Sử dụng api khác để kết thúc task
        @return:
        """
        self.ensure_one()
        # for deliver in self.request_id.deliverables_line_ids.filtered(lambda x: x.require_complete):
        #     if not deliver.completed:
        #         raise ValidationError(_('Vui lòng xác nhận hoàn thành danh mục kết quả trước khi hoàn thành công việc!'))
        # state_close = self.env['request.stage'].search([('closed', '=', True)], limit=1)

        if self.request_id.prev_request_ids.ids and any(
                [not rq.closed or rq.type_validation == 'reject' for rq in self.request_id.prev_request_ids]):
            raise ValidationError(
                _('Không thể hoàn thành công việc %s do công việc "%s" chưa hoàn thành !')
                % (self.request_id.name, ', '.join(self.request_id.prev_request_ids.mapped('name')))
            )
        self.request_id.action_close(self.done_reason or self.reason)
        # if self.quality_of_work == '0':
        #     raise ValidationError(_('Bạn cần đánh giá chất lượng công việc.'))
        # if self.personal_attitude == '0':
        #     raise ValidationError(_('Bạn cần đánh giá thái độ nhân sự.'))

        domain = [('parent_id', '=', self.request_id.id)]
        requests = self.env['request.request'].search(domain, order='step asc')

        if self.request_id.assign_department.id in self.department_id.ids:
            if self.request_id.personal_attitude == '0':
                self.request_id.personal_attitude = self.personal_attitude
            if self.request_id.quality_of_work == '0':
                self.request_id.quality_of_work = self.quality_of_work
            if not self.request_id.comment:
                self.request_id.comment = self.comment
            if not self.request_id.comment_attitude:
                self.request_id.comment_attitude = self.comment_attitude
            if self.request_id.progress_rate == '0':
                self.request_id.progress_rate = self.progress_rate

        if requests:
            for request in requests:
                valid_record = self.check_rate_task(request, self.department_id.ids)
                if not valid_record:
                    continue

                request.write({
                    'personal_attitude': self.personal_attitude,
                    'quality_of_work': self.quality_of_work,
                    'comment': self.comment,
                    'comment_attitude': self.comment_attitude,
                    'progress_rate': self.progress_rate
                })

        current_request = self.env['request.request'].search([('id', '=', self.request_id.id)])
        if current_request:
            return current_request.action_invitation_next_request("next_request", self.reason, self.done_reason, self.done_datetime, self.done_user_id)

    def action_sync_fund_to_sap(self):
        """
        Check and sync fund to SAP
        @return:
        """
        if self.request_id.parent_id.is_request_budget or self.request_id.parent_id.budget_lines:
            if self.request_id.parent_id.state == 'Lãnh đạo duyệt tạm ứng' and self.request_id.total_advance_amount:
                sap_res = self._synchronize_fund_to_sap()
                self.request_id.parent_id.state = 'Lãnh đạo duyệt ngân sách lần 2'
                self.request_id.parent_id.total_approved_amount += self.request_id.total_budget_amount
            if (
                    not self.request_id.parent_id.state or self.request_id.parent_id.state == 'Đã duyệt') and not self.request_id.total_advance_amount:
                sap_res = self._synchronize_fund_to_sap()
                self.request_id.parent_id.state = 'Đã duyệt ngân sách'
                self.request_id.parent_id.total_approved_amount += self.request_id.total_budget_amount
            if (
                    not self.request_id.parent_id.state or self.request_id.parent_id.state == 'Đã duyệt') and self.request_id.total_advance_amount:
                sap_res = self._synchronize_fund_to_sap()
                self.request_id.parent_id.state = 'Lãnh đạo duyệt tạm ứng'
                self.request_id.parent_id.total_approved_amount += self.request_id.total_budget_amount
        pass

    # function đồng bộ data sap
    def _synchronize_fund_to_sap(self):
        result = []
        to_day = datetime.datetime.now().date().strftime('%Y-%m-%d')
        user_name = "PIAPPLPO"
        password = "Password@123"
        auth = HTTPBasicAuth(username=user_name,
                             password=password)

        # http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.http_proxy')
        # https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.https_proxy')
        # proxyDict = {
        #     "http": http_proxy,
        #     "https": https_proxy,
        # }
        if self.request_id.parent_id.state != 'Lãnh đạo duyệt tạm ứng' and not self.request_id.total_advance_amount:
            funded_program_post_data = {
                "Mode": "C",
                "List": [
                    {
                        "FMArea": "SGRO",
                        "FundedProgram": self.request_id.parent_id.name or "",
                        "Name": self.request_id.parent_id.name or "",
                        "Description": self.request_id.parent_id.short_name or "",
                        "ValidFrom": to_day,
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
            funded_program_code = ''
            status = False
            try:
                # funded_program_req = requests.post(funded_program_sap_url, auth=auth,
                #                                    data=json.dumps(funded_program_post_data), headers=headers,
                #                                    proxies=proxyDict)
                funded_program_req = requests.post(funded_program_sap_url, auth=auth,
                                                   data=json.dumps(funded_program_post_data), headers=headers)
                result = funded_program_req.raise_for_status()
                funded_program_data = funded_program_req.json()
                if funded_program_data and funded_program_data.get('List'):
                    for funded_program in funded_program_data.get('List'):
                        status = funded_program.get('Status')
                        if status and status == 'E':
                            self.request_id.parent_id.state = 'Có lỗi khi tạo Funded Program trên SAP!'
                            # raise ValidationError(_('Có lỗi khi tạo Funded Program trên SAP!'))
                        funded_program_code = funded_program.get('FundedProgram')
            except ValueError as e:
                _logger.info('Cannot create SAP funded program data. Error: %s' % e)
                _logger.exception(odoo.tools.exception_to_unicode(e))
                result.append(odoo.tools.exception_to_unicode(e))

            # Tạo ngân sách trên SAP
            detail_list = []
            for line in self.request_id.budget_lines:
                budget_line_val = {
                    "FundsCenter": line.fund_center_id.code or "",
                    "CommitmentItem": line.commitment_group_id.code or "",
                    "FundedProgram": funded_program_code,
                    "Amount": str(line.budget_amount) or "",
                    "TextItem": ""
                }
                detail_list.append(budget_line_val)
            budget_post_data = {
                "Header": {
                    "FMarea": "SGRO",
                    "ValueType": "B1",
                    "Process": "SUPL",
                    "DocumentType": "BAD",
                    "Version": "0",
                    "DocumentDate": to_day,
                    "FiscalYear": str(datetime.now().year),
                    "BudgetType": "A1",
                    "Period": str(datetime.now().month),
                    "HeaderText": self.request_id.parent_id.short_name or "",
                    "TextName": self.request_id.parent_id.short_name or ""
                },
                "Details": detail_list
            }
            budget_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.budget_sap_url')
            headers = {
                'Content-type': 'application/json',
            }
            status = False
            try:
                # budget_req = requests.post(budget_sap_url, auth=auth,
                #                            data=json.dumps(budget_post_data), headers=headers,
                #                            proxies=proxyDict)
                budget_req = requests.post(budget_sap_url, auth=auth,
                                           data=json.dumps(budget_post_data), headers=headers)
                result = budget_req.raise_for_status()
                budget_data = budget_req.json()
                if budget_data:
                    status = budget_data.get('Status')
                    if status and status == 'E':
                        self.request_id.parent_id.state = 'Có lỗi khi tạo Budget Doc trên SAP!'
                        # raise ValidationError(_('Có lỗi khi tạo Budget Doc trên SAP!'))
            except ValueError as e:
                _logger.info('Cannot create SAP budget. Error: %s' % e)
                _logger.exception(odoo.tools.exception_to_unicode(e))
                result.append(odoo.tools.exception_to_unicode(e))

        if self.request_id.parent_id.state != 'Lãnh đạo duyệt tạm ứng' and self.request_id.total_advance_amount:
            funded_program_post_data = {
                "Mode": "C",
                "List": [
                    {
                        "FMArea": "SGRO",
                        "FundedProgram": self.request_id.parent_id.name or "",
                        "Name": self.request_id.parent_id.name or "",
                        "Description": self.request_id.parent_id.short_name or "",
                        "ValidFrom": to_day,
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
            funded_program_code = ''
            status = False
            try:
                # funded_program_req = requests.post(funded_program_sap_url, auth=auth,
                #                                    data=json.dumps(funded_program_post_data), headers=headers,
                #                                    proxies=proxyDict)
                funded_program_req = requests.post(funded_program_sap_url, auth=auth,
                                                   data=json.dumps(funded_program_post_data), headers=headers)
                result = funded_program_req.raise_for_status()
                funded_program_data = funded_program_req.json()
                if funded_program_data and funded_program_data.get('List'):
                    for funded_program in funded_program_data.get('List'):
                        status = funded_program.get('Status')
                        if status and status == 'E':
                            self.request_id.parent_id.state = 'Có lỗi khi tạo Funded Program trên SAP!'
                            # raise ValidationError(_('Có lỗi khi tạo Funded Program trên SAP!'))
                        funded_program_code = funded_program.get('FundedProgram')
            except ValueError as e:
                _logger.info('Cannot create SAP funded program data. Error: %s' % e)
                _logger.exception(odoo.tools.exception_to_unicode(e))
                result.append(odoo.tools.exception_to_unicode(e))

            # Tạo ngân sách trên SAP
            detail_list = []
            for line in self.request_id.budget_lines:
                budget_line_val = {
                    "FundsCenter": line.fund_center_id.code or "",
                    "CommitmentItem": line.commitment_group_id.code or "",
                    "FundedProgram": self.request_id.parent_id.name or "",
                    "Amount": str(line.advance_amount) or "",
                    "TextItem": ""
                }
                detail_list.append(budget_line_val)
            budget_post_data = {
                "Header": {
                    "FMarea": "SGRO",
                    "ValueType": "B1",
                    "Process": "SUPL",
                    "DocumentType": "BAD",
                    "Version": "0",
                    "DocumentDate": to_day,
                    "FiscalYear": str(datetime.now().year),
                    "BudgetType": "A1",
                    "Period": str(datetime.now().month),
                    "HeaderText": self.request_id.parent_id.short_name or "",
                    "TextName": self.request_id.parent_id.short_name or ""
                },
                "Details": detail_list
            }
            budget_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.budget_sap_url')
            headers = {
                'Content-type': 'application/json',
            }
            status = False
            try:
                # budget_req = requests.post(budget_sap_url, auth=auth,
                #                            data=json.dumps(budget_post_data), headers=headers,
                #                            proxies=proxyDict)
                budget_req = requests.post(budget_sap_url, auth=auth,
                                           data=json.dumps(budget_post_data), headers=headers)
                result = budget_req.raise_for_status()
                budget_data = budget_req.json()
                if budget_data:
                    status = budget_data.get('Status')
                    if status and status == 'E':
                        self.request_id.parent_id.state = 'Có lỗi khi tạo Budget Doc trên SAP!'
                        # raise ValidationError(_('Có lỗi khi tạo Budget Doc trên SAP!'))
            except ValueError as e:
                _logger.info('Cannot create SAP budget. Error: %s' % e)
                _logger.exception(odoo.tools.exception_to_unicode(e))
                result.append(odoo.tools.exception_to_unicode(e))

        if self.request_id.parent_id.state == 'Lãnh đạo duyệt tạm ứng':
            # Tạo ngân sách trên SAP
            detail_list = []
            for line in self.request_id.budget_lines:
                continue_amount = (line.budget_amount or 0) - (line.advance_amount or 0)
                budget_line_val = {
                    "FundsCenter": line.fund_center_id.code or "",
                    "CommitmentItem": line.commitment_group_id.code or "",
                    "FundedProgram": self.request_id.parent_id.name or "",
                    "Amount": str(continue_amount) or '',
                    "TextItem": ""
                }
                detail_list.append(budget_line_val)
            budget_post_data = {
                "Header": {
                    "FMarea": "SGRO",
                    "ValueType": "B1",
                    "Process": "SUPL",
                    "DocumentType": "BAD",
                    "Version": "0",
                    "DocumentDate": to_day,
                    "FiscalYear": str(datetime.now().year),
                    "BudgetType": "A1",
                    "Period": str(datetime.now().month),
                    "HeaderText": self.request_id.parent_id.short_name or "",
                    "TextName": self.request_id.parent_id.short_name or ""
                },
                "Details": detail_list
            }
            budget_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.budget_sap_url')
            headers = {
                'Content-type': 'application/json',
            }
            status = False
            try:
                # budget_req = requests.post(budget_sap_url, auth=auth,
                #                            data=json.dumps(budget_post_data), headers=headers,
                #                            proxies=proxyDict)
                budget_req = requests.post(budget_sap_url, auth=auth,
                                           data=json.dumps(budget_post_data), headers=headers)
                result = budget_req.raise_for_status()
                budget_data = budget_req.json()
                if budget_data:
                    status = budget_data.get('Status')
                    if status and status == 'E':
                        self.request_id.parent_id.state = 'Có lỗi khi tạo Budget Doc trên SAP!'
                        # raise ValidationError(_('Có lỗi khi tạo Budget Doc trên SAP!'))
            except ValueError as e:
                _logger.info('Cannot create SAP budget. Error: %s' % e)
                _logger.exception(odoo.tools.exception_to_unicode(e))
                result.append(odoo.tools.exception_to_unicode(e))
