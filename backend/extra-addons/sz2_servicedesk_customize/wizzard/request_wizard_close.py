from odoo import models, fields, api, exceptions, _
from odoo.exceptions import ValidationError
import collections
from datetime import datetime
import logging
import odoo
from requests.auth import HTTPBasicAuth
import json
import requests

_logger = logging.getLogger(__name__)


class RequestWizardClose(models.TransientModel):
    _inherit = 'request.wizard.close'

    def action_close_request(self):
        # if self.request_id.parent_id:
        #     child_ids = self.request_id.parent_id.child_ids.filtered(lambda c: not c.stage_id.closed)
        #     # tim step min cua các suprequest trừ thằng hiện tại
        #     if child_ids - self.request_id:
        #         # TODO: TaskGraph use graph
        #         min_step_not_self_0 = (child_ids - self.request_id).filtered(lambda x: x.tag_id).mapped('step')
        #         if min_step_not_self_0:
        #             min_step_not_self = min(min_step_not_self_0)
        #             # chăn khi chưa xác nhận hoàn thành của request cha
        #             # max_step_not_self = max((child_ids - self.request_id).mapped('step'))
        #             # if max_step_not_self.deliverables_line_ids.filtered(lambda x: x.require_complete and not x.completed):
        #             #     raise ValidationError(_('You must complete the deliverables have require complete!'))
        #             # tìm tất cả các step trung lap
        #             arr_step = collections.Counter(child_ids.mapped('step'))
        #             arr_step_lap = [i for i in arr_step if arr_step[i] > 1]
        #             if int(self.request_id.tag_id.step or 0) > int(min_step_not_self):
        #                 # check điều kiện chạy nối tiếp nếu ko có lặp
        #                 if not arr_step_lap:
        #                     sub_not_done = child_ids.filtered(
        #                         lambda x: int(x.tag_id.step) < int(self.request_id.tag_id.step))
        #                     if sub_not_done:
        #                         raise ValidationError(
        #                             _('Công việc "%s" đang được xử lý. Vui lòng đợi các công việc trên hoàn thành !') % (
        #                                 '/'.join(s.parent_stage_id.name or '' for s in sub_not_done.sorted(key=lambda r: r.tag_id.step and r.tag_id.id))))
        #                 # chặn theo điều kiện với các subrequest chạy song song
        #                 else:
        #                     arr = []
        #                     for lap in arr_step_lap:
        #                         if int(self.request_id.tag_id.step) <= int(lap):
        #                             sub_not_done = child_ids.filtered(
        #                                 lambda x: int(x.tag_id.step) < int(self.request_id.tag_id.step))
        #                             if sub_not_done:
        #                                 raise ValidationError(_(
        #                                     'Công việc "%s" đang được xử lý. Vui lòng đợi các công việc trên hoàn thành !') % (
        #                                     '/'.join(s.parent_stage_id.name or '' for s in sub_not_done.sorted(key=lambda r: r.tag_id.step and r.tag_id.id))))
        #
        #                         for s in child_ids.mapped('step'):
        #                             if int(s) > int(lap):
        #                                 arr.append(s)
        #
        #                         if arr and self.request_id.tag_id.step == min(arr):
        #                             sub_not_done = child_ids.filtered(lambda x: x.tag_id.step == str(lap))
        #                             if sub_not_done:
        #                                 raise ValidationError(
        #                                     _('Công việc "%s" đang được xử lý. Vui lòng đợi các công việc trên hoàn thành !') % (
        #                                         '/'.join(s.parent_stage_id.name or '' for s in sub_not_done.sorted(key=lambda r: r.tag_id.step and r.tag_id.id))))
        # if self.request_id.prev_request_ids.ids and any([not rq.closed or rq.type_validation == 'reject' for rq in self.request_id.prev_request_ids]):
        #     raise ValidationError(
        #         _('Không  thể hoàn thành công việc %s do công việc "%s" chưa hoàn thành !')
        #         % (self.request_id.name, ', '.join(self.request_id.prev_request_ids.mapped('name')))
        #     )
        # res = super(RequestWizardClose, self).action_close_request()
        # if self.request_id.parent_stage_id and not self.request_id.parent_id.child_ids.filtered(
        #         lambda r: r.parent_stage_id.id == self.request_id.parent_id.stage_id.id and not r.stage_id.closed):
        #     # routes = self.env['request.stage.route'].search(self.request_id.parent_id._get_next_stage_route_domain())
        #     routes = self.request_id.parent_id.type_id.categ_line_ids.filtered(
        #         lambda l: self.request_id.parent_id.category_id.id in l.categ_ids.ids).mapped('route_ids').filtered(
        #         lambda r: r.stage_from_id == self.request_id.parent_id.stage_id and not r.close)
        #     if routes:
        #         self.request_id.parent_id.stage_id = routes[0].stage_to_id.id
        # if not (self.request_id.parent_id.child_ids.filtered(lambda x: not x.stage_id.closed)):
        #     route = self.env['request.stage.route'].search(
        #         [('request_type_id', '=', self.request_id.parent_id.type_id.id),
        #          ('stage_from_id', '=', self.request_id.parent_id.stage_id.id),
        #          ('close', '=', True)])
        #     if route:
        #         self.request_id.parent_id.stage_id = route[0].stage_to_id.id
        # # tính năng hồ sơ ngân sách
        # if self.request_id.parent_id:
        #     approved_flag = self.close_route_id.approve
        #     # truong hop type la service_desk thì ko write state vs approve date
        #     if approved_flag and self.request_id.parent_id.type == 'cms' and self.request_id.parent_id.is_request_budget:
        #         if self.request_id.parent_id.state == 'Lãnh đạo duyệt tạm ứng' and self.request_id.total_advance_amount:
        #             sap_res = self.synchronize_budget_amount_to_sap()
        #             self.request_id.parent_id.state = 'Lãnh đạo duyệt ngân sách lần 2'
        #             self.request_id.parent_id.approved_date = datetime.now()
        #         if not self.request_id.parent_id.state and not self.request_id.total_advance_amount:
        #             sap_res = self.synchronize_budget_amount_to_sap()
        #             self.request_id.parent_id.state = 'Đã duyệt ngân sách'
        #             self.request_id.parent_id.approved_date = datetime.now()
        #         if not self.request_id.parent_id.state and self.request_id.total_advance_amount:
        #             sap_res = self.synchronize_budget_amount_to_sap()
        #             self.request_id.parent_id.state = 'Lãnh đạo duyệt tạm ứng'
        #             self.request_id.parent_id.approved_date = datetime.now()
        # # if not self.request_id.parent_id and self.request_id.parent_id.is_request_budget:
        # #
        # self.request_id.time_remind_ids.filtered(lambda x: x.state == 'waiting_send').write({'state': 'not_send'})
        # return res
        self.request_id.action_close()
        return {'type': 'ir.actions.act_window_close'}

    # def synchronize_budget_amount_to_sap(self):
    #     result = []
    #     to_day = datetime.now().date().strftime('%Y-%m-%d')
    #     user_name = "PIAPPLPO"
    #     password = "Password@123"
    #     auth = HTTPBasicAuth(username=user_name,
    #                          password=password)
    #
    #     http_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.http_proxy')
    #     https_proxy = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.https_proxy')
    #     proxyDict = {
    #         "http": http_proxy,
    #         "https": https_proxy,
    #     }
    #     if self.request_id.parent_id.state != 'Lãnh đạo duyệt tạm ứng' and not self.request_id.total_advance_amount:
    #         funded_program_post_data = {
    #             "MT_SystemZ_FUNDEDPRG_IN":
    #             {
    #                 "Mode": "C",
    #                 "List": [
    #                       {
    #                         "FMArea": "SGRO",
    #                         "FundedProgram": self.request_id.parent_id.name or '',
    #                         "Name": self.request_id.parent_id.name_request or '',
    #                         "Description": self.request_id.parent_id.short_name or '',
    #                         "ValidFrom": to_day,
    #                         "ValidTo": "",
    #                         "AuthorGroup": ""
    #                       }
    #                 ]
    #             }
    #         }
    #         funded_program_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.funded_program_sap_url')
    #         headers = {
    #             'Content-type': 'application/json',
    #         }
    #         funded_program_code = ''
    #         status = False
    #         try:
    #             funded_program_req = requests.post(funded_program_sap_url, auth=auth, data=json.dumps(funded_program_post_data), headers=headers,
    #                                 proxies=proxyDict)
    #             result = funded_program_req.raise_for_status()
    #             funded_program_data = funded_program_req.json()
    #             if funded_program_data and funded_program_data.get('List'):
    #                 for funded_program in funded_program_data.get('List'):
    #                     status = funded_program.get('Status')
    #                     funded_program_code = funded_program.get('FundedProgram')
    #         except ValueError as e:
    #             _logger.info('Cannot get funded program data. Error: %s' % e)
    #             _logger.exception(odoo.tools.exception_to_unicode(e))
    #             result.append(odoo.tools.exception_to_unicode(e))
    #
    #         # Tạo ngân sách trên SAP
    #         detail_list = []
    #         for line in self.request_id.budget_lines:
    #             budget_line_val = {
    #                 "FundsCenter": line.fund_center_id.code or '',
    #                 "CommitmentItem": line.commitment_group_id.code or '',
    #                 "FundedProgram": funded_program_code,
    #                 "Amount": str(line.budget_amount) or '',
    #                 "TextItem": ''
    #             }
    #             detail_list.append(budget_line_val)
    #         budget_post_data = {
    #             "MT_SystemZ_BUDGETDOC_IN": {
    #                 "Header": {
    #                       "FMarea": "SGRO",
    #                       "ValueType": "B1",
    #                       "Process": "SUPL",
    #                       "DocumentType": "BAD",
    #                       "Version": "0",
    #                       "DocumentDate": to_day,
    #                       "FiscalYear": "String 7",
    #                       "BudgetType": "A1",
    #                       "Period": "String 9",
    #                       "HeaderText": "String 10",
    #                       "TextName": "String 11"
    #                 },
    #                 "Details": detail_list
    #             }
    #         }
    #         budget_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.budget_sap_url')
    #         headers = {
    #             'Content-type': 'application/json',
    #         }
    #         status = False
    #         try:
    #             budget_req = requests.post(budget_sap_url, auth=auth,
    #                                                data=json.dumps(budget_post_data), headers=headers,
    #                                                proxies=proxyDict)
    #             result = budget_req.raise_for_status()
    #             budget_data = budget_req.json()
    #             status = budget_data.get('Status')
    #         except ValueError as e:
    #             _logger.info('Cannot get data budget. Error: %s' % e)
    #             _logger.exception(odoo.tools.exception_to_unicode(e))
    #             result.append(odoo.tools.exception_to_unicode(e))
    #
    #     if self.request_id.parent_id.state != 'Lãnh đạo duyệt tạm ứng' and self.request_id.total_advance_amount:
    #         funded_program_post_data = {
    #             "MT_SystemZ_FUNDEDPRG_IN":
    #                 {
    #                     "Mode": "C",
    #                     "List": [
    #                         {
    #                             "FMArea": "SGRO",
    #                             "FundedProgram": self.request_id.parent_id.name or '',
    #                             "Name": self.request_id.parent_id.name_request or '',
    #                             "Description": self.request_id.parent_id.short_name or '',
    #                             "ValidFrom": to_day,
    #                             "ValidTo": "",
    #                             "AuthorGroup": ""
    #                         }
    #                     ]
    #                 }
    #         }
    #         funded_program_sap_url = self.env['ir.config_parameter'].sudo().get_param(
    #             'sz2_synchronize_sap.funded_program_sap_url')
    #         headers = {
    #             'Content-type': 'application/json',
    #         }
    #         funded_program_code = ''
    #         status = False
    #         try:
    #             funded_program_req = requests.post(funded_program_sap_url, auth=auth,
    #                                                data=json.dumps(funded_program_post_data), headers=headers,
    #                                                proxies=proxyDict)
    #             result = funded_program_req.raise_for_status()
    #             funded_program_data = funded_program_req.json()
    #             if funded_program_data and funded_program_data.get('List'):
    #                 for funded_program in funded_program_data.get('List'):
    #                     status = funded_program.get('Status')
    #                     funded_program_code = funded_program.get('FundedProgram')
    #         except ValueError as e:
    #             _logger.info('Cannot get funded program data. Error: %s' % e)
    #             _logger.exception(odoo.tools.exception_to_unicode(e))
    #             result.append(odoo.tools.exception_to_unicode(e))
    #
    #         # Tạo ngân sách trên SAP
    #         detail_list = []
    #         for line in self.request_id.budget_lines:
    #             budget_line_val = {
    #                 "FundsCenter": line.fund_center_id.code or '',
    #                 "CommitmentItem": line.commitment_group_id.code or '',
    #                 "FundedProgram": self.request_id.parent_id.name or '',
    #                 "Amount": str(line.advance_amount) or '',
    #                 "TextItem": ''
    #             }
    #             detail_list.append(budget_line_val)
    #         budget_post_data = {
    #             "MT_SystemZ_BUDGETDOC_IN": {
    #                 "Header": {
    #                     "FMarea": "SGRO",
    #                     "ValueType": "B1",
    #                     "Process": "SUPL",
    #                     "DocumentType": "BAD",
    #                     "Version": "0",
    #                     "DocumentDate": to_day,
    #                     "FiscalYear": str(datetime.now().year),
    #                     "BudgetType": "A1",
    #                     "Period": str(datetime.now().month),
    #                     "HeaderText": self.request_id.parent_id.short_name or '',
    #                     "TextName": self.request_id.parent_id.short_name or ''
    #                 },
    #                 "Details": detail_list
    #             }
    #         }
    #         budget_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.budget_sap_url')
    #         headers = {
    #             'Content-type': 'application/json',
    #         }
    #         status = False
    #         try:
    #             budget_req = requests.post(budget_sap_url, auth=auth,
    #                                        data=json.dumps(budget_post_data), headers=headers,
    #                                        proxies=proxyDict)
    #             result = budget_req.raise_for_status()
    #             budget_data = budget_req.json()
    #             status = budget_data.get('Status')
    #         except ValueError as e:
    #             _logger.info('Cannot get data budget. Error: %s' % e)
    #             _logger.exception(odoo.tools.exception_to_unicode(e))
    #             result.append(odoo.tools.exception_to_unicode(e))
    #
    #     if self.request_id.parent_id.state == 'Lãnh đạo duyệt tạm ứng':
    #         # Tạo ngân sách trên SAP
    #         detail_list = []
    #         for line in self.request_id.budget_lines:
    #             continue_amount = (line.budget_amount or 0) - (line.advance_amount or 0)
    #             budget_line_val = {
    #                 "FundsCenter": line.fund_center_id.code or '',
    #                 "CommitmentItem": line.commitment_group_id.code or '',
    #                 "FundedProgram": self.request_id.parent_id.name or '',
    #                 "Amount": str(continue_amount) or '',
    #                 "TextItem": ''
    #             }
    #             detail_list.append(budget_line_val)
    #         budget_post_data = {
    #             "MT_SystemZ_BUDGETDOC_IN": {
    #                 "Header": {
    #                     "FMarea": "SGRO",
    #                     "ValueType": "B1",
    #                     "Process": "SUPL",
    #                     "DocumentType": "BAD",
    #                     "Version": "0",
    #                     "DocumentDate": to_day,
    #                     "FiscalYear": str(datetime.now().year),
    #                     "BudgetType": "A1",
    #                     "Period": str(datetime.now().month),
    #                     "HeaderText": self.request_id.parent_id.short_name or '',
    #                     "TextName": self.request_id.parent_id.short_name or ''
    #                 },
    #                 "Details": detail_list
    #             }
    #         }
    #         budget_sap_url = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.budget_sap_url')
    #         headers = {
    #             'Content-type': 'application/json',
    #         }
    #         status = False
    #         try:
    #             budget_req = requests.post(budget_sap_url, auth=auth,
    #                                        data=json.dumps(budget_post_data), headers=headers,
    #                                        proxies=proxyDict)
    #             result = budget_req.raise_for_status()
    #             budget_data = budget_req.json()
    #             status = budget_data.get('Status')
    #         except ValueError as e:
    #             _logger.info('Cannot get data budget. Error: %s' % e)
    #             _logger.exception(odoo.tools.exception_to_unicode(e))
    #             result.append(odoo.tools.exception_to_unicode(e))