# -*- coding: utf-8 -*-
from odoo import fields, models, api, _, tools
from datetime import datetime, timedelta, date
import logging
import base64
import json
from odoo.exceptions import ValidationError, MissingError
from pymongo import MongoClient
from bson import ObjectId
import calendar
from odoo.osv import expression
from odoo.http import request
import zipfile
from io import BytesIO

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = "request.request"

    active_to_noti = fields.Boolean(string=_('Active & Notified'), default=False)
    po_code = fields.Char(string=_('Po Code'))
    number_of_artifacts = fields.Integer(string='Số lượng', default=1)

    def _create_subrequests(self, created_wkf_ids=None):
        """
        Override super to pass context to prevent push notify when create sub-requests
        @param created_wkf_ids: list
        @return:
        """
        return super(RequestRequest, self.with_context(not_push_notify=True))._create_subrequests(created_wkf_ids)

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'get_user_for_assignment',
            'action_update',
            'delete_attachment',
            'get_department_for_assignment',
            'action_public_comment',
            'get_s_user_info',
            'api_action_refuse_done',
            'api_action_done',
            'api_action_wait_done'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_update': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'delete_attachment': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'start_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_cancel': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_reassign': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'api_action_refuse': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'api_action_wait_done': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'api_action_done': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'api_action_refuse_done': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_reports_info': ['sz2_servicedesk_customize.res_permissions_request_general'],  # TODO: Deprecated - Need to remove
            'get_list_notification': ['sz2_servicedesk_customize.res_permissions_request_general'],  # TODO: Deprecated - Need to remove
            'read_notification': ['sz2_servicedesk_customize.res_permissions_request_general'],  # TODO: Deprecated - Need to remove
            'create_comment_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_service_info': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_common_info': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'clone_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'statistical_quality_rating_detail': ['sz2_servicedesk_customize.res_permissions_request_general'],  # TODO: Deprecated - Need to remove
            'statistical_attitude_rating_detail': ['sz2_servicedesk_customize.res_permissions_request_general'],  # TODO: Deprecated - Need to remove
            # 'update_complete_worklist': ['sz2_servicedesk_customize.res_permissions_request_general'],  # TODO: Deprecated - Need to remove
            'get_assign_department_info': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'upload_attachment_file': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_user_for_assignment': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_department_for_assignment': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_public_comment': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_s_user_info': ['sz2_servicedesk_customize.res_permissions_request_general']
        })
        return published_action_permissions

    def delete_attachment(self, attachment_ids):
        if not attachment_ids:
            return False
        for id in attachment_ids:
            attachment = self.env['ir.attachment'].search([('id', '=', id)])
            if not attachment or attachment.res_model != 'request.request':
                raise ValidationError('Không tìm thấy tệp đính kèm')
            request_id = attachment.request_id
            if not ((request_id.status == 'started' and not request_id.parent_id and request_id.create_uid == request_id.env.user and request_id.type == 'cms') or (request_id.type in ['task', 'service_desk'] and request_id.status not in ['closed', 'flag_cancel', 'flag_reject'])):
                raise ValidationError('Không thể xoá tệp đính kèm!')
            attachment.unlink()
        return True

    def clone_request(self, source_id, user, **kwargs):
        clone_request = self.sudo().search([('id', '=', source_id)])
        if not clone_request:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không có thông tin chi tiết công việc!'),
            }

        try:
            attribute_ids = []
            attribute_obj = clone_request.attribute_ids
            for attr in attribute_obj:
                attribute_value = []
                for v in attr.line_ids.mapped('attribute_value_id'):
                    select = False
                    if v.id in clone_request.attribute_value_ids.ids:
                        select = True
                    vl = {
                        'id': v.id,
                        'name': v.name or '',
                        'code': v.code or '',
                        'select': select
                    }
                    attribute_value.append(vl)
                val = {
                    'id': attr.id,
                    'name': attr.name or '',
                    'code': attr.code or '',
                    'attribute_value': attribute_value
                }
                attribute_ids.append(val)

            # worklist = []
            # for w in clone_request.worklist_line_ids:
            #     val = {
            #         'id': w.id,
            #         'code': w.code,
            #         'name': w.name,
            #         'result': w.result or '',
            #         'completed': w.completed
            #     }
            #     worklist.append(val)
            # deliverables = []
            # for d in clone_request.deliverables_line_ids:
            #     list_attachment_url = []
            #     for att in d.attachment_ids:
            #         # ir_att_url = att.website_url
            #         ir_att_url = att.local_url
            #         web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
            #         attachment_url = (web_base_url or '') + (ir_att_url or '')
            #         att_val = {'attachment_url': attachment_url, 'file_name': att.name,
            #                    'write_date': att.write_date.strftime('%Y-%m-%d %H:%M:%S') if att.write_date else '',
            #                    'b64_file': att.datas,
            #                    'file_size': att.file_size
            #                    # 'user_name': user.partner_id.name or ''
            #                    }
            #         list_attachment_url.append(att_val)
            #     val = {
            #         'id': d.id,
            #         'code': d.code,
            #         'name': d.name,
            #         'result': d.result or '',
            #         'require_complete': d.require_complete,
            #         'completed': d.completed,
            #         'list_attachment_url': list_attachment_url,
            #     }
            #     deliverables.append(val)

            budget = []
            for b in clone_request.budget_lines:
                val = {
                    'department_id': b.department_id.id or '',
                    'department_code': b.department_id.code or '',
                    'department_name': b.department_id.name or '',
                    'fund_center_id': b.fund_center_id.id or '',
                    'fund_center_code': b.fund_center_id.code or '',
                    'fund_center_name': b.fund_center_id.name or '',
                    'cost_department_id': b.cost_department_id.id or '',
                    'cost_department_code': b.cost_department_id.code or '',
                    'cost_department_name': b.cost_department_id.name or '',
                    'commitment_group_id': b.commitment_group_id.id or '',
                    'commitment_group_code': b.commitment_group_id.code or '',
                    'commitment_group_name': b.commitment_group_id.name or '',
                    'budget_amount': b.budget_amount or 0,
                    'advance_amount': b.advance_amount or 0,
                }
                budget.append(val)

            res = {
                "name_request": clone_request.name_request or '',
                "service_id": clone_request.service_id.id or '',
                "service_name": clone_request.service_id.name or '',
                "service_code": clone_request.service_id.code or '',
                "type_id": clone_request.type_id.id or '',
                "type_name": clone_request.type_id.name or '',
                "type_code": clone_request.type_id.code or '',
                "document_type_id": clone_request.document_type_id.id or '',
                "document_type_name": clone_request.document_type_id.name or '',
                "category_id": clone_request.category_id.id or '',
                "category_name": clone_request.category_id.name or '',
                "category_code": clone_request.category_id.code or '',
                "list_attribute_id": attribute_ids,
                # "list_attribute_value_id": attr_value_ids,
                "list_attribute_value_id": [],
                "assign_department_id": clone_request.assign_department.id or '',
                "assign_department_name": clone_request.assign_department.name or '',
                "assign_department_code": clone_request.assign_department.code or '',
                "user_id": clone_request.user_id.id or '',
                "user_name": clone_request.user_id.name or '',
                "default_impact": clone_request.default_impact or '',
                "default_urgency": clone_request.default_urgency or '',
                "reason_id": clone_request.reason_id.id or '',
                "reason_name": clone_request.reason_id.name or '',
                "note": clone_request.note or '',
                "security_level": clone_request.security_level or '',
                "author_department_id": clone_request.author_department_id.id or '',
                "author_department_name": clone_request.author_department_id.name or '',
                "author_department_code": clone_request.author_department_id.code or '',
                "partner_department_id": clone_request.partner_department_id.id or '',
                "partner_department_name": clone_request.partner_department_id.name or '',
                "partner_department_code": clone_request.partner_department_id.code or '',
                "request_text": tools.html2plaintext(clone_request.request_text) or '',
                "request_text_html": clone_request.request_text or '',
                # "worklist_line_ids": worklist,
                # "deliverables_line": deliverables,
                "chanel_ids": [],
                # "allow_level_pass": clone_request.allow_level_pass or '',
                "project_management_id": clone_request.project_management_id.id or '',
                "project_management_name": clone_request.project_management_id.name or '',
                "project_id": clone_request.project_id.id or '',
                "project_name": clone_request.project_id.name or '',
                "project_code": clone_request.project_id.code or '',
                "project_name_sap": clone_request.project_id.name_sap or '',
                "budget_lines": budget,
                "short_name": clone_request.short_name or '',
                "valid_date": clone_request.valid_date.strftime(
                    '%Y-%m-%d %H:%M:%S') if clone_request.valid_date else '',
                "fund_type": clone_request.fund_type or '',
                "personal_responsible_id": clone_request.personal_responsible_id.id or '',
                "personal_responsible_name": clone_request.personal_responsible_id.name or '',
                "request_type": clone_request.type or '',
                "unit_code_id": clone_request.unit_code_id.id or '',
                "unit_code_name": clone_request.unit_code_id.name or '',
                "urgency_reason": clone_request.urgency_reason or '',
                "number_of_artifacts": clone_request.number_of_artifacts or 1
            }

            if clone_request.type != 'cms' or clone_request.type_id.undefined:
                deadline_time = ''
                if clone_request.deadline_date:
                    default_calendar = self.env.user.company_id.resource_calendar_id
                    deadline_time = (clone_request.calendar_id or default_calendar).compute_working_day(
                        from_datetime=datetime.now(),
                        delta=clone_request.bas_limit_time)
                res.update(deadline_date=deadline_time)

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Nhân bản thành công!'),
                'clone_request': res,
            }
        except ValueError as e:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không thể nhân bản công việc!',
                'reason': e
            }
            return res
        return return_data

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        """

        @param api_vals: dict - data from frontend
        @param author_department: hr.department()
        @return: dict
        """

        channel_ids = api_vals.get('channel_ids') or []
        start_stage = self.env['request.stage'].search(['|', ('started', '=', True), ('code', '=', 'BD')],
                                                       limit=1)

        vals = {
            'stage_id': start_stage.id,
            'name_request': api_vals.get('name_request', False),
            'parent_id': api_vals.get('parent_id', False),
            'service_id': api_vals.get('service_id', False),
            'type_id': api_vals.get('type_id', False),
            # 'is_private': api_vals.get('is_private', False),
            'category_id': api_vals.get('category_id', False),
            'attribute_ids': [(6, 0, [i for i in api_vals.get('list_attribute_id', []) if i])],
            'attribute_value_ids': [(6, 0, [i for i in api_vals.get('list_attribute_value_id', []) if i])],
            'assign_department': api_vals.get('assign_department_id', False),
            'author_department_id': author_department.id if author_department else False,
            'partner_department_id': api_vals.get('partner_department_id', False),
            'user_id': api_vals.get('user_id', False),
            'date_assigned': api_vals.get('date_assigned', False),
            'bas_from_date': api_vals.get('bas_from_date', False),
            'default_impact': api_vals.get('default_impact', False),
            'default_urgency': api_vals.get('default_urgency', False),
            'security_level': api_vals.get('security_level', False),
            'created_by_id': api_vals.get('created_by_id', False),
            's_user_id': api_vals.get('s_user_id', False),
            'request_text': api_vals.get('request_text', False),
            'channel_ids': [(6, 0, channel_ids)],
            'type': api_vals.get('type', False),
            # 'allow_level_pass': api_vals.get('allow_level_pass', False),
            'project_management_id': api_vals.get('project_management_id', False),
            'project_id': api_vals.get('project_id', False),
            'reason_id': api_vals.get('reason_id', False),
            'deadline_date': api_vals.get('deadline_date', False),
            'date_created': api_vals.get('date_created', False),
            'unit_code_id': api_vals.get('unit_code_id', False),
            'note': api_vals.get('note', ''),
            'returned_request_ids': [(6, 0, [i for i in api_vals.get('returned_request_ids', []) if i])],
            'related_request_ids': [(6, 0, [i for i in api_vals.get('rnoteturned_request_ids', []) if i])],
            'urgency_reason': api_vals.get('urgency_reason', ''),
            'pre_tax_value': api_vals.get('pre_tax_value', ''),
            'after_tax_value': api_vals.get('after_tax_value', ''),
            'po_code': api_vals.get('po_code', ''),
            'number_of_artifacts': api_vals.get('number_of_artifacts', 1),
            'performance_standard': api_vals.get('performance_standard', 0),
        }
        if api_vals.get('type', False) == 'cms' and api_vals.get('document_type_id', False):
            vals['document_type_id'] = api_vals.get('document_type_id', False)
        if api_vals.get('default_impact', False) == '3':
            request_password = api_vals.get('request_password', False)
            if not request_password or request_password is None:
                raise ValidationError('Bản ghi yêu cầu mật khẩu. Vui lòng nhập mật khẩu!')
            else:
                vals['request_password'] = self.get_request_encrypted_password(request_password)

        parent_request = self.search([('id', '=', api_vals.get('parent_id', False))], limit=1)
        if parent_request.id:
            vals.update(original_request_id=parent_request.id,
                        parent_stage_id=parent_request.stage_id.id)

            if parent_request.parent_id.id:
                vals.update(
                    parent_id=parent_request.parent_id.id
                )
                if parent_request.parent_id.is_private_workflow:
                    vals.update(is_private=True)

            # comment de fix bug SUAP-2136
            # if parent_request._is_single_request():
            #     vals.update(
            #         parent_id=False,
            #         inverse_additional_request_id=parent_request.id
            #     )

        return vals

    def _complete_request_info(self, api_vals):
        """

        @return:
        """
        self.ensure_one()
        request = self

        t = datetime.now()
        if request.type != 'cms':
            request.hr_rate_id = request.s_user_id.id if request.s_user_id else request.created_by_id.id,

        if request and not request.parent_id:
            update_vals = {
                'short_name': api_vals.get('short_name', ''),
                'valid_date': api_vals.get('valid_date', False),
                'budget_submission_reason_id': api_vals.get('budget_submission_reason_id', False)
            }
            if request.partner_department_id:
                update_vals.update(submission_department_id=request.partner_department_id.id,
                                   personal_responsible_id=request.s_user_id.id)
            else:
                update_vals.update(submission_department_id=request.author_department_id.id,
                                   personal_responsible_id=request.created_by_id.id)

            request.write(update_vals)

        _logger.info(
            "[LOG PERFORMANCE] Time for do some stuff after created in create_request(): %s" % (datetime.now() - t))

    def _check_start_request(self):
        """

        @return:
        """
        self.ensure_one()
        request = self
        if request.type == 'service_desk' or request.type == 'task'\
                or self.env.context.get('auto_start_request', False):
            t = datetime.now()
            kind_line_obj = request._get_workflow()
            tag_ids = kind_line_obj.get_workflow_lines(request.category_id, request.attribute_value_ids)

            _logger.info(
                "[LOG PERFORMANCE] Time for _get_workflow() in create_request(): %s" % (datetime.now() - t))

            if tag_ids:
                request.user_id = False
                t = datetime.now()
                self.with_context(force_do_action=True, auto_start_request_when_creating=True).start_request(
                    self.env.user, request.ids)
                _logger.info(
                    "[LOG PERFORMANCE] Time for start_request() in create_request(): %s" % (datetime.now() - t))
            else:
                if request.parent_id:
                    t = datetime.now()
                    request.parent_id._adjust_sla()
                    _logger.info(
                        "[LOG PERFORMANCE] Time for _adjust_sla() in create_request(): %s" % (datetime.now() - t))
                request.active_request()

    def action_create(self, api_vals):
        """function to create a request from api"""

        author_department = self.env.user.current_department_id

        error = self._validate_vals_create_request_api(api_vals)
        if error:
            raise ValidationError(error)

        t = datetime.now()
        vals = self._prepare_request_vals_from_api(api_vals, author_department)

        request = self.with_context(not_push_notify=True).create(vals)
        #Xóa draft template
        template_id = api_vals.get('template_id', False)
        template = self.env['request.template'].browse(template_id).exists()
        if template and template.auto_delete:
            template.unlink()

        _logger.info("[LOG PERFORMANCE] Time for create() in create_request(): %s" % (datetime.now() - t))

        request._complete_request_info(api_vals)

        request._check_start_request()

        return request

    def action_update(self, data):
        # if not self or not ((self.status == 'started' and not self.parent_id and self.create_uid == self.env.user and self.type == 'cms') or (self.type in ['task', 'service_desk'] and self.status not in ['closed', 'flag_cancel', 'flag_reject'])):
        #     raise ValidationError('Không thể chỉnh sửa bản ghi!')
        # SUAP-1064: cho phép cập nhật thông tin cơ bản (ko ảnh hưởng Workflow, quy tắc giao việc)
        update_vals = self._prepare_request_update_vals(data)
        if len(update_vals) > 0:
            self.write(update_vals)
        return self.id

    def _prepare_request_update_vals(self, api_vals):
        """
        Loại hồ sơ: document_type_id
        Số lượng: number_of_artifacts
        Phòng ban chủ trì: partner_department_id
        Người chủ trì: s_user_id
        Đơn vị thực hiện: assign_department
        Người thực hiện: user_id
        Phân loại thông tin: default_impact
        Mật khẩu mở tài liệu: request_password
        Tiêu đề: name_request
        Kết quả cần đạt được: expect_work_result
        Nội dung: short_name
        Deadline: deadline_date
        Định mức hiệu suất tiêu chuẩn: performance_standard
        Các trường thông tin liên quan vùng Bổ sung ngân sách: fund_lines
        Kỳ báo cáo: report_period_id
        Kỳ kế hoạch: monthly_period_id
        Kỳ năm: yearly_period_id
        Mô tả: request_text
        Giao việc theo dự án:
            Dự án: project_id
        Giao việc theo kế hoạch:
            Ngày bắt đầu công việc: bas_from_date
        """
        update_vals = {}

        # 1. Loại hồ sơ: document_type_id
        if 'document_type_id' in api_vals:
            update_vals['document_type_id'] = api_vals['document_type_id']

        # 2. Số lượng: number_of_artifacts
        if 'number_of_artifacts' in api_vals:
            update_vals['number_of_artifacts'] = api_vals['number_of_artifacts']

        # 3. Phòng ban chủ trì: partner_department_id
        if 'partner_department_id' in api_vals:
            update_vals['partner_department_id'] = api_vals['partner_department_id']

        # 4. Người chủ trì: s_user_id
        if 's_user_id' in api_vals:
            update_vals['s_user_id'] = api_vals['s_user_id']

        # 5. Đơn vị thực hiện: assign_department
        if 'assign_department' in api_vals:
            update_vals['assign_department'] = api_vals['assign_department']

        # 6. Người thực hiện: user_id
        if 'user_id' in api_vals:
            update_vals['user_id'] = api_vals['user_id']

        # 7. Phân loại thông tin: default_impact
        if 'default_impact' in api_vals:
            update_vals['default_impact'] = api_vals['default_impact']

        # 8. Mật khẩu mở tài liệu: request_password
        # Logic: Chỉ xử lý khi mức độ mật (default_impact) là '3'
        if api_vals.get('default_impact', False) == '3' and not self.check_request_creator():
            request_password = api_vals.get('request_password', False)
            if not request_password or request_password is None:
                raise ValidationError(
                    'Bản ghi yêu cầu mật khẩu. Vui lòng nhập mật khẩu!')
            else:
                update_vals['request_password'] = self.get_request_encrypted_password(request_password)

        # 9. Tiêu đề: name_request
        if 'name_request' in api_vals:
            update_vals['name_request'] = api_vals['name_request']

        # 10. Kết quả cần đạt được: expect_work_result
        if 'expect_work_result' in api_vals:
            update_vals['expect_work_result'] = api_vals['expect_work_result']

        # 11. Nội dung: short_name
        if 'short_name' in api_vals:
            update_vals['short_name'] = api_vals['short_name']

        # 12. Deadline: deadline_date
        if 'deadline_date' in api_vals:
            update_vals['deadline_date'] = api_vals['deadline_date']

        # 13. Định mức hiệu suất tiêu chuẩn: performance_standard
        if 'performance_standard' in api_vals:
            update_vals['performance_standard'] = api_vals['performance_standard']

        # 14. Các trường thông tin liên quan vùng Bổ sung ngân sách: fund_lines
        if 'fund_lines' in api_vals:
            fund_info = api_vals.get('fund_lines')
            if fund_info:
                related_fund = self.env['request.fund'].search(
                    [('id', '=', api_vals.get('related_fund_id', -1))], limit=1)
                request_fund, fund_lines = related_fund.action_create_info(fund_info)
                update_vals.update(fund_id=request_fund.id,
                                   related_fund_id=request_fund.id,
                                   fund_line_ids=[(6, 0, fund_lines.ids)])
            else:
                update_vals.update(fund_id=False, related_fund_id=False, fund_line_ids=False)

        # 15. Kỳ báo cáo: report_period_id
        if 'report_period_id' in api_vals:
            update_vals['report_period_id'] = api_vals['report_period_id']

        # 16. Kỳ kế hoạch: monthly_period_id
        if 'monthly_period_id' in api_vals:
            update_vals['monthly_period_id'] = api_vals['monthly_period_id']

        # 17. Kỳ năm: yearly_period_id
        if 'yearly_period_id' in api_vals:
            update_vals['yearly_period_id'] = api_vals['yearly_period_id']

        # 18. Giao việc theo dự án - Dự án: project_id
        if 'project_id' in api_vals:
            update_vals['project_id'] = api_vals['project_id']

        # 19. Giao việc theo kế hoạch - Ngày bắt đầu công việc: bas_from_date
        if 'bas_from_date' in api_vals:
            update_vals['bas_from_date'] = api_vals['bas_from_date']

        # --- Các trường cũ còn lại (Giữ lại để đảm bảo tính tương thích nếu có) ---
        if 'request_text' in api_vals:
            update_vals['request_text'] = api_vals['request_text']
        if 'fund_reason_id' in api_vals:
            update_vals['fund_reason_id'] = api_vals['fund_reason_id']

        return update_vals

    # validate variable api_vals for function create_request_api
    def _validate_vals_create_request_api(self, api_vals):
        type_id = api_vals.get('type_id', False)
        if not isinstance(type_id,int):
            return _("Vui lòng chọn chủ đề!")

        request_type = self.env['request.type'].search([('id', '=', type_id)])
        if not request_type:
            return _("Chủ đề không hợp lệ!")

        list_attribute_id = api_vals.get('list_attribute_id', [])
        list_attribute_value_id = api_vals.get('list_attribute_value_id', [])
        invalid_attributes = self._get_invalid_attribute(list_attribute_id, list_attribute_value_id, request_type)
        if invalid_attributes:
            return _("Vui lòng chọn giá trị cho thuộc tính %s" % [attr.name for attr in invalid_attributes])

        deadline_date = api_vals.get('deadline_date', False)
        if deadline_date:
            if isinstance(deadline_date, str):
                convert_deadline_date = datetime.strptime(deadline_date, '%Y-%m-%d %H:%M:%S')
            elif isinstance(deadline_date, datetime):
                convert_deadline_date = deadline_date
            else:
                raise ValidationError("Định dạng Deadline không đúng!")
            if convert_deadline_date < datetime.now():
                return _("Bạn không được điều chỉnh deadline nhỏ hơn thời gian hiện tại!")

    # Get attributes are not is_fund attribute and have not selected value
    def _get_invalid_attribute(self, list_attribute_id, list_attribute_value_id, request_type):
        if not list_attribute_id:
            return []

        map_data = self.env['bas.attribute.line'].search([
            ('attribute_id', 'in', list_attribute_id),
            ('attribute_value_id', 'in', list_attribute_value_id)])
        selected_value_attributes_id = map_data.mapped(lambda x: x.attribute_id.id)
        not_selected_value_attributes_id = [id for id in list_attribute_id if id not in selected_value_attributes_id]
        domain_invalid_attributes = [('id', 'in', not_selected_value_attributes_id)]
        if request_type.is_fund:
            domain_invalid_attributes.append(('is_fund', '=', False))
        invalid_attributes = self.env['bas.attribute'].search(domain_invalid_attributes)
        return invalid_attributes

    # lấy thông tin phòng ban
    def get_department_info(self, user, limit, page, filter_domain_service, keyword=None, sort='code asc'):
        domain = []
        if filter_domain_service:
            domain.append(('service_ids', '=', filter_domain_service))
        if keyword is not None:
            domain.extend(['|', ('code', 'ilike', keyword.strip()), ('name', 'ilike', keyword.strip())])
        departments = self.env['hr.department'].sudo().search(domain, order=sort)
        # list_department = []
        list_department_order = []
        number_page = int(len(departments) / limit)
        if len(departments) % limit != 0:
            number_page += 1
        if page == 1 and len(departments) == 1:
            # list_department_order = departments[:1]
            for d in departments[:1]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'name_short': d.name_short or '',
                       'name_parent': d.parent_id.name or '', 'name_grand_parent': d.parent_id.parent_id.name or ''}
                list_department_order.append(val)
        if page == 1 and len(departments) >= limit and len(departments) != 1:
            # list_department_order = list_department[:limit]
            for d in departments[:limit]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'name_short': d.name_short or '',
                       'name_parent': d.parent_id.name or '', 'name_grand_parent': d.parent_id.parent_id.name or ''}
                list_department_order.append(val)
        if page == 1 and len(departments) < limit and len(departments) != 1:
            # list_department_order = list_department
            for d in departments:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'name_short': d.name_short or '',
                       'name_parent': d.parent_id.name or '', 'name_grand_parent': d.parent_id.parent_id.name or ''}
                list_department_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(departments) and len(departments) != 1:
            # list_department_order = departments[(page - 1) * limit: page * limit]
            for d in departments[(page - 1) * limit: page * limit]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'name_short': d.name_short or '',
                       'name_parent': d.parent_id.name or '', 'name_grand_parent': d.parent_id.parent_id.name or ''}
                list_department_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(departments) and len(departments) != 1:
            # list_department_order = list_department[(page - 1) * limit:]
            for d in departments[(page - 1) * limit:]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'name_short': d.name_short or '',
                       'name_parent': d.parent_id.name or '', 'name_grand_parent': d.parent_id.parent_id.name or ''}
                list_department_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get department info successfully'),
            'list_department': list_department_order,
            'total_record': len(departments)
        }
        if not list_department_order:
            return_data['last_page'] = True
        if list_department_order and departments:
            if list_department_order[-1]['id'] == departments[-1].id:
                return_data['last_page'] = True
        return return_data

    # lấy thông tin user
    def get_user_info(self, user, filter_domain_project, limit, page):
        users = self.env['res.users'].sudo().search([('active', '=', True)], order='name asc')
        list_user = []
        list_user_order = []
        number_page = int(len(users) / limit)
        if len(users) % limit != 0:
            number_page += 1
        if page == 1 and len(users) == 1:
            # list_user = users[:1]
            for d in users[:1]:
                employee_role = ''
                if filter_domain_project:
                    employee_id = self.env['bas.project.employee'].sudo().search(
                        [('project_management_id', '=', filter_domain_project),
                         ('employee_id', '=', user.id)])
                    if employee_id:
                        employee_role = employee_id.employee_role.name or ''
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')], limit=1)
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.partner_id.name or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url,
                       'work_email': d.employee_id.work_email or '', 'barcode': d.employee_id.barcode or '',
                       'employee_role': employee_role}
                list_user_order.append(val)
        if page == 1 and len(users) >= limit and len(users) != 1:
            # list_user = users[:limit]
            for d in users[:limit]:
                employee_role = ''
                if filter_domain_project:
                    employee_id = self.env['bas.project.employee'].sudo().search(
                        [('project_management_id', '=', filter_domain_project),
                         ('employee_id', '=', user.id)])
                    if employee_id:
                        employee_role = employee_id.employee_role.name or ''
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')], limit=1)
                ir_att_url = attachment.local_url
                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                if ir_att_url:
                    # avatar_url = (web_base_url or '') + (ir_att_url or '')
                    avatar_url = attachment.datas
                else:
                    avatar_url = ''
                val = {'id': d.id, 'name': d.partner_id.name or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url,
                       'work_email': d.employee_id.work_email or '', 'barcode': d.employee_id.barcode or '',
                       'employee_role': employee_role}
                list_user_order.append(val)
        if page == 1 and len(users) < limit and len(users) != 1:
            # list_user = users
            for d in users:
                employee_role = ''
                if filter_domain_project:
                    employee_id = self.env['bas.project.employee'].sudo().search(
                        [('project_management_id', '=', filter_domain_project),
                         ('employee_id', '=', user.id)])
                    if employee_id:
                        employee_role = employee_id.employee_role.name or ''
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')], limit=1)
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.partner_id.name or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url,
                       'work_email': d.employee_id.work_email or '', 'barcode': d.employee_id.barcode or '',
                       'employee_role': employee_role}
                list_user_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(users) and len(users) != 1:
            # list_user = users[(page - 1) * limit: page * limit]
            for d in users[(page - 1) * limit: page * limit]:
                employee_role = ''
                if filter_domain_project:
                    employee_id = self.env['bas.project.employee'].sudo().search(
                        [('project_management_id', '=', filter_domain_project),
                         ('employee_id', '=', user.id)])
                    if employee_id:
                        employee_role = employee_id.employee_role.name or ''
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')], limit=1)
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.partner_id.name or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url,
                       'work_email': d.employee_id.work_email or '', 'barcode': d.employee_id.barcode or '',
                       'employee_role': employee_role}
                list_user_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(users) and len(users) != 1:
            # list_user = users[(page - 1) * limit:]
            for d in users[(page - 1) * limit:]:
                employee_role = ''
                if filter_domain_project:
                    employee_id = self.env['bas.project.employee'].sudo().search(
                        [('project_management_id', '=', filter_domain_project),
                         ('employee_id', '=', user.id)])
                    if employee_id:
                        employee_role = employee_id.employee_role.name or ''
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')], limit=1)
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.partner_id.name or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url,
                       'work_email': d.employee_id.work_email or '', 'barcode': d.employee_id.barcode or '',
                       'employee_role': employee_role}
                list_user_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get users info successfully'),
            'list_user': list_user_order,
            'total_record': len(users)
        }
        if not list_user_order:
            return_data['last_page'] = True
        if list_user_order and users:
            if list_user_order[-1]['id'] == users[-1].id:
                return_data['last_page'] = True
        return return_data

    # lấy thông tin thuộc tính, mức độ ưu tiên, quan trọng
    def get_impact_config(self, user, type_id, request_type):
        type_obj = self.env['request.type'].browse(type_id)
        impact_select = self._fields['default_impact'].selection
        impact_list = [i[0] for i in impact_select]
        if request_type == 'cms':
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get attribute configuration successfully'),
                'default_impact': impact_list,
            }
            return return_data
        if request_type == 'task':
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get attribute configuration successfully'),
                'default_impact': impact_list,
            }
            return return_data
        if request_type == 'service_desk':
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get attribute configuration successfully'),
                'default_impact': impact_list,
            }
            return return_data

    def get_urgency_config(self, user, type_id, request_type):
        type_obj = self.env['request.type'].search([('id', '=', type_id)])
        if type_obj and not type_obj.allow_urgent:
            urgency_list = ["1"]
        else:
            urgency_select = self._fields['default_urgency'].selection
            urgency_list = [u[0] for u in urgency_select]
        if request_type == 'cms':
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get attribute configuration successfully'),
                'default_urgency': urgency_list,
            }
            return return_data
        if request_type == 'task':
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get attribute configuration successfully'),
                'default_urgency': urgency_list,
            }
            return return_data
        if request_type == 'service_desk':
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get attribute configuration successfully'),
                'default_urgency': urgency_list,
            }
            return return_data

    def get_attribute_config(self, user, type_id, request_type, department_id):
        type_obj = self.env['request.type'].sudo().search([('id', '=', type_id)])
        # if request_type == 'cms' or request_type == 'service_desk':
        if type_id:
            department_id1 = self.env['hr.department'].search([('id', '=', department_id)])
            att_value_ids = department_id1.attribute_value_ids
            # attribute_obj = self.env['bas.attribute'].search([('id', 'in', type_obj.attribute_ids.ids)])
            attribute_obj = type_obj.attribute_ids
            attribute = []
            default_attribute = []
            for att in attribute_obj:
                attribute_value_obj = att.line_ids
                if att.is_submission_group and request_type == 'cms' and att_value_ids:
                    attribute_value = []
                    for v in att_value_ids:
                        if v in attribute_value_obj.mapped('attribute_value_id'):
                            attribute_value.append({'attribute_value_id': v.id, 'attribute_value': v.name or '',
                                                    'attribute_id': att.id})
                    default_attribute.append({
                        'attribute_id': att.id,
                        'attribute': att.name or '',
                        'attribute_value': attribute_value,
                    })
                else:
                    attribute_value = [{'attribute_value_id': v.attribute_value_id.id,
                                        'attribute_value': v.attribute_value_id.name or '',
                                        'attribute_id': v.attribute_id.id} for v in attribute_value_obj]
                val = {
                    'attribute_id': att.id,
                    'attribute': att.name or '',
                    'attribute_value': attribute_value
                }
                attribute.append(val)
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get attribute configuration successfully'),
                'attribute': attribute,
                'default_attribute': default_attribute,
            }
            return return_data
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Get attribute configuration fail'),
            }
            return return_data

    def get_security_level_config(self, user, type_id, request_type):
        if request_type == 'cms':
            security_select = self._fields['security_level'].selection
            security_list = [s[0] for s in security_select]
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get security configuration successfully'),
                'security_level': security_list,
            }
            return return_data

    # lấy thông tin NCN, Chủ đề, loại công việc
    def get_config_service_data(self, user, page, limit, type_menu, keyword='', check_config_request_rule=False):
        domain = []
        if check_config_request_rule:
            kpi_mcr_rule_ids = self.env['kpi.masterdata.create.request.rule'].search([])
            if kpi_mcr_rule_ids and kpi_mcr_rule_ids.service_id:
                domain = [('id', 'not in', kpi_mcr_rule_ids.service_id.ids)]
        if type_menu == 'service_desk':
            domain.append(('is_service_desk', '=', True))
        if keyword:
            keyword = keyword.strip()
            domain = expression.AND([domain, ['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)]])
        service_obj = self.env['generic.service'].sudo().search(domain, order='code asc')
        res = {}
        list_service = []
        for service in service_obj:
            val = {
                'id': service.id,
                'code': service.code,
                'name': service.name,
                'undefined': service.undefined
            }
            list_service.append(val)
        list_service_order = []
        if service_obj:
            number_page = int(len(list_service) / limit)
            if len(list_service) % limit != 0:
                number_page += 1
            if page == 1 and len(list_service) == 1:
                list_service_order = list_service[:1]
            if page == 1 and len(list_service) >= limit and len(list_service) != 1:
                list_service_order = list_service[:limit]
            if page == 1 and len(list_service) < limit and len(list_service) != 1:
                list_service_order = list_service
            if page > 1 and page <= number_page and page * limit < len(list_service) and len(list_service) != 1:
                list_service_order = list_service[(page - 1) * limit: page * limit]
            if page > 1 and page <= number_page and page * limit >= len(list_service) and len(list_service) != 1:
                list_service_order = list_service[(page - 1) * limit:]

        res.update({
            'list_service': list_service_order,
            'total_record': len(list_service)
        })
        if len(list_service_order) < limit:
            res.update({'last_page': True})
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get configuration service info successfully'),
            'info_request': res,
        }
        return return_data

    def get_config_type_data(self, user, page, limit, keyword='', check_config_request_rule=False):
        domain = []
        if check_config_request_rule:
            kpi_mcr_rule_ids = self.env['kpi.masterdata.create.request.rule'].search([])
            if kpi_mcr_rule_ids and kpi_mcr_rule_ids.type_id:
                domain = [('id', 'not in', kpi_mcr_rule_ids.type_id.ids)]
        if keyword:
            keyword = keyword.strip()
            domain = ['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)]
        type_obj = self.env['request.type'].sudo().search(domain, order='code asc')
        res = {}
        list_type = []

        for type in type_obj:
            val = {
                'id': type.id,
                'code': type.code,
                'name': type.name
            }
            list_type.append(val)
        list_type_order = []
        if type_obj:
            number_page = int(len(list_type) / limit)
            if len(list_type) % limit != 0:
                number_page += 1
            if page == 1 and len(list_type) == 1:
                list_type_order = list_type[:1]
            if page == 1 and len(list_type) >= limit and len(list_type) != 1:
                list_type_order = list_type[:limit]
            if page == 1 and len(list_type) < limit and len(list_type) != 1:
                list_type_order = list_type
            if page > 1 and page <= number_page and page * limit < len(list_type) and len(list_type) != 1:
                list_type_order = list_type[(page - 1) * limit: page * limit]
            if page > 1 and page <= number_page and page * limit >= len(list_type) and len(list_type) != 1:
                list_type_order = list_type[(page - 1) * limit:]

        res.update({
            'list_type': list_type_order,
            'total_record': len(list_type)
        })
        if len(list_type_order) < limit:
            res.update({'last_page': True})
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get configuration type info successfully'),
            'info_request': res,
        }
        return return_data

    def get_config_category_data(self, user, page, limit, keyword='', check_config_request_rule=False):
        domain = []
        if check_config_request_rule:
            kpi_mcr_rule_ids = self.env['kpi.masterdata.create.request.rule'].search([])
            if kpi_mcr_rule_ids and kpi_mcr_rule_ids.category_id:
                domain = [('id', 'not in', kpi_mcr_rule_ids.category_id.ids)]
        if keyword:
            keyword = keyword.strip()
            domain = ['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)]
        category_obj = self.env['request.category'].sudo().search(domain, order='code asc')
        res = {}
        list_category = []

        for cate in category_obj:
            val = {
                'id': cate.id,
                'code': cate.code,
                'name': cate.name
            }
            list_category.append(val)
        list_category_order = []
        if category_obj:
            number_page = int(len(list_category) / limit)
            if len(list_category) % limit != 0:
                number_page += 1
            if page == 1 and len(list_category) == 1:
                list_category_order = list_category[:1]
            if page == 1 and len(list_category) >= limit and len(list_category) != 1:
                list_category_order = list_category[:limit]
            if page == 1 and len(list_category) < limit and len(list_category) != 1:
                list_category_order = list_category
            if page > 1 and page <= number_page and page * limit < len(list_category) and len(list_category) != 1:
                list_category_order = list_category[(page - 1) * limit: page * limit]
            if page > 1 and page <= number_page and page * limit >= len(list_category) and len(list_category) != 1:
                list_category_order = list_category[(page - 1) * limit:]

        res.update({
            'list_category': list_category_order,
            'total_record': len(list_category)
        })
        if len(list_category_order) < limit:
            res.update({'last_page': True})
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get configuration category info successfully'),
            'info_request': res,
        }
        return return_data

    # đánh giá chất lượng công việc, thái độ nhân sự
    def apply_rate(self, request_id, quality_of_work, personal_attitude, user):
        request = self.sudo().search([('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
                                      ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
        if request:
            request.write({'quality_of_work': quality_of_work, 'personal_attitude': personal_attitude})
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Đã đánh giá thành công!'),
            }
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm thấy thông tin công việc!'),
            }
        return return_data

    # màn hình đề xuất điều chỉnh SLA
    def propose_sla_time(self, user, deadline_date, reason, request_id):
        # request_obj = self.sudo().search([('id', '=', request_id)])
        request_obj = self.sudo().search(
            [('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id), ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
        if not request_obj:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không có thông tin chi tiết công việc!'),
            }
            return return_data
        # diff_hour = self.env['kind.line.tag.line'].with_context(tz=False)._get_tz_hours_diff()
        log_ids = request_obj.deadline_log_ids.filtered(lambda x: x.state == 'offer')
        if log_ids:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Bạn đã đề xuất SLA và đang chờ người giao việc phê duyệt!'),
            }
            return return_data
        else:
            vals = {
                'warn_date': request_obj.bas_sla_warn_date or False,
                'deadline_date': datetime.strptime(deadline_date, '%Y-%m-%d %H:%M:%S'),
                'name': reason,
                'request_id': request_id
            }
            wizard_update_deadline = self.env['wizard.update.deadline'].create(vals)
            wizard_update_deadline.action_offer()
            self.env['bas.push.noti'].action_push_noti('change_sla', request_id)
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Đề xuất đã được gửi!'),
            }
            return return_data

    # màn hình Phê duyệt thay đổi SLA: lấy thông tin tab phê duyệt thay đổi SLA
    def get_deadline_log(self, request_id, user):
        # request_obj = self.sudo().search([('id', '=', request_id)])
        request_obj = self.env['request.request'].sudo().search([('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
                                                                 ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
        if not request_obj:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có thông tin công việc!',
            }
        # diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        try:
            log = request_obj.deadline_log_ids.filtered(lambda x: x.state == 'offer')
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': e,
            }
        if log:
            res = {
                'old_deadline_date': log[0].old_deadline_date.strftime('%Y-%m-%d %H:%M:%S') if log[
                    0].old_deadline_date else '',
                'deadline_date': log[0].deadline_date.strftime('%Y-%m-%d %H:%M:%S') if log[0].deadline_date else '',
                'reason': log[0].name or ''
            }
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get deadline log info successfully'),
                'clone_request': res,
            }
        else:
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Cannot get deadline log info!'),
            }
        return return_data

    # màn hình Phê duyệt thay đổi SLA: lấy thông tin tab đề xuất thay đổi SLA
    def get_propose_old_deadline(self, request_id, user):
        # request_obj = self.sudo().search([('id', '=', request_id)])
        request_obj = self.env['request.request'].sudo().search([('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
                                                                 ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
        if request_obj:
            res = {
                'old_deadline_date': request_obj.deadline_date.strftime('%Y-%m-%d %H:%M:%S'),
            }
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get propose old deadline successfully'),
                'clone_request': res,
            }
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không có thông tin deadline cũ!'),
            }
        return return_data

    # màn hình Phê duyệt thay đổi SLA: hd phê duyệt thay đổi
    def action_approve_or_refuse_change_sla(self, user, request_id, flag_action, reason_reject):
        # request_obj = self.sudo().search([('id', '=', request_id)])
        request_obj = self.search([('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
                                          ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
        if not request_obj:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không có thông tin chi tiết công việc!'),
            }
            return return_data
        log = request_obj.deadline_log_ids.filtered(lambda x: x.state == 'offer')
        return_data = {}
        if log:
            if flag_action == 'approve':
                log[0].action_approve()
                self.env['bas.push.noti'].action_push_noti('confirm_sla', log[0].id)
                return_data = {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Đã phê duyệt SLA!'),
                }
            if flag_action == 'refuse':
                # if not reason_reject:
                #     return_data = {
                #         'RESULT': _('ERROR'),
                #         'MESSAGE': _('Bạn phải nhập lý do từ chối !'),
                #     }
                #     return return_data
                log[0].action_refuse(reason_reject)
                self.env['bas.push.noti'].action_push_noti('refuse_sla', log[0].id)
                return_data = {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Đã từ chối SLA!'),
                }
        else:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không có đề xuất thay đổi SLA!'),
            }
        return return_data

    def _check_notify_start(self):
        """
        Check logic to notify when request need to start
        @return:
        """
        return not (not self.parent_id and self.type == 'cms')
        # return True

    def _action_start(self):
        """
        Send notify when request is created and need to start
        @return:
        """

        res = super(RequestRequest, self)._action_start()

        if self._check_notify_start():
            self.action_push_notify('start')
        return res

    # start request tu api (Tiếp nhận hồ sơ)
    def start_request(self, user, request_ids):

        domain_request = [('id', 'in', request_ids)]
        # if user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
        #     requests = self.env['request.request'].search([('id', 'in', request_ids)]).filtered(
        #         lambda l: user.current_department_id in [
        #             l.assign_department,
        #             l.assign_department.parent_id,
        #             l.author_department_id,
        #             l.author_department_id.parent_id
        #         ] or l.user_id == user)
        #
        # elif user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
        #     rule_domain = [
        #         '|', '|', '|',
        #         ('assign_department', '=', user.current_department_id.id),
        #         ('author_department_id', '=', user.current_department_id.id),
        #         ('user_id', '=', user.id),
        #         ('create_uid', '=', user.id)
        #     ]
        #     domain_request = expression.AND([domain_request, rule_domain])
        #
        #     requests = self.env['request.request'].search(domain_request)
        # elif user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
        #     domain_request = expression.AND([
        #         domain_request,
        #         ['|', '|', ('created_by_id', '=', user.id), ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)]
        #     ])
        #     requests = self.env['request.request'].search(domain_request)
        # else:
        #     requests = self.env['request.request']
        requests = self.search(domain_request)
        if not requests:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không có thông tin chi tiết công việc!'),
            }
            return return_data
        else:
            requests.action_start()
            # wizard_obj = self.env['request.wizard.start']
            # for r in requests:
            #     start_route_id = r.type_id.sub_stage_line_ids.mapped('sub_route_ids').filtered(
            #         lambda l: l.stage_from_id == r.stage_id and not l.close and l.start)
            #     if not start_route_id:
            #         return {
            #             'RESULT': _('ERROR'),
            #             'MESSAGE': _('Thiếu cấu hình giai đoạn cho loại công việc trong chủ đề!'),
            #         }
            #     wizard_id = wizard_obj.create({
            #         'request_id': r.id,
            #         'start_route_id': start_route_id.id,
            #         'response_text': r.response_text,
            #     })
            #     # Do not try..catch in model function please
            #     # TODO: Find solution for #3317,
            #     #       Since attached file is upload after request has created,
            #     #       so non-cms request don't have any attached file to copy to subtasks
            #     if not requests.parent_id and requests.type != 'cms':
            #         wizard_id.with_context(chec   k_deadline=True).action_api_start_request()
            #     else:
            #         wizard_id.action_api_start_request()
            # for req in requests:
            #     self.env['bas.push.noti'].action_push_noti('start', req.id)
            for req in requests:
                if req._check_notify_start():
                    req.action_push_notify('start')
                #SUAP-2086: Ngày bắt đầu thực tế: lấy từ thời điểm người dùng ấn button <Tiếp nhận>
                if not (not req.parent_id and req.type == 'cms'):
                    req.write({'execution_start_date': datetime.utcnow()})

        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Bạn đã tiếp nhận công việc thành công'),
            'DATA': {}
        }

        request = requests[0]
        if not request.parent_id:
            if request.type == 'cms':
                return_data.update(MESSAGE='Bạn đã gửi hồ sơ thành công')
                if request.type_undefined:
                    return_data['DATA'].update(notify_to_create_subtask=True)

        return return_data

    # action tu choi
    def api_action_refuse(self, request_id, comment, user):
        request = self.env['request.request'].sudo().search([('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
                                                             ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])

        if not request:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có thông tin công việc!',
            }

        try:
            wizard_id = self.env['request.wizard.refuse'].create({
                'request_id': request_id,
                'reason': comment,
            })
            wizard_id.action_confirm()
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không thể từ chối công việc!'),
                'reason': e
            }
        return {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Từ chối thành công!'),
            'flag_reject': self.env['request.request'].browse(request_id).flag_reject
        }

    # API tu choi xac nhan hoan thanh cong viec
    def api_action_refuse_done(self, request_id, comment=False, files=None):
        if files is None:
            files = []
        user = self.env.user

        request = self.env['request.request'].sudo().search(
            [('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
             ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])

        if not request:
            raise ValueError(_('Không tìm thấy công việc!'))

        #   Them comment li do tu choi xac nhan hoan thanh
        self.env['request.request'].with_context(request_action='action_reject_done').create_comment_request(
            user, request_id, f'Lý do từ chối hoàn thành: {comment}', files
        )

        #   Action tu choi hoan thanh
        request.action_refuse_done(comment)
        self.env['bas.push.noti'].action_push_noti('refuse_done', request_id)

        return _('Từ chối xác nhận hoàn thành thành công.')

    # action cho xac nhan hoan thanh request
    def api_action_wait_done(self, request_id, wait_done_reason='', attachment_ids=None, actual_performance=0, employee_actual_complete_date=False):
        if attachment_ids is None:
            attachment_ids = []
        user = self.env.user
        flag_waiting_done = False

        request = self.env['request.request'].sudo().search(
            [('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
             ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
        if not request:
            raise ValueError(_('Không tìm thấy công việc!'))

        waiting_done = request.action_waiting_done(wait_done_reason=wait_done_reason,
                                                   attachment_ids=attachment_ids, actual_performance=actual_performance, employee_actual_complete_date=employee_actual_complete_date)
        if waiting_done == True:
            flag_waiting_done = True

        if flag_waiting_done:
            if not (request.wkf_request or request.type == 'cms'):
                self.env['bas.push.noti'].action_push_noti('wait_done', request.id)
            return _('Xác nhận hoàn thành xong!')
        else:
            raise ValidationError(_('Xác nhận hoàn thành công việc không thành công!'))

    # action xac nhan hoan thanh request
    def api_action_done(self, request_id, done_reason='', action_type='', files=None, actual_performance=0, employee_actual_complete_date=False):
        if files is None:
            files = []

        user = self.env.user

        request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        if not request:
            raise ValueError(_('Không tìm thấy công việc!'))

        list_allowed_ids = [1, 2, 3, 4, 5, request.user_id.id, request.create_uid.id]
        if request.created_by_id:
            list_allowed_ids.append(request.created_by_id.id)
        if request.activity_user_id:
            list_allowed_ids.append(request.activity_user_id.id)
        if request.s_user_id:
            list_allowed_ids.append(request.s_user_id.id)

        if user.id not in list_allowed_ids:
            raise (_('Người dùng không có quyền thực hiện thao tác này!'))

        if request.status == 'started':
            request.env['request.request'].start_request(user, [request_id])
        if action_type == 'confirm_done':
            #   Them li do xac nhan hoan thanh
            self.env['request.request'].with_context(request_action='action_confirm_done').create_comment_request(
                user, request_id, f'Ý kiến xác nhận hoàn thành: {done_reason}', files
            )
            #   Action dong y xac nhan hoan thanh cong viec
            request.with_context(confirm_done=True).action_close(done_reason)
            # self.env['bas.push.noti'].action_push_noti('confirm_done', request.id)
        else:
            #   Action hoan thanh cong viec
            request.action_close(done_reason)
            request.write({
                'actual_performance': actual_performance,
                'employee_actual_complete_date': employee_actual_complete_date,
            })
            # self.env['bas.push.noti'].action_push_noti('done', request.id)
        if action_type == 'confirmApproved':
            return _('Phê duyệt công việc thành công.')
        else:
            return _('Hoàn thành công việc thành công.')

    def _prepare_attachment_vals(self, filename, data, model, res_id, request_action=None, **kwargs):
        """

        @param filename: string
        @param data: binary data
        @param model: string - model name
        @param res_id: int - id of destination record
        @param request_action: string - value is one of ir.attachment().request_action selection's options
        @return:
        """
        vals = {
            'name': filename,
            'datas': data,
            'res_model': model,
            'res_id': res_id,
            'type': 'binary',
            'store_fname': filename,
            'request_id': self.env.context.get('request_id', False),
            'department_id': self.env.user.current_department_id.id
        }
        if model == 'request.request':
            vals.update(request_id=res_id)
        if request_action or self.env.context.get('request_action'):
            vals.update(request_action=request_action or self.env.context['request_action'])
        return vals

    def create_attachment_request(self, filename, data, request_action, **kwargs):
        """

        @param filename:
        @param data:
        @param request_action:
        @return:
        """
        # to unzip here
        self.ensure_one()
        decode_data = base64.b64decode(data)
        stream_data = BytesIO(decode_data)
        list_mine_type_rar = ["arc", "bz", "bz2", "gz", "jar", "rar", "tar", "zip", "7z"]
        if zipfile.is_zipfile(stream_data) and self.env['ir.attachment']._get_file_type(
                decode_data) == 'Zip archive data' and filename.split('.')[-1].lower() in list_mine_type_rar:
            created_attachments = self.env['ir.attachment']
            zip_file = zipfile.ZipFile(stream_data)
            for fn in zip_file.namelist():
                fd = zip_file.read(fn)
                if not self.env['ir.attachment'].is_valid_file(fd):
                    continue
                b64fd = base64.b64encode(fd)
                _fn = '.'.join(filename.split('.')[:-1] + [fn.replace('/', '.')])
                created_attachments |= self.create_attachment_request(_fn, b64fd, request_action)
            return created_attachments

        if not request_action and not self.parent_id.id:
            request_action = 'original'
        if request_action == 'original':
            if self.parent_id.id and not self.wkf_request:
                request_action = 'additional_request'
            elif self.type == 'cms':
                request_action = 'original_cms'
            elif self.type == 'service_desk':
                request_action = 'original_service'
            else:
                request_action = 'original_task'

        return self.env['ir.attachment'].create(
            self._prepare_attachment_vals(filename, data, 'request.request', self.id, request_action, **kwargs)
        )

    # Tạo ghi chú
    def create_comment_request(self, user, request_id, comment, file):

        request = self.search([('id', '=', request_id)])
        if not request:
            raise MissingError('Không có thông tin chi tiết công việc!')

        request.check_detail_request_security()

        author_id = user.partner_id.id
        args = []
        request_attachment_ids = []
        attachment = False
        message = request.message_post(body=comment, author_id=author_id, message_type="comment",
                                       subtype_xmlid="mail.mt_note")
        for ufile in file:
            try:
                attachment_obj = self.env['ir.attachment']
                if isinstance(ufile, list):
                    if 'base64,' in ufile[1]:
                        b64str = ufile[1].split('base64,')[1]
                    else:
                        b64str = ufile[1]
                    data = b64str.encode()
                    filename = ufile[0]
                else:
                    data = base64.encodebytes(ufile.read())
                    filename = ufile.filename
                already_attachment = False
                if message:
                    already_attachment = attachment_obj.sudo().search(
                        [('name', '=', filename), ('res_id', '=', message.id), ('res_model', '=', 'mail.message')])
                if data and not already_attachment:
                    attachment = attachment_obj.create(
                        self.with_context(request_id=request.id)._prepare_attachment_vals(filename, data,
                                                                                          'mail.message', message.id)
                    )
                    request_attachment_ids.append(attachment.id)
                if data and already_attachment:
                    already_attachment.write(
                        self.with_context(request_id=request.id)._prepare_attachment_vals(filename, data,
                                                                                          'mail.message', message.id))
                    request_attachment_ids.append(already_attachment.id)
            except Exception as e:
                args.append("File upload too large %s. Please import file less than 64Mb!" % ufile.filename)
                _logger.exception("File upload too large %s. Please import file less than 64Mb!" % ufile.filename)
                res = json.dumps({
                    "jsonrpc": "2.0",
                    "id": "null",
                    "result": {
                        'RESULT': _('ERROR'),
                        'MESSAGE': _('Không thể tải lên file có dung lượng trên 64mb!'),
                        'reason': args
                    }
                })
                return res
        if request_attachment_ids:
            attachment = self.env['ir.attachment'].browse(request_attachment_ids)
        if attachment:
            message.attachment_ids = [(6, 0, attachment.ids)]
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Ghi chú thành công!'),
            'message_id': message.id
        }
        return return_data

    # lấy thông tin employee trong phòng ban
    def get_employee_info(self, department_id, date_type, limit, page, key_word):
        deadline_from = False
        deadline_to = False
        if date_type == 'current_week':
            dt = datetime.strptime(str(date.today()), '%Y-%m-%d')
            deadline_from = dt - timedelta(days=dt.weekday())
            deadline_to = deadline_from + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_week':
            dt = datetime.strptime(str(date.today() - timedelta(days=7)), '%Y-%m-%d')
            deadline_from = dt - timedelta(days=dt.weekday())
            deadline_to = deadline_from + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'current_month':
            deadline_from = datetime.strptime(str(date.today().replace(day=1)), '%Y-%m-%d')
            rng = calendar.monthrange(deadline_from.year, deadline_from.month)
            deadline_to = datetime(deadline_from.year, deadline_from.month, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_month':
            deadline_to = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=1)), '%Y-%m-%d') + timedelta(
                hours=23, minutes=59, seconds=59, microseconds=999999)
            deadline_from = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=deadline_to.day)), '%Y-%m-%d')

        if date_type == 'current_quarter':
            current_date = datetime.now()
            currQuarter = (current_date.month - 1) / 3 + 1
            deadline_from = datetime(current_date.year, 3 * int(currQuarter) - 2, 1)
            deadline_to = datetime(current_date.year, 3 * int(currQuarter) + 1, 1) + timedelta(days=-1) + timedelta(days=-1, hours=23, minutes=59,
                                                                                                                    seconds=59, microseconds=999999)

        if date_type == 'last_quarter':
            current_date = datetime.now()
            currQuarter = (current_date.month - 1) / 3 + 1
            deadline_from = datetime(current_date.year, 3 * int(currQuarter - 1) - 2, 1)
            deadline_to = datetime(current_date.year, 3 * int(currQuarter - 1) + 1, 1) + timedelta(days=-1, hours=23, minutes=59, seconds=59,
                                                                                                   microseconds=999999)

        if date_type == 'first_six_month':
            deadline_from = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
            rng = calendar.monthrange(deadline_from.year, 6)
            deadline_to = datetime(deadline_from.year, 6, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_six_month':
            deadline_from = datetime.strptime(str(date.today().replace(day=1, month=7)), '%Y-%m-%d')
            rng = calendar.monthrange(deadline_from.year, 12)
            deadline_to = datetime(deadline_from.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'year':
            deadline_from = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
            rng = calendar.monthrange(deadline_from.year, 12)
            deadline_to = datetime(deadline_from.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)
        if not deadline_from or not deadline_to:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không tìm thấy ngày tháng truyền vào!',
            }
        domain = [('active', '=', True), ('department_id', '=', department_id)]
        if key_word:
            domain += ['|', '|', ('name', 'ilike', key_word), ('barcode', 'ilike', key_word),
                       ('work_email', 'ilike', key_word)]
        employees = self.env['hr.employee'].sudo().search(domain, order='name asc')
        list_employee_order = []
        number_page = int(len(employees) / limit)
        if len(employees) % limit != 0:
            number_page += 1
        if page == 1 and len(employees) == 1:
            # list_employee_order = employees[:1]
            for d in employees[:1]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                # avatar_url = (web_base_url or '') + (ir_att_url or '')
                avatar_url = attachment.datas
                count_completed_urgency_request = 0
                count_completed_not_urgency_request = 0
                count_completed_important_request = 0
                count_completed_extremely_important_request = 0
                count_completed_total_request = 0
                average_attitude_rate = 0
                average_quality_rate = 0
                average_progress_rate = 0
                if d.user_id:
                    count_completed_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_not_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '1'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_extremely_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '3'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    completed_total_request = self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)])
                    count_completed_total_request = len(completed_total_request)

                    data = ['1', '2', '3', '4', '5']
                    # thai doi trung binh
                    total_request_attitude = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('personal_attitude', '!=', '0')])
                    total_rate_attitude = 0
                    personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
                    for rq in total_request_attitude:
                        total_rate_attitude += int(rq.personal_attitude)
                        for i in data:
                            if rq.personal_attitude == i:
                                personal_attitude[i] += int(rq.personal_attitude)
                    if total_request_attitude:
                        average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
                    else:
                        average_attitude_rate = 0

                    # chat luong trung binh
                    total_request_quality = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('quality_of_work', '!=', '0')])
                    total_rate_quality = 0
                    quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_quality:
                        total_rate_quality += int(rq.quality_of_work)
                        for i in data:
                            if rq.quality_of_work == i:
                                quality_of_work[i] += int(rq.quality_of_work)
                    if total_request_quality:
                        average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
                    else:
                        average_quality_rate = 0

                    # tien do trung binh
                    total_request_process = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('progress_rate', '!=', '0')])
                    total_rate_process = 0
                    progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_process:
                        total_rate_process += int(rq.progress_rate)
                        for i in data:
                            if rq.progress_rate == i:
                                progress_rate[i] += int(rq.progress_rate)
                    if total_request_process:
                        average_progress_rate = round(total_rate_process / len(total_request_process), 1)
                    else:
                        average_progress_rate = 0

                val = {'id': d.id, 'name': d.name or '','work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url, 'position': d.job_id.name or '',
                       'count_completed_urgency_request': count_completed_urgency_request,
                       'count_completed_not_urgency_request': count_completed_not_urgency_request,
                       'count_completed_important_request': count_completed_important_request,
                       'count_completed_extremely_important_request': count_completed_extremely_important_request,
                       'count_completed_total_request': count_completed_total_request,
                       'average_attitude_rate': average_attitude_rate, 'average_quality_rate': average_quality_rate,
                       'average_progress_rate': average_progress_rate}
                list_employee_order.append(val)
        if page == 1 and len(employees) >= limit and len(employees) != 1:
            # list_employee_order = employees[:limit]
            for d in employees[:limit]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')], limit=1)
                avatar_url = attachment.datas
                count_completed_urgency_request = 0
                count_completed_not_urgency_request = 0
                count_completed_important_request = 0
                count_completed_extremely_important_request = 0
                count_completed_total_request = 0
                average_attitude_rate = 0
                average_quality_rate = 0
                average_progress_rate = 0
                if d.user_id:
                    count_completed_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_not_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '1'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_extremely_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '3'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    completed_total_request = self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)])
                    count_completed_total_request = len(completed_total_request)

                    data = ['1', '2', '3', '4', '5']
                    # thai doi trung binh
                    total_request_attitude = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('personal_attitude', '!=', '0')])
                    total_rate_attitude = 0
                    personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
                    for rq in total_request_attitude:
                        total_rate_attitude += int(rq.personal_attitude)
                        for i in data:
                            if rq.personal_attitude == i:
                                personal_attitude[i] += int(rq.personal_attitude)
                    if total_request_attitude:
                        average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
                    else:
                        average_attitude_rate = 0

                    # chat luong trung binh
                    total_request_quality = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('quality_of_work', '!=', '0')])
                    total_rate_quality = 0
                    quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_quality:
                        total_rate_quality += int(rq.quality_of_work)
                        for i in data:
                            if rq.quality_of_work == i:
                                quality_of_work[i] += int(rq.quality_of_work)
                    if total_request_quality:
                        average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
                    else:
                        average_quality_rate = 0

                    # tien do trung binh
                    total_request_process = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('progress_rate', '!=', '0')])
                    total_rate_process = 0
                    progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_process:
                        total_rate_process += int(rq.progress_rate)
                        for i in data:
                            if rq.progress_rate == i:
                                progress_rate[i] += int(rq.progress_rate)
                    if total_request_process:
                        average_progress_rate = round(total_rate_process / len(total_request_process), 1)
                    else:
                        average_progress_rate = 0

                val = {'id': d.id, 'name': d.name or '','work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url, 'position': d.job_id.name or '',
                       'count_completed_urgency_request': count_completed_urgency_request,
                       'count_completed_not_urgency_request': count_completed_not_urgency_request,
                       'count_completed_important_request': count_completed_important_request,
                       'count_completed_extremely_important_request': count_completed_extremely_important_request,
                       'count_completed_total_request': count_completed_total_request,
                       'average_attitude_rate': average_attitude_rate, 'average_quality_rate': average_quality_rate,
                       'average_progress_rate': average_progress_rate}
                list_employee_order.append(val)
        if page == 1 and len(employees) < limit and len(employees) != 1:
            # list_employee_order = employees
            for d in employees:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')], limit=1)
                avatar_url = attachment.datas
                count_completed_urgency_request = 0
                count_completed_not_urgency_request = 0
                count_completed_important_request = 0
                count_completed_extremely_important_request = 0
                count_completed_total_request = 0
                average_attitude_rate = 0
                average_quality_rate = 0
                average_progress_rate = 0
                if d.user_id:
                    count_completed_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_not_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '1'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_extremely_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '3'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    completed_total_request = self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)])
                    count_completed_total_request = len(completed_total_request)

                    data = ['1', '2', '3', '4', '5']
                    # thai doi trung binh
                    total_request_attitude = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('personal_attitude', '!=', '0')])
                    total_rate_attitude = 0
                    personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
                    for rq in total_request_attitude:
                        total_rate_attitude += int(rq.personal_attitude)
                        for i in data:
                            if rq.personal_attitude == i:
                                personal_attitude[i] += int(rq.personal_attitude)
                    if total_request_attitude:
                        average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
                    else:
                        average_attitude_rate = 0

                    # chat luong trung binh
                    total_request_quality = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('quality_of_work', '!=', '0')])
                    total_rate_quality = 0
                    quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_quality:
                        total_rate_quality += int(rq.quality_of_work)
                        for i in data:
                            if rq.quality_of_work == i:
                                quality_of_work[i] += int(rq.quality_of_work)
                    if total_request_quality:
                        average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
                    else:
                        average_quality_rate = 0

                    # tien do trung binh
                    total_request_process = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('progress_rate', '!=', '0')])
                    total_rate_process = 0
                    progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_process:
                        total_rate_process += int(rq.progress_rate)
                        for i in data:
                            if rq.progress_rate == i:
                                progress_rate[i] += int(rq.progress_rate)
                    if total_request_process:
                        average_progress_rate = round(total_rate_process / len(total_request_process), 1)
                    else:
                        average_progress_rate = 0

                val = {'id': d.id, 'name': d.name or '','work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url, 'position': d.job_id.name or '',
                       'count_completed_urgency_request': count_completed_urgency_request,
                       'count_completed_not_urgency_request': count_completed_not_urgency_request,
                       'count_completed_important_request': count_completed_important_request,
                       'count_completed_extremely_important_request': count_completed_extremely_important_request,
                       'count_completed_total_request': count_completed_total_request,
                       'average_attitude_rate': average_attitude_rate, 'average_quality_rate': average_quality_rate,
                       'average_progress_rate': average_progress_rate}
                list_employee_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(employees) and len(employees) != 1:
            # list_employee_order = employees[(page - 1) * limit: page * limit]
            for d in employees[(page - 1) * limit: page * limit]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')], limit=1)
                avatar_url = attachment.datas
                count_completed_urgency_request = 0
                count_completed_not_urgency_request = 0
                count_completed_important_request = 0
                count_completed_extremely_important_request = 0
                count_completed_total_request = 0
                average_attitude_rate = 0
                average_quality_rate = 0
                average_progress_rate = 0
                if d.user_id:
                    count_completed_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_not_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '1'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_extremely_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '3'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    completed_total_request = self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)])
                    count_completed_total_request = len(completed_total_request)

                    data = ['1', '2', '3', '4', '5']
                    # thai doi trung binh
                    total_request_attitude = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('personal_attitude', '!=', '0')])
                    total_rate_attitude = 0
                    personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
                    for rq in total_request_attitude:
                        total_rate_attitude += int(rq.personal_attitude)
                        for i in data:
                            if rq.personal_attitude == i:
                                personal_attitude[i] += int(rq.personal_attitude)
                    if total_request_attitude:
                        average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
                    else:
                        average_attitude_rate = 0

                    # chat luong trung binh
                    total_request_quality = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('quality_of_work', '!=', '0')])
                    total_rate_quality = 0
                    quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_quality:
                        total_rate_quality += int(rq.quality_of_work)
                        for i in data:
                            if rq.quality_of_work == i:
                                quality_of_work[i] += int(rq.quality_of_work)
                    if total_request_quality:
                        average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
                    else:
                        average_quality_rate = 0

                    # tien do trung binh
                    total_request_process = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('progress_rate', '!=', '0')])
                    total_rate_process = 0
                    progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_process:
                        total_rate_process += int(rq.progress_rate)
                        for i in data:
                            if rq.progress_rate == i:
                                progress_rate[i] += int(rq.progress_rate)
                    if total_request_process:
                        average_progress_rate = round(total_rate_process / len(total_request_process), 1)
                    else:
                        average_progress_rate = 0

                val = {'id': d.id, 'name': d.name or '','work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url, 'position': d.job_id.name or '',
                       'count_completed_urgency_request': count_completed_urgency_request,
                       'count_completed_not_urgency_request': count_completed_not_urgency_request,
                       'count_completed_important_request': count_completed_important_request,
                       'count_completed_extremely_important_request': count_completed_extremely_important_request,
                       'count_completed_total_request': count_completed_total_request,
                       'average_attitude_rate': average_attitude_rate, 'average_quality_rate': average_quality_rate,
                       'average_progress_rate': average_progress_rate}
                list_employee_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(employees) and len(employees) != 1:
            # list_employee_order = employees[(page - 1) * limit:]
            for d in employees[(page - 1) * limit:]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')], limit=1)
                avatar_url = attachment.datas
                count_completed_urgency_request = 0
                count_completed_not_urgency_request = 0
                count_completed_important_request = 0
                count_completed_extremely_important_request = 0
                count_completed_total_request = 0
                average_attitude_rate = 0
                average_quality_rate = 0
                average_progress_rate = 0
                if d.user_id:
                    count_completed_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_not_urgency_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_urgency', '=', '1'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '2'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    count_completed_extremely_important_request = len(self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True), ('default_impact', '=', '3'),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)]))
                    completed_total_request = self.env['request.request'].search(
                        [('user_id', '=', d.user_id.id), ('closed', '=', True),
                         ('deadline_date', '>=', deadline_from), ('deadline_date', '<=', deadline_to)])
                    count_completed_total_request = len(completed_total_request)

                    data = ['1', '2', '3', '4', '5']
                    # thai doi trung binh
                    total_request_attitude = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('personal_attitude', '!=', '0')])
                    total_rate_attitude = 0
                    personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
                    for rq in total_request_attitude:
                        total_rate_attitude += int(rq.personal_attitude)
                        for i in data:
                            if rq.personal_attitude == i:
                                personal_attitude[i] += int(rq.personal_attitude)
                    if total_request_attitude:
                        average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
                    else:
                        average_attitude_rate = 0

                    # chat luong trung binh
                    total_request_quality = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('quality_of_work', '!=', '0')])
                    total_rate_quality = 0
                    quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_quality:
                        total_rate_quality += int(rq.quality_of_work)
                        for i in data:
                            if rq.quality_of_work == i:
                                quality_of_work[i] += int(rq.quality_of_work)
                    if total_request_quality:
                        average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
                    else:
                        average_quality_rate = 0

                    # tien do trung binh
                    total_request_process = self.env['request.request'].search(
                        [('closed', '=', True), ('user_id', '=', d.user_id.id),
                         ('actual_completion_date', '>=', deadline_from),
                         ('actual_completion_date', '<=', deadline_to),
                         ('deadline_date', '!=', False),
                         ('actual_completion_date', '!=', False),
                         ('progress_rate', '!=', '0')])
                    total_rate_process = 0
                    progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

                    for rq in total_request_process:
                        total_rate_process += int(rq.progress_rate)
                        for i in data:
                            if rq.progress_rate == i:
                                progress_rate[i] += int(rq.progress_rate)
                    if total_request_process:
                        average_progress_rate = round(total_rate_process / len(total_request_process), 1)
                    else:
                        average_progress_rate = 0

                val = {'id': d.id, 'name': d.name or '', 'work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url, 'position': d.job_id.name or '',
                       'count_completed_urgency_request': count_completed_urgency_request,
                       'count_completed_not_urgency_request': count_completed_not_urgency_request,
                       'count_completed_important_request': count_completed_important_request,
                       'count_completed_extremely_important_request': count_completed_extremely_important_request,
                       'count_completed_total_request': count_completed_total_request,
                       'average_attitude_rate': average_attitude_rate, 'average_quality_rate': average_quality_rate,
                       'average_progress_rate': average_progress_rate}
                list_employee_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Lấy thông tin nhân viên trong phòng/ban thành công'),
            'list_employee': list_employee_order,
            'total_record': len(employees)
        }
        if not list_employee_order:
            return_data['last_page'] = True
        if list_employee_order and employees:
            if list_employee_order[-1]['id'] == employees[-1].id:
                return_data['last_page'] = True
        return return_data

    # lấy thông tin employee trong phòng dự án
    def get_employee_in_project(self, project_id, limit, page):
        bas_project_employee = self.env['bas.project.employee'].sudo().search(
            [('active', '=', True), ('project_management_id', '=', project_id), ('employee_id', '!=', False)],
            order='id desc')
        list_employee_ids = []
        for bas_employee in bas_project_employee:
            d = bas_employee.employee_id
            list_employee_ids.append(d.id)
        list_employee = self.env['hr.employee'].search([('id', 'in', list_employee_ids)], order='id desc')
        list_employee_order = []
        number_page = int(len(list_employee) / limit)
        if len(list_employee) % limit != 0:
            number_page += 1
        if page == 1 and len(list_employee) == 1:
            # list_employee_order = list_employee[:1]
            for d in list_employee[:1]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                # avatar_url = (web_base_url or '') + (ir_att_url or '')
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.name or '', 'work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url}
                list_employee_order.append(val)
        if page == 1 and len(list_employee) >= limit and len(list_employee) != 1:
            # list_employee_order = list_employee[:limit]
            for d in list_employee[:limit]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                # avatar_url = (web_base_url or '') + (ir_att_url or '')
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.name or '', 'work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url}
                list_employee_order.append(val)
        if page == 1 and len(list_employee) < limit and len(list_employee) != 1:
            # list_employee_order = list_employee
            for d in list_employee:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                # avatar_url = (web_base_url or '') + (ir_att_url or '')
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.name or '', 'work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url}
                list_employee_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(list_employee) and len(list_employee) != 1:
            # list_employee_order = list_employee[(page - 1) * limit: page * limit]
            for d in list_employee[(page - 1) * limit: page * limit]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                # avatar_url = (web_base_url or '') + (ir_att_url or '')
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.name or '', 'work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url}
                list_employee_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(list_employee) and len(list_employee) != 1:
            # list_employee_order = list_employee[(page - 1) * limit:]
            for d in list_employee[(page - 1) * limit:]:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', d.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'hr.employee')],
                    limit=1)
                # ir_att_url = attachment.local_url
                # web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                # avatar_url = (web_base_url or '') + (ir_att_url or '')
                avatar_url = attachment.datas
                val = {'id': d.id, 'name': d.name or '', 'work_email': d.work_email or '', 'department_name': d.department_id.name or '',
                       'avatar_url': avatar_url}
                list_employee_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Lấy thông tin nhân viên trong dự án thành công'),
            'list_employee': list_employee_order,
            'total_record': len(list_employee)
        }
        if not list_employee_order:
            return_data['last_page'] = True
        if list_employee_order and bas_project_employee:
            if list_employee_order[-1]['id'] == bas_project_employee[-1].employee_id:
                return_data['last_page'] = True
        return return_data

    # truyen nhom chuc nang lay chu de
    def get_request_type_info(self, service_id, type_menu, limit, page):
        request_type_obj = self.env['request.type']
        try:
            if service_id:
                if type_menu == 'service_desk':
                    ar_type_ids = self.env['generic.assign.policy'].search([('type_id', '!=', False)]).mapped('type_id').ids
                    type_ids = request_type_obj.search([('service_ids', '=', service_id), ('child_ids', '=', False),
                                                        ('id', 'in', ar_type_ids), ('kind_line_ids', '!=', False)], order='code asc')
                else:
                    type_ids = request_type_obj.search([('service_ids', '=', service_id), ('child_ids', '=', False),
                                                        ('kind_line_ids', '!=', False)], order='code asc')
            else:
                if type_menu == 'service_desk':
                    ar_type_ids = self.env['generic.assign.policy'].search([('type_id', '!=', False)]).mapped('type_id').ids
                    type_ids = request_type_obj.search([('service_ids', '=', False), ('child_ids', '=', False),
                                                        ('id', 'in', ar_type_ids), ('kind_line_ids', '!=', False)], order='code asc')
                else:
                    type_ids = request_type_obj.search([('service_ids', '=', False), ('child_ids', '=', False),
                                                        ('kind_line_ids', '!=', False)], order='code asc')
        except ValueError as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Can not get request type data!',
            }
        list_type = list()
        for d in type_ids:
            if not (
                    d.categ_line_ids.filtered(lambda x: type_menu in x.mapped('type_ids').mapped('code')
                                                        or (not x.type_ids and type_menu != 'cms'))):
                continue
            val = d._get_details()
            list_type.append(val)
        list_type_order = list()
        number_page = int(len(list_type) / limit)
        if len(list_type) % limit != 0:
            number_page += 1
        if page == 1 and len(list_type) == 1:
            list_type_order = list_type[:1]
        if page == 1 and len(list_type) >= limit and len(list_type) != 1:
            list_type_order = list_type[:limit]
        if page == 1 and len(list_type) < limit and len(list_type) != 1:
            list_type_order = list_type
        if page > 1 and page <= number_page and page * limit < len(list_type) and len(list_type) != 1:
            list_type_order = list_type[(page - 1) * limit: page * limit]
        if page > 1 and page <= number_page and page * limit >= len(list_type) and len(list_type) != 1:
            list_type_order = list_type[(page - 1) * limit:]
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get request type info successfully'),
            'list_type': list_type_order,
            'total_record': len(list_type)
        }
        if not list_type_order:
            return_data['last_page'] = True
        if list_type_order and type_ids:
            if list_type_order[-1]['id'] == type_ids[-1].id:
                return_data['last_page'] = True
        return return_data

    # truyen chu de lay loai cong viec
    def get_request_category_info(self, type_id=None, type_menu=None, keyword=None, limit=None, page=None, sort=None, check_config_request_rule=False):
        if check_config_request_rule:
            kpi_mcr_rule_ids = self.env['kpi.masterdata.create.request.rule'].search([])
            category_ids = kpi_mcr_rule_ids.category_id if kpi_mcr_rule_ids else None
        else:
            category_ids = None
        domain = []
        if sort is None:
            sort = 'code'
        if type_id is not None:
            request_categories = self.env['request.category'].browse([])
            request_type_id = self.env['request.type'].sudo().search([('id', '=', type_id)])
            categ_config_id = self.env['ir.config_parameter'].sudo().get_param(
                'sz2_servicedesk_customize.request_category_for_type_undefined_id')
            if type_menu == 'cms' and request_type_id.undefined and categ_config_id:
                category_id_list = category_ids.ids if category_ids else []
                if int(categ_config_id) not in category_id_list:
                    categ_config = self.env['request.category'].browse(int(categ_config_id))
                else:
                    categ_config = self.env['request.category'].browse([])
                return_data = {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Get request category info successfully'),
                    'list_category': [{'id': categ_config.id, 'name': categ_config.name or '', 'code': categ_config.code or ''}] if categ_config else [],
                    'total_record': 1 if categ_config else 0,
                }
                return return_data

            for line in request_type_id.categ_line_ids:
                if type_menu == 'cms' and not line.kind_line_ids.filtered(lambda x: not x.department_id.id).ids:
                    continue
                if type_menu in line.type_ids.mapped('code'):
                    request_categories |= line.categ_ids
            if category_ids:
                request_categories -= category_ids
            domain.append(('id', 'in', request_categories.ids))

            # if not request_type_id.undefined:
            #     for line in request_type_id.categ_line_ids:
            #         if type_menu == 'cms' and not line.kind_line_ids.filtered(lambda x: not x.department_id.id).ids:
            #             continue
            #         if type_menu in line.type_ids.mapped('code'):
            #             request_categories |= line.categ_ids
            #     domain.append(('id', 'in', request_categories.ids))
            # else:
            #     categ_config_id = self.env['ir.config_parameter'].sudo().get_param(
            #         'sz2_servicedesk_customize.request_category_for_type_undefined_id')
            #     if type_menu == 'cms':
            #
            #         if not categ_config_id:
            #             return {
            #                 'RESULT': _('ERROR'),
            #                 'MESSAGE': 'Chưa cấu hình mặc định loại công việc khi chọn chủ đề không xác định. Xin hãy liên hệ Admin',
            #                 'STATUS_CODE': '02'
            #             }
            #         categ_config = self.env['request.category'].browse(int(categ_config_id))
            #         return_data = {
            #             'RESULT': _('SUCCESS'),
            #             'MESSAGE': _('Get request category info successfully'),
            #             'list_category': [{'id': categ_config.id, 'name': categ_config.name or '', 'code': categ_config.code or ''}],
            #             'total_record': 1
            #         }
            #         return return_data

        if keyword is not None and keyword is not False:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('code', 'ilike', keyword.strip())])

        request_categories = self.env['request.category'].search(
            domain, limit=limit, offset=((page - 1) * limit) if limit and page else None, order=sort)

        total_record = self.env['request.category'].search_count(domain)

        list_category = list()
        for d in request_categories:
            val = {'id': d.id, 'name': d.name or '', 'code': d.code or ''}
            list_category.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get request category info successfully'),
            'list_category': list_category,
            'total_record': total_record
        }
        return return_data

    def get_user_for_assignment(self, name=None, department_id=None, project_id=None, service_ids=None,
                                request_id=None, request_type=None, page=1, limit=None, get_all=True):
        """
        Get user for assignment
        Using for assign/re-assign task when creating or re-assign task
        @param name: string
        @param department_id: int - id of department or hr.department()
        @param project_id: int - id of project
        @param service_ids: int - id of nhom chuc nang
        @param request_id: int - id of request
        @param request_type: string - cms/task/service_desk
        @param page: int - page number for paging
        @param limit: int - limit records to return to client
        @param get_all:
        @return:
        """
        allowed_users = self.env['res.users']
        if project_id:
            # Filter user by project
            projects = self.env['bas.project.management'].sudo().search([('id', '=', project_id)], limit=1)
            if projects:
                allowed_users |= projects.project_employee_ids.mapped('employee_id').mapped('user_id')

        # Filter user by department
        if department_id:
            if isinstance(department_id, int):
                departments = self.env['hr.department'].sudo().search([
                    ('id', '=', department_id)])
            else:
                departments = department_id
        else:
            if get_all:
                departments = self.env['hr.department']
            else:
                departments = self.env.user.get_user_departments_for_assignment()

        if request_id:
            request = self.env['request.request'].search([('id', '=', request_id)])
            if request:
                request_type = request.root_request_id.type

        if service_ids and request_type != 'cms' and not get_all:
            services = self.env['generic.service'].search([('id', 'in', service_ids)])
            departments &= services.department_ids

        domain = [('active', '=', True)]

        if departments:
            # Nếu được gọi từ API get_assign_user_info thì department_id là records nhưng gọi thẳng API này thì
            # hiện tại đang truyền int
            department_domain = [('department_id', '=', department_id)]
            if not isinstance(department_id, int):
                department_domain = [('department_id', 'in', department_id.ids)]
            # Tìm các phòng ban kiêm nhiệm
            user_department_roles = self.env['res.user.department_roles'].search([
                ('role_id.permission_ids', '=',
                 self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id)
            ] + department_domain)
            user_ids = user_department_roles.mapped('user_id').ids

            # Tìm thêm các user có department_id trực tiếp tương ứng
            department_users = self.env['res.users'].search(department_domain).ids

            all_user_ids = list(set(user_ids + department_users))

            domain.extend([('id', 'in', all_user_ids)])

        if allowed_users:
            domain = expression.AND([domain, [('id', 'in', allowed_users.ids)]])

        if name:
            domain.extend(['|', ('partner_id.name', 'ilike', name), '|', ('login', 'ilike', name),
                           ('partner_id.email', 'ilike', name)])

        users = self.env['res.users'].search(domain,
                                             offset=(limit and page) and ((page - 1) * limit) or None,
                                             limit=limit, order='name')
        count = self.env['res.users'].search_count(domain)

        list_user = [{
            'id': u.id,
            'name': u.partner_id.name or '',
            'department_id': u.department_id.id,
            'department_name': u.department_id.name or '',
            'department_code': u.department_id.code or '',
            'work_email': u.employee_id.work_email or '',
            'barcode': u.employee_id.barcode or ''
        } for u in users]

        return_data = {
            'records': list_user,
            'total_record': count,
        }
        return return_data

    def get_department_for_assignment(self, name=None, user_id=None, service_ids=None,
                                      request_id=None, request_type=None, page=1, limit=None, get_all=True):
        """
        Get department for assignment
        Using for assign/re-assign when create task or re-assign task
        @param name:
        @param user_id:
        @param service_ids:
        @param request_id:
        @param request_type:
        @param page:
        @param limit:
        @param get_all:
        @return:
        """
        if get_all:
            domain = []
        else:
            domain = [('id', 'in', self.env.user.get_user_departments_for_assignment().ids)]
        user = None
        if isinstance(user_id, (int, str)):
            user = self.env['res.users'].search([('id', '=', user_id)])

        set_default = True
        if not user:
            set_default = False
            user = self.env.user
        else:
            # domain.append(('id', 'in', user.department_role_ids.mapped('department_id').ids))
            domain.append(('id', 'in', self.get_user_departments_for_assignment_new(user)))

        if request_id:
            request = self.env['request.request'].search([('id', '=', request_id)])
            if request:
                request_type = request.root_request_id.type

        if service_ids and request_type != 'cms' and not get_all:
            domain.append(('id', 'in', self.env['generic.service'].browse(service_ids).department_ids.ids))

        # if get_all:
        #     domain = []
        #     if isinstance(user_id, (int, str)):
        #         user = self.env['res.users'].search([('id', '=', user_id)])
        #         if user:
        #             set_default = True
        #             domain.append(('id', 'in', user.group_department_ids.mapped('department_id').ids))

        if name:
            domain.extend(['|', ('name', 'ilike', name), ('code', 'ilike', name)])

        departments = self.env['hr.department'].search(
            args=domain,
            limit=limit,
            offset=(page and limit) and ((page - 1) * limit) or None,
            order='name'
        )
        total_records = self.env['hr.department'].search_count(domain)
        list_department_order = [{
            'id': d.id,
            'name': d.name or '',
            'code': d.code or '',
            'name_short': d.name_short or '',
            'name_parent': d.parent_id.name or '',
            'name_grand_parent': d.parent_id.parent_id.name or '',
            'default': set_default and d.id in user.get_main_department().ids,
            'complete_name_org_4': d.complete_name_org_4 or ''
        } for d in departments]
        return_data = {
            'records': list_department_order,
            'total_record': total_records
        }
        return return_data

    def get_user_departments_for_assignment_new(self, user):
        """
        trả về danh sách phòng ban theo cấu hình quyền res_permissions_request_general
        """
        # user = self.env.user
        # allow_departments = user.department_role_ids.mapped('department_id')
        # get department which current user has general_general permission
        approval_permission_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id
        self.env.cr.execute(f"""
                SELECT 
        		distinct
                    "dr"."department_id"
                FROM 
                    "res_users" AS "u"
                    INNER JOIN "res_user_department_roles" AS "dr" ON "dr"."user_id" = "u"."id"
                    INNER JOIN "res_roles" AS "r" ON "dr"."role_id" = "r"."id"
                    INNER JOIN "res_role_permission_rel" AS "rp" ON "rp"."role_id" = "r"."id"
                    INNER JOIN "res_permissions" AS "p" ON "rp"."permission_id" = "p"."id"
        			where "u"."id" = %s  and "p"."id" = %s 
                """, (user.id, approval_permission_id))
        allow_departments = self.env.cr.dictfetchall()
        list_department = [number['department_id'] for number in allow_departments if number.get('department_id', False)]
        return list_department


    # Them public comment vao request cha của private request
    def action_public_comment(self, request_id=None, public_done_reason=None, files=None):
        filedatas = request.httprequest.files.getlist('files')
        if not public_done_reason:
            raise MissingError('Người dùng chưa nhập ý kiến thực hiện công khai!')

        if not request_id:
            raise MissingError('Không có thông tin công việc!')

        request_model = self.env['request.request']
        search_request = request_model.search([('id', '=', request_id)], limit=1)
        if not search_request:
            raise ValidationError(f'Không tìm thấy công việc với ID {request_id} trong hệ thống!')

        if not search_request.parent_id.id or search_request.child_ids.ids or not search_request.check_is_last_private_request():
            raise ValidationError(f'Công việc {search_request.name} không thể công khai ý kiến thực hiện!')

        if search_request.closed:
            raise ValidationError(f'Không được phép công khai ý kiến cho công việc {search_request.name} đã hoàn thành')
        if search_request.flag_reject:
            raise ValidationError(f'Không được phép công khai ý kiến cho công việc {search_request.name} đã bị từ chối')
        if search_request.flag_cancel:
            raise ValidationError(f'Không được phép công khai ý kiến cho công việc {search_request.name} đã bị hủy')
        if search_request.started:
            raise ValidationError(f'Không được phép công khai ý kiến cho công việc {search_request.name} chưa được tiếp nhận')

        self.add_file_write_reason_private_request(search_request.parent_id, filedatas,
                                                   "action_done", public_done_reason)
        return True

    # lay ng thuc hien trong man hinh tao request
    def get_assign_user_info(self, name=None, assign_department_id=None, project_management_id=None, limit=None, page=None):
        departments = self.env['hr.department'].search([('id', '=', assign_department_id)])._get_all_childs()
        result = self.get_user_for_assignment(
            name=name, department_id=departments, project_id=project_management_id, limit=limit, page=page)
        if 'records' in result:
            result['list_user'] = result.pop('records')
            result['RESULT'] = 'SUCCESS'
            result['MESSAGE'] = 'Get users list successful!'
        return result

    # tu dong dien phong ban + ng thuc hien trong man hinh tao request
    def get_assign_department_info(self, request_type, parent_id, category_id, type_id, attribute_value_ids, department_id=None):
        try:
            assign_department = False
            project_management_id = False
            user_id = False
            if not parent_id and not (project_management_id and request_type == 'task') and type_id and category_id:
                assign_rule = self.env['generic.assign.policy'].get_assignment_rule(
                    type_id, category_id, attribute_value_ids, department_id
                )
                assign_department = assign_rule.department_id
                user_id = user_id = assign_rule.assign_user_id

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Cập nhật thông tin thành công'),
                'assign_department': False,
                'user_id': False
            }
            if assign_department.id:
                return_data['assign_department'] = {'id': assign_department.id, 'name': assign_department.name}
            if user_id.id:
                return_data['user_id'] = {'id': user_id.id, 'name': user_id.name}
            return return_data
        except ValueError as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Can not get assign department data!',
                'reason': e,
            }

    # tu dong dien ng thuc hien trong man hinh tao request khi truyền phòng ban thực hiện
    def default_assign_user(self, type_id, category_id, department_id, attribute_value_ids):
        try:
            assignment_rule = self.env['generic.assign.policy'].get_assignment_rule(
                    type_id, category_id, attribute_value_ids, department_id
                )
            user_id = assignment_rule.assign_user_id

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy thông tin người thực hiện thành công'),
                'user_id': False
            }
            if user_id.id:
                return_data['user_id'] = {'id': user_id.id, 'name': user_id.name}
            return return_data
        except ValueError as e:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Can not get assign user data!',
                'reason': e,
            }

    # lấy thông tin nguoi chu tri cong viec s_user_id
    def get_s_user_info(self, limit, page, partner_department_id, keyword=False):
        try:
            users = self.env['res.users']
            if partner_department_id:
                department_id = self.env['hr.department'].sudo().search([('id', '=', partner_department_id)])
                if department_id:
                    if department_id.child_ids:
                        # users |= department_id.child_ids.member_ids.mapped('user_id')
                        users |= self.env['bas.group.department'].search([('department_id', 'in', department_id.child_ids.ids)]).mapped('user_id')
                    # users |= department_id.member_ids.mapped('user_id')
                    if users:
                        users |= self.env['bas.group.department'].search([('department_id', '=', department_id.id)]).mapped('user_id').filtered(lambda x: x.id not in users.ids)
                    else:
                        users |= self.env['bas.group.department'].search(
                            [('department_id', '=', department_id.id)]).mapped('user_id')
            if users:
                users = users.sorted(key=lambda r: r.name)
            if keyword:
                users = users.filtered(lambda a: keyword.lower() in a.name.lower())

            list_user_order = []
            number_page = int(len(users) / limit)
            if len(users) % limit != 0:
                number_page += 1
            if page == 1 and len(users) == 1:
                # list_user_order = users[:1]
                for d in users[:1]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                         ('res_model', '=', 'res.partner')], limit=1)

                    avatar_url = attachment.datas
                    val = {'id': d.id, 'name': d.partner_id.name or '',
                           'department_id': d.department_id.id,
                           'department_name': d.department_id.name or '',
                           'avatar_url': avatar_url, 'work_email': d.employee_id.work_email or '',
                           'barcode': d.employee_id.barcode or ''}
                    list_user_order.append(val)
            if page == 1 and len(users) >= limit and len(users) != 1:
                # list_user_order = users[:limit]
                for d in users[:limit]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                         ('res_model', '=', 'res.partner')], limit=1)

                    avatar_url = attachment.datas
                    val = {'id': d.id, 'name': d.partner_id.name or '',
                           'department_id': d.department_id.id,
                           'department_name': d.department_id.name or '',
                           'avatar_url': avatar_url, 'work_email': d.employee_id.work_email or '',
                           'barcode': d.employee_id.barcode or ''}
                    list_user_order.append(val)
            if page == 1 and len(users) < limit and len(users) != 1:
                # list_user_order = users
                for d in users:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                         ('res_model', '=', 'res.partner')], limit=1)

                    avatar_url = attachment.datas
                    val = {'id': d.id, 'name': d.partner_id.name or '',
                           'department_id': d.department_id.id,
                           'department_name': d.department_id.name or '',
                           'avatar_url': avatar_url, 'work_email': d.employee_id.work_email or '',
                           'barcode': d.employee_id.barcode or ''}
                    list_user_order.append(val)
            if page > 1 and page <= number_page and page * limit < len(users) and len(users) != 1:
                # list_user_order = list_user[(page - 1) * limit: page * limit]
                for d in users[(page - 1) * limit: page * limit]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                         ('res_model', '=', 'res.partner')], limit=1)

                    avatar_url = attachment.datas
                    val = {'id': d.id, 'name': d.partner_id.name or '',
                           'department_id': d.department_id.id,
                           'department_name': d.department_id.name or '',
                           'avatar_url': avatar_url, 'work_email': d.employee_id.work_email or '',
                           'barcode': d.employee_id.barcode or ''}
                    list_user_order.append(val)
            if page > 1 and page <= number_page and page * limit >= len(users) and len(users) != 1:
                # list_user_order = list_user[(page - 1) * limit:]
                for d in users[(page - 1) * limit:]:
                    attachment = self.env['ir.attachment'].sudo().search(
                        [('res_id', '=', d.partner_id.id), ('res_field', '=', 'image_128'),
                         ('res_model', '=', 'res.partner')], limit=1)

                    avatar_url = attachment.datas
                    val = {'id': d.id, 'name': d.partner_id.name or '',
                           'department_id': d.department_id.id,
                           'department_name': d.department_id.name or '',
                           'avatar_url': avatar_url, 'work_email': d.employee_id.work_email or '',
                           'barcode': d.employee_id.barcode or ''}
                    list_user_order.append(val)
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Get users info successfully'),
                'list_user': list_user_order,
                'total_record': len(users)
            }
            if not list_user_order:
                return_data['last_page'] = True
            if list_user_order and users:
                if list_user_order[-1]['id'] == users[-1].id:
                    return_data['last_page'] = True
            return return_data
        except:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không lấy được danh sách người chủ trì',
            }

    # tinh toan deadline khi user nhap lieu
    def get_request_deadline_date(self, category_id, type_id, attribute_value_ids, department_id,
                                  default_urgency, date_created=None, number_of_artifacts=1):
        """

        @param category_id:
        @param type_id:
        @param attribute_value_ids:
        @param department_id:
        @param default_urgency:
        @param date_created:
        @return:
        """
        if not date_created:
            date_created = datetime.now()
        else:
            date_created = datetime.strptime(date_created, '%Y-%m-%d %H:%M:%S')

        request_type = self.env['request.type'].search([('id', '=', type_id)])
        request_category = self.env['request.category'].search([('id', '=', category_id)])
        attribute_values = self.env['bas.attribute.value'].search([('id', 'in', attribute_value_ids)])
        department = self.env['hr.department'].search([('id', '=', department_id)])

        sla_tag = self.env['request.sla.rule'].get_rule(request_type, request_category, department, attribute_values, default_urgency)[1]
        performance_standard = 0
        sla_normal = 0
        counter_unit = {
            'id': 0,
            'name': '',
            'code': '',
        }
        assignment_rule_config_id = 0
        if sla_tag:
            if sla_tag.tag_line_id:
                rule = self.env['generic.assign.policy.rule'].search(
                    [('sla_tag_id', '=', sla_tag.tag_line_id.id)], limit=1)
                if rule:
                    performance_standard = rule.performance_standard
                    sla_normal = rule.sla_normal
                    counter_unit = {
                        'id': rule.counter_unit_id.id or 0,
                        'name': rule.counter_unit_id.name or '',
                        'code': rule.counter_unit_id.code or '',
                    }
                    assignment_rule_config_id = rule.id
            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
            from_date = date_created + timedelta(hours=diff_hour)
            deadline_date = (sla_tag._get_deadline_date(from_date, number_of_artifacts=number_of_artifacts) - timedelta(hours=diff_hour)).strftime('%Y-%m-%d %H:%M:%S')
        else:
            deadline_date = False

        return {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Got Planned Date & Deadline'),
            'deadline_date': deadline_date,
            'performance_standard': performance_standard,
            'sla_normal': sla_normal,
            'counter_unit': counter_unit,
            'assignment_rule_config_id': assignment_rule_config_id,
            'bas_from_date': date_created.strftime('%Y-%m-%d %H:%M:%S')
        }

    # API danh sách công việc bao gồm cả Nhận việc và Giao việc (không bao gồm task đã Hoàn thành, Hủy, Lưu trữ)
    def get_list_create_receive_request(self, user, limit, page):
        try:
            list_all = []
            all = self.env['request.request'].search(
                ['|', ('created_by_id', '=', user.id), ('user_id', '=', user.id), ('flag_cancel', '=', False),
                 ('closed', '=', False),
                 ('flag_active', '=', False)],
                order='id desc')
            number_page = int(len(all) / limit)
            if len(all) % limit != 0:
                number_page += 1
            for nm_rq in all:
                process = 80
                res = {
                    'id': nm_rq.id,
                    'name': nm_rq.name or '',
                    'name_request': nm_rq.name_request or '',
                    'state': nm_rq.stage_id.name or '',
                    'deadline_date': nm_rq.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if nm_rq.deadline_date else '',
                    'bas_limit_time': nm_rq.bas_limit_time or 0,
                    'state_color': nm_rq.stage_id.res_bg_color or '',
                    'type': nm_rq.type or '',
                    'process': process,
                    'started': nm_rq.started,
                    'closed': nm_rq.closed,
                    'flag_approved': nm_rq.flag_approved,
                    'flag_active': nm_rq.flag_active,
                    'flag_cancel': nm_rq.flag_cancel,
                    'waiting_done': nm_rq.waiting_done,
                    'refuse_done': nm_rq.refuse_done,
                    'request_type': nm_rq.type,
                    'user_id': nm_rq.user_id.id if nm_rq.user_id else -1,
                    'hr_rate_id': nm_rq.hr_rate_id.id if nm_rq.hr_rate_id else -1,
                    'created_by_id': nm_rq.created_by_id.id if nm_rq.created_by_id else -1
                }
                list_all.append(res)
            list_all_order = []
            if page == 1 and len(all) == 1:
                list_all_order = list_all[:1]
            if page == 1 and len(all) >= limit and len(all) != 1:
                list_all_order = list_all[:limit]
            if page == 1 and len(all) < limit and len(all) != 1:
                list_all_order = list_all
            if page > 1 and page <= number_page and page * limit < len(all) and len(all) != 1:
                list_all_order = list_all[(page - 1) * limit: page * limit]
            if page > 1 and page <= number_page and page * limit >= len(all) and len(all) != 1:
                list_all_order = list_all[(page - 1) * limit:]
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy thông tin thành công'),
                'count_list_all': len(all),
                'list_all': list_all_order,
            }
            if not list_all_order:
                return_data['last_page'] = True
            if list_all_order and all:
                if list_all_order[-1]['id'] == all[-1].id:
                    return_data['last_page'] = True
            return return_data
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': e,
            }

    def action_push_notify(self, action):
        """

        @param action: string
        @return:
        """
        self.ensure_one()
        if not self.env.context.get('create_request_batch'):
            self.env['bas.push.noti'].action_push_noti(action, self.id)

    def active_request(self):
        res = super(RequestRequest, self).active_request()
        self.action_push_notify('create')
        return res

    def active_next_request(self):
        self.ensure_one()
        for next_request in self.next_request_ids:
            if not next_request.active_to_noti and next_request.check_active():
                next_request.active_request()

    def _check_notify_close(self):
        """
        Check logic notify when request done
        @return:
        """
        return not (bool(self.child_ids.ids) and bool(self.parent_id.id))

    def check_is_root_request(self):
        return self.id == self.root_request_id.id and self.child_ids.ids

    def _action_close(self, reason=None):
        """
        Override super to notify next request when current request is closed and notify
        @return:
        """
        res = super(RequestRequest, self)._action_close(reason)
        if not res:
            return res

        if self._context.get('action_change_status_request', False):
            # Notification sẽ được gửi từ action_change_status_request_request
            if self.closed:
                self.active_next_request()
            return res

        if self._check_notify_close():
            if self._context.get('confirm_done', False):
                self.action_push_notify('confirm_done')
                # self.action_push_notify('done')
            elif self.check_is_root_request():
                # self.action_push_notify('done')
                self.action_push_notify('done_root_request')
            else:
                self.action_push_notify('done')
        if self.closed:
            self.active_next_request()
        return res

    # def action_waiting_done(self, wait_done_reason='', **kwargs):
    #     """
    #     Override to push notify for single request after `thuc hien`
    #     @param wait_done_reason:
    #     @return:
    #     """
    #     res = super(RequestRequest, self).action_waiting_done(wait_done_reason, **kwargs)
    #     if self.wkf_request or self.type == 'cms':
    #         return res
    #     self.env['bas.push.noti'].action_push_noti('wait_done', self.id)
    #     return res

    def _active_created_request(self):
        if not self.env.context.get('not_push_notify', False):
            self.active_request()

        if self.assign_department and self.partner_department_id and \
                self.assign_department.service_ids & self.partner_department_id.service_ids and\
                not self.project_management_id and self.type == 'task' and not self.tag_id and\
                self.partner_department_id.org_level - self.assign_department.org_level > 1:
            self.action_push_notify('create_over_level')

    def _hook_after_create(self):
        """
        
        @return:
        """
        super(RequestRequest, self)._hook_after_create()
        self._active_created_request()

    # def action_reject(self, reason=False):
    #     """
    #
    #     @param reason:
    #     @return:
    #     """
    #     res = super(RequestRequest, self).action_reject(reason)
    #
    #     for r in self:
    #         r.action_push_notify('refuse')
    #     return res

    def _check_notify_reject(self):
        """
        Check notify for rejecting or refusing of request
        @return:
        """
        return self.flag_reject and (not self.parent_id.id or (not self.child_ids.ids and self.active_to_noti))

    def _action_reject(self, reason=False):
        res = super(RequestRequest, self)._action_reject(reason)
        if res and self._check_notify_reject():
            if self.check_is_root_request():
                self.action_push_notify('refuse_root')
            else:
                self.action_push_notify('refuse')
        return res

    def _check_notify_cancel(self):
        """
        Check notify assigner and assignee about cancellation of request
        If request was notified for start and now it's cancelled already
        @return:
        """
        return self.flag_cancel and ((not self.child_ids.ids and self.active_to_noti) or not self.parent_id.id)

    def _action_cancel(self, cancel_stage, reason=None):
        """
        Override to push to notify about cancellation
        @param cancel_stage:
        @param reason:
        @return:
        """
        result = super(RequestRequest, self)._action_cancel(cancel_stage, reason)
        if self._check_notify_cancel() and result:
            self.action_push_notify('cancel')
        return result

    # action tu choi hoan thanh cong viec
    def action_validation(self, request_id, reason, flag_ok, user):
        request = self.env['request.request'].search([('id', '=', request_id), '|', '|', ('created_by_id', '=', user.id),
                                                      ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)], limit=1)
        if request:
            if flag_ok:
               if request.parent_id:
                    # for deliver in request.deliverables_line_ids.filtered(lambda x: x.require_complete):
                    #     if not deliver.completed:
                    #         raise ValidationError(
                    #             _('Vui lòng xác nhận hoàn thành danh mục kết quả trước khi hoàn thành công việc!'))

                    request.write({'type_validation': 'ok'})
                    # request.active_next_request()
               request.action_invitation_next_request("next_request")
            else:
                # if request.parent_id:
                    # for deliver in request.deliverables_line_ids.filtered(lambda x: x.require_complete):
                    #     if not deliver.completed:
                    #         raise ValidationError(
                    #             _('Vui lòng xác nhận hoàn thành danh mục kết quả trước khi hoàn thành công việc!'))

                request.write({'type_validation': 'reject'})

            if request.type_validation == 'reject':
                request.action_reject(reason)
                # BA: do not cancel parent request if this request was rejected
                # if request.parent_id:
                #     request.parent_id.action_cancel()
            else:
                request.action_close(reason)

        else:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm thấy công việc'),
            }

        return {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Thẩm định công việc thành công!')
        }

    # lấy thông tin danh sách Thông báo đã gửi từ mongo db
    def get_list_notification(self, user, limit, page, filter_conditions):
        list_user = [user.id]
        reason = False
        ICPSudo = self.env['ir.config_parameter'].sudo()
        mongo_user = ICPSudo.get_param('mongo_user')
        mongo_password = ICPSudo.get_param('mongo_password')
        mongo_url = ICPSudo.get_param('mongo_url')
        mongo_db = ICPSudo.get_param('mongo_db')
        mongo_collection = ICPSudo.get_param('mongo_collection')
        if not mongo_db:
            reason = 'Thiếu cấu hình mongo db name'
        if not mongo_collection:
            reason = 'Thiếu cấu hình mongo collection'
        if mongo_password and mongo_url and mongo_user:
            connection = 'mongodb://{mongo_user}:{mongo_password}@{mongo_url}{mongo_db}'.format(mongo_user=mongo_user,
                                                                                                mongo_password=mongo_password,
                                                                                                mongo_url=mongo_url,
                                                                                                mongo_db=mongo_db)
            client = False
            try:
                client = MongoClient(connection)
                client.server_info()
            except:
                reason = 'Không thể kết nối đến mongodb'
            list_data = []
            list_noti_mongo = False
            return_data = {}
            if client:
                db = client[mongo_db]
                collection = db[mongo_collection]
                find_list = {"user_id": user.id, "type": "noti"}
                if filter_conditions and 'application' in filter_conditions:
                    find_list.update({"app_code": {"$in": filter_conditions['application']}})
                if filter_conditions and 'unread' in filter_conditions:
                    read = True
                    if filter_conditions['unread'] is True:
                        read = False
                    find_list.update(read_status=read)
                cursor_list_noti_mongo = collection.find(find_list).sort("_id", -1)
                list_noti_mongo = list(cursor_list_noti_mongo)
                number_page = int(len(list_noti_mongo) / limit)
                if len(list_noti_mongo) % limit != 0:
                    number_page += 1
                if page == 1 and len(list_noti_mongo) == 1:
                    for r in list_noti_mongo[:1]:
                        list_data.append(self._get_formatted_data(r))
                if page == 1 and len(list_noti_mongo) >= limit and len(list_noti_mongo) != 1:
                    for r in list_noti_mongo[:limit]:
                        list_data.append(self._get_formatted_data(r))
                if page == 1 and len(list_noti_mongo) < limit and len(list_noti_mongo) != 1:
                    for r in list_noti_mongo:
                        list_data.append(self._get_formatted_data(r))
                if page > 1 and page <= number_page and page * limit < len(list_noti_mongo) and len(
                        list_noti_mongo) != 1:
                    for r in list_noti_mongo[(page - 1) * limit: page * limit]:
                        list_data.append(self._get_formatted_data(r))
                if page > 1 and page <= number_page and page * limit >= len(list_noti_mongo) and len(
                        list_noti_mongo) != 1:
                    for r in list_noti_mongo[(page - 1) * limit:]:
                        list_data.append(self._get_formatted_data(r))
            if not reason:
                return_data = {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Lấy thông tin danh sách thông báo thành công!'),
                    'list_notification': list_data,
                    'total_record': len(list_noti_mongo) if list_noti_mongo else 0
                }
                if list_data and list_noti_mongo:
                    if list_data[-1]['_id'] == list_noti_mongo[-1].get('_id'):
                        return_data['last_page'] = True
            else:
                return_data = {
                    'RESULT': _('ERROR'),
                    'MESSAGE': reason,
                    'reason': reason
                }
            return return_data

    def _get_formatted_data(self, noti_mongo) -> dict:
        # res_id: hien tai la id cua deadline.log -> phai lay id cua request.request
        # r.get('model')=='deadline.log'
        res_id = noti_mongo.get('res_id') or -1
        model = noti_mongo.get('model') or ''
        request_id = None
        if model == 'request.request':
            request_id = self.env['request.request'].search([('id', '=', res_id)])
        if model == 'request.rating':
            request_rating = self.env['request.rating'].search([('id', '=', res_id)])
            request_id = request_rating.request_id
            res_id = request_id.id or -1
            model = 'request.request'
        if model == 'deadline.log':
            deadline_log = self.env['deadline.log'].search([('id', '=', res_id)])
            request_id = deadline_log.request_id
            res_id = request_id.id or -1
            model = 'request.request'
        if model == 'request.follower':
            request_follower = self.env['request.follower'].search([('id', '=', res_id)])
            request_id = request_follower.request_id
            res_id = request_id.id or -1
            model = 'request.request'
        if model == 'mail.message':
            mail_message = self.env['mail.message'].search([('id', '=', res_id)])
            request_id = self.env['request.request'].search([('id', '=', mail_message.res_id)], limit=1)
            res_id = request_id.id or -1
            model = 'request.request'

        type_menu = ''
        name = ''
        name_request = ''
        if request_id:
            type_menu = request_id.type or ''
            name_request = request_id.name_request or ''
            name = request_id.name or ''
        vals = noti_mongo.copy()
        vals.update({
            'res_id': res_id,
            'model': model,
            'type_menu': type_menu,
            'name': name,
            'name_request': name_request
        })

        return vals

    # ghi đã đọc thông báo vào mongo db
    def read_notification(self, user, noti_mongo_id):
        reason = ''
        ICPSudo = self.env['ir.config_parameter'].sudo()
        mongo_user = ICPSudo.get_param('mongo_user')
        mongo_password = ICPSudo.get_param('mongo_password')
        mongo_url = ICPSudo.get_param('mongo_url')
        mongo_db = ICPSudo.get_param('mongo_db')
        mongo_collection = ICPSudo.get_param('mongo_collection')
        if not mongo_db:
            reason = 'Thiếu cấu hình mongo db name'
        if not mongo_collection:
            reason = 'Thiếu cấu hình mongo collection'
        if mongo_password and mongo_url and mongo_user:
            connection = 'mongodb://{mongo_user}:{mongo_password}@{mongo_url}{mongo_db}'.format(mongo_user=mongo_user,
                                                                                                mongo_password=mongo_password,
                                                                                                mongo_url=mongo_url,
                                                                                                mongo_db=mongo_db)
            client = False
            try:
                client = MongoClient(connection)
                client.server_info()
            except:
                reason = 'Không thể kết nối đến mongodb'
            list_noti_mongo = False
            if client:
                db = client[mongo_db]
                collection = db[mongo_collection]
                if noti_mongo_id:
                    myquery = {
                        "_id": ObjectId(noti_mongo_id)
                    }
                    newvalues = {"$set": {"read_status": True}}
                    list_noti_mongo = collection.update_many(myquery, newvalues)
            if list_noti_mongo.modified_count:
                return {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Lưu thông báo đã đọc thành công!'),
                }
            else:
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Không thể lưu dữ liệu vào database!'),
                    'reason': reason
                }

    def write(self, vals):
        if 'stage_id' in vals:
            new_stage_id = self.env['request.stage'].browse(vals['stage_id'])
            if not new_stage_id.flag_cancel and not new_stage_id.active and not new_stage_id.flag_reject:
                for r in self:
                    if r.stage_id.approved:
                        self.env['bas.push.noti'].action_push_noti('approved', r.id)
        res = super(RequestRequest, self).write(vals)
        return res

    # function lấy danh sách nhóm chức năng theo phòng ban
    def get_service_info(self, user, department_id, limit, page, key_word, check_config_request_rule=False):
        department_obj = self.env['hr.department'].search([('id', '=', department_id)])
        department_service_ids = department_obj.service_ids
        if not department_obj:
            return_data = {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm thấy thông tin phòng ban!'),
            }
            return return_data
        else:
            try:
                list_service = []
                if check_config_request_rule:
                    kpi_mcr_rule_ids = self.env['kpi.masterdata.create.request.rule'].search([])
                    if kpi_mcr_rule_ids and kpi_mcr_rule_ids.service_id:
                        service_ids = department_service_ids - kpi_mcr_rule_ids.service_id
                    else:
                        service_ids = department_service_ids
                else:
                    service_ids = department_service_ids
                if key_word:
                    all_service = self.env['generic.service'].search([('id', 'in', service_ids.ids),
                                                                      '|', ('name', 'ilike', key_word),
                                                                      ('code', 'ilike', key_word)], order='code asc')
                else:
                    all_service = self.env['generic.service'].search([('id', 'in', service_ids.ids)],
                                                                     order='code asc')
                number_page = int(len(all_service) / limit)
                if len(all_service) % limit != 0:
                    number_page += 1
                for service in all_service:
                    res = {
                        'id': service.id,
                        'name': service.name or '',
                        'code': service.code or '',
                        'undefined': service.undefined
                    }
                    list_service.append(res)
                list_all_order = []
                if page == 1 and len(all_service) == 1:
                    list_all_order = list_service[:1]
                if page == 1 and len(all_service) >= limit and len(all_service) != 1:
                    list_all_order = list_service[:limit]
                if page == 1 and len(all_service) < limit and len(all_service) != 1:
                    list_all_order = list_service
                if page > 1 and page <= number_page and page * limit < len(all_service) and len(all_service) != 1:
                    list_all_order = list_service[(page - 1) * limit: page * limit]
                if page > 1 and page <= number_page and page * limit >= len(all_service) and len(all_service) != 1:
                    list_all_order = list_service[(page - 1) * limit:]
                return_data = {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Lấy danh sách nhóm chức năng thành công!'),
                    'list_service': list_all_order,
                    'total_record': len(all_service),
                }
                if not list_all_order:
                    return_data['last_page'] = True
                if list_all_order and all_service:
                    if list_all_order[-1]['id'] == all_service[-1].id:
                        return_data['last_page'] = True
                return return_data

            except Exception as e:
                return_data = {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Lấy thông tin nhóm chức năng không thành công!'),
                }
                return return_data

    # action download file trên màn chi tiết công việc
    def action_download_file_request(self, user, request_id, attachment_ids):
        attachment_obj = self.env['ir.attachment'].sudo().search([('id', 'in', attachment_ids)])
        list_file = []
        for attach in attachment_obj:
            val = {
                'file_name': attach.name,
                'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                'file_size': attach.file_size,
                'file_type': attach.mimetype,
                'b64_file': attach.datas,
            }
            list_file.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Tải file thành công!'),
            'list_file': list_file
        }
        return return_data

    def _check_request_security(self, actions=None):
        """

        @param actions:
        @return:
        """
        self.ensure_one()
        if self.env.user.id in (self.user_id.id, self.hr_rate_id.id, self.created_by_id.id):
            return True

        for c in self.child_ids:
            if c._check_request_security():
                return True

        return False

    def get_receipt_for_noti_cancel(self):
        """
        Get receiver for cancel notification
        @return:
        """
        users = (self.created_by_id | self.s_user_id | self.user_id)
        users |= self.message_partner_ids.mapped('user_ids')
        return ','.join([str(uid) for uid in users.ids])

    def get_receiver_for_notify_cancel(self):
        """

        @return:
        """

        assigner = self.env['res.users']
        if not self.wkf_request:
            # assigner |= (self.created_by_id | self.s_user_id) - self.env.user
            assigner |= (self.created_by_id | self.s_user_id)
        assignee = self.env['res.users']
        if self.active_to_noti and not self.child_ids.ids:
            # assignee |= self.user_id - self.env.user
            assignee |= self.user_id

        users = assigner | assignee
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_sender_for_mail_cancel(self):
        """

        @return:
        """
        user = self.env.user
        return f'{user.current_department_id.name} - {user.partner_id.name}'

    def get_creator_receiver_for_email_cancel(self):
        """

        @return:
        """
        if self.wkf_request:
            user = self.env['res.users']
        else:
            user = self.created_by_id
        return user.partner_id.email_formatted or ''

    def get_author_receiver_for_email_cancel(self):
        """

        @return:
        """

        if self.wkf_request:
            user = self.env['res.users']
        else:
            user = (self.s_user_id | self.created_by_id) - self.created_by_id
        return user.partner_id.email_formatted or ''

    def _get_active_subrequest_assignees(self):
        """

        @return:
        """
        leaf_active_requests = self.search([
            ('root_request_id', '=', self.id),
            ('is_leaf', '=', True),
            ('active_to_noti', '=', True)
        ])
        return leaf_active_requests.mapped('user_id')

    def get_assignee_receiver_for_email_cancel(self):
        """

        @return:
        """
        if not self.parent_id.id and self.child_ids.ids:
            users = self._get_active_subrequest_assignees()
        elif self.child_ids.ids or not self.active_to_noti:
            users = self.env['res.users']
        else:
            users = self.user_id
        return ','.join([user.partner_id.email_formatted or '' for user in users])

    def get_creator_receiver_for_email_done(self):
        """

        @return:
        """

        users = (self.s_user_id | self.created_by_id)
        return ','.join([user.partner_id.email_formatted or '' for user in users])

    def get_email_from_for_notification_mail(self):
        """

        @return:
        """
        return self.env['ir.config_parameter'].get_param('systemz_mail.email_from_for_notification')

    def get_user_action(self):
        """

        @return:
        """
        user = self.env.user
        return f'{user.partner_id.name} - {user.current_department_id.name}'

    def get_request_detail_url(self):
        """

        @return:
        """
        frontend_url = self.env['ir.config_parameter'].get_param('web.base.fe_url')
        return f'{frontend_url}/request/detail/{self.id}'

    def get_attributes_list(self):
        attr_list = []
        attr_ids = self.attribute_ids.ids
        for attr_value in self.attribute_value_ids:
            attr = attr_value.get_single_attribute()
            if attr and attr.id in attr_ids:
                attr_list.append((attr, attr_value))
        if attr_list:
            attr_list.sort(key=lambda item: item[0].code)
        return attr_list

    def get_status_str(self):
        status_style = self.get_style_by_status()
        return status_style.get('name', '') or ''

    def get_request_name_str(self):
        if self.root_request_id.id != self.id:
            return '[{}]/ [{}]'.format(self.root_request_id.name, self.name)
        return '[{}]'.format(self.name)

    # for create
    def get_s_user_id_for_noti_create(self):
        if self.type == 'task' and self.s_user_id:
            return str(self.s_user_id.id)
        return ''

    def get_s_user_id_for_email_create(self):
        user = self.env['res.users']
        if self.type == 'task' and self.s_user_id:
            user = self.s_user_id
        return user.partner_id.email_formatted or ''

    # for reassign
    def get_reassign_reason(self):
        request_assignment = self.env['request.assignment'].search([('request_id', '=', self.id)], order='create_date desc', limit=1)
        if request_assignment:
            return request_assignment.reason or ''
        return ''

    def get_receipt_for_noti_reassign(self):
        users = self.env['res.users']
        current_user = self.env.user
        users |= self.user_id - current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_receipt_for_noti_old_reassign(self):
        users = self.env['res.users']
        current_user = self.env.user
        request_assignment = self.env['request.assignment'].search([('request_id', '=', self.id)],
                                                                   order='create_date desc', limit=1)
        if request_assignment:
            old_user = request_assignment.old_assignee_id
            users |= old_user - current_user
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_receipt_for_email_reassign(self):
        user = self.env['res.users']
        user |= self.user_id
        return user.partner_id.email_formatted or ''

    def get_old_assignee_for_email_reassign(self):
        """

        @return:
        """
        users = self.env['res.users']
        request_assignment = self.env['request.assignment'].search([('request_id', '=', self.id)], order='create_date desc', limit=1)
        if request_assignment and request_assignment.old_assignee_id:
            users |= request_assignment.old_assignee_id
        if self.env.uid in users.ids:
            users = users - self.env.user
        return ','.join([user.partner_id.email_formatted for user in users if user.partner_id.email_formatted])

    # for wait_done_sub_request
    def get_receipt_for_email_wait_done_request(self):
        """

        @return:
        """
        if self.wkf_request:
            users = self.env['res.users']
        else:
            users = (self.s_user_id | self.created_by_id)
        if self.env.uid in users.ids:
            users = users - self.env.user
        return ','.join([user.partner_id.email_formatted or '' for user in users])

    # for start
    def get_receipt_for_noti_start(self):
        users = self.env['res.users']
        # current_user = self.env.user
        users |= (self.created_by_id | self.s_user_id | self.user_id)
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_receipt_for_noti_wait_done(self):
        users = self.env['res.users']
        # current_user = self.env.user
        users |= (self.created_by_id | self.s_user_id | self.user_id)
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    # for refuse
    def get_receipt_for_noti_refuse(self):
        """

        :return:
        """
        users = self.env['res.users']
        # current_user = self.env.user
        users |= (self.created_by_id | self.s_user_id | self.user_id)
        users |= self.message_partner_ids.mapped('user_ids')
        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def get_receipt_for_mail_refuse(self):
        emails = ''
        users = self.env['res.users']
        users |= (self.created_by_id | self.s_user_id)
        if users:
            emails = ','.join([user.partner_id.email_formatted or '' for user in users])
        return emails

    def get_assignee_email_to_for_created_request(self):
        """

        @return:
        """
        return self.user_id.email_formatted or ''

    def get_receiver_for_bypass_rejection_mail(self):
        """

        @return:
        """
        return self.user_id.employee_id.parent_id.user_id.email_formatted or ''

    def get_assignee_receiver_for_creating_notify(self):
        """

        @return:
        """
        return self.user_id.id or ''

    def get_receiver_for_bypass_rejection_notify(self):
        """

        @return:
        """
        return self.user_id.employee_id.parent_id.user_id.id or ''

    def get_receiver_for_approved_request_notify(self):
        """

        @return:
        """
        # users = (self.created_by_id | self.s_user_id | self.user_id) - self.env.user
        users = (self.created_by_id | self.s_user_id | self.user_id)
        users |= self.message_partner_ids.mapped('user_ids')
        return ','.join([str(uid) for uid in users.ids])

    def get_receiver_for_closed_request_notify(self):
        """

        @return:
        """
        # users = (self.created_by_id | self.s_user_id | self.user_id) - self.env.user
        users = (self.created_by_id | self.s_user_id | self.user_id)
        users |= self.message_partner_ids.mapped('user_ids')
        return ','.join([str(uid) for uid in users.ids])

    def get_receiver_for_confirmed_request_notify(self):
        """

        @return:
        """
        # user = self.user_id - self.env.user
        users = (self.created_by_id | self.s_user_id | self.user_id)
        users |= self.message_partner_ids.mapped('user_ids')
        return ','.join([str(uid) for uid in users.ids])
        # return user.id or ''

    def get_receiver_for_confirmed_request_email(self):
        """

        @return:
        """
        user = self.user_id
        return user.partner_id.email_formatted or ''

    def get_receiver_for_reject_done_request_notify(self):
        """

        @return:
        """
        # user = self.user_id - self.env.user
        users = self.user_id | self.created_by_id | self.s_user_id
        users |= self.message_partner_ids.mapped('user_ids')
        return ','.join([str(uid) for uid in users.ids])

    def get_request_type_value_notify(self):
        self.ensure_one()
        if self.root_request_id.id == self.id:
            if self.type == 'cms':
                return 'Hồ sơ'
            elif self.type == 'task':
                return 'Công việc'
            elif self.type == 'service_desk':
                return 'Dịch vụ hỗ trợ'
            else:
                return ''
        else:
            return "Công việc"

    def get_receiver_for_reject_done_request_mail(self):
        """

        @return:
        """
        user = self.user_id
        return user.partner_id.email_formatted or ''

    def get_receiver_for_done_root_request_mail(self):
        users = self.env['res.users']
        users |= self.s_user_id | self.created_by_id
        child_ids = self.search([('root_request_id', '=', self.id), ('is_leaf', '=', True)])
        for child in child_ids:
            users |= child.user_id
        emails = ''
        if users:
            emails = ','.join([user.partner_id.email_formatted or '' for user in users])
        return emails

    def get_receiver_for_done_root_request_notify(self):
        users = self.env['res.users']
        users |= self.s_user_id | self.created_by_id
        child_ids = self.search([('root_request_id', '=', self.id), ('is_leaf', '=', True)])
        for child in child_ids:
            users |= child.user_id
        return ','.join([str(uid) for uid in users.ids])

    def get_text_content_deadline_email_sla(self):
        if self.root_request_id.id == self.id:
            return ''
        search_deadline_log = self.env['deadline.log'].search([('request_id', '=', self.id)], order='create_date desc',
                                                              limit=1)
        if not search_deadline_log:
            return ''
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        old_deadline = (search_deadline_log[0].old_deadline_date + timedelta(
            hours=diff_hour)).strftime('%Y-%m-%d %H:%M')
        new_deadline = (search_deadline_log[0].deadline_date + timedelta(
            hours=diff_hour)).strftime('%Y-%m-%d %H:%M')
        return _(f"Deadline cũ: {old_deadline} -> Deadline mới: {new_deadline}")

    def add_file_write_reason_private_request(self, request_obj, files, request_action, public_reason):
        for att in files:
            attachment = request_obj.create_attachment_request(
                    att.filename, base64.b64encode(att.stream.read()), request_action
                )
            attachment.write({
                    "public": True,
                    "is_approval": True
            })
        request_obj.write({'done_reason': public_reason})
        return True

    def get_request_type_code(self):
        scf_po_code = self.env['ir.config_parameter'].sudo().get_param('sz2_mobile_app_api.scf_po_code', False)
        return_data = []
        if scf_po_code:
            return_data = list(set(scf_po_code.split("/")))
        return return_data

