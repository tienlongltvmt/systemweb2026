# Created by trananhdung on 07/11/2023
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.tools.misc import get_lang
from odoo.exceptions import ValidationError

class RequestRequestV2(models.Model):
    _inherit = 'request.request'

    def _get_published_model_action(self):
        published_model_action = super(RequestRequestV2, self)._get_published_model_action()
        published_model_action.extend([
            'get_request_attachment',
            'get_rating_infor_request',
            'get_request_fund_info',
            'get_request_offer_changes',
            'get_request_messages',
            'get_request_general_info',
            'get_request_child_details',
            'get_request_subtasks',
            'get_request_subtask_detail',
            'get_request_additional_requests',
            'get_views_for_detail_api',
            'get_data_for_detail_api_v2',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequestV2, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_request_attachment': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_rating_infor_request': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_fund_info': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_offer_changes': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_messages': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_general_info': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_child_details': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_subtasks': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_subtask_detail': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_request_additional_requests': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_views_for_detail_api': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_data_for_detail_api_v2': ['sz2_servicedesk_customize.res_permissions_request_general'],
        })
        return published_action_permissions

    def get_request_detail_data_v2(self, get_children=False, limit_recs=False):
        # TODO: not hard code for lang in context, need to check current lang first
        self = self.with_context(lang='vi_VN')

        self.ensure_one()
        rec = self

        # base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        # base_image_url = base_url + '/web/image/user_avatar/%s'

        lang = get_lang(self.env)

        create_uid = rec.s_user_id if rec.s_user_id else rec.create_uid
        create_uid_email = False
        if not create_uid.email:
            employee_create = self.env['hr.employee'].search([('user_id', '=', create_uid.id)], limit=1)
            if employee_create:
                create_uid_email = employee_create.work_email

        user_id_email = False
        if not rec.user_id.email:
            employee_assign = self.env['hr.employee'].search([('user_id', '=', rec.user_id.id)], limit=1)
            if employee_assign:
                user_id_email = employee_assign.work_email
        type_label_dict = dict(self._fields['type']._description_selection(self.env))
        returned_requests = []
        for returned_request in rec.root_request_id.related_request_ids:
            returned_requests.append({
                "id": returned_request.id,
                "name": returned_request.name,
                "name_request": returned_request.name_request,
                "state": returned_request.get_style_by_status(),
            })

        rework_requests = []
        for rework_request in rec.root_request_id.rework_request_ids:
            rework_requests.append({
                "id": rework_request.id,
                "name": rework_request.name,
                "name_request": rework_request.name_request,
                "state": rework_request.get_style_by_status(),
            })
        parent = {}
        if rec.parent_id.id:
            parent = {
                'id': rec.parent_id.id,
                'name': rec.parent_id.name,
                'display_type': rec.parent_id.display_type,
                'type': {
                    'code': rec.parent_id.type or '',
                    'name': type_label_dict.get(rec.parent_id.type, ''),
                },
            }
        process_date = ''
        if not rec.child_ids.ids:
            process_date = rec._get_date_modified()

        project = {}
        if rec.project_id:
            project = {
                'id': rec.project_id.id,
                'name': rec.project_id.name,
                'code': rec.project_id.code,
                'name_sap': rec.project_id.name_sap,
            }
        last_approval_request = self.get_last_approval_request()
        is_priority = False
        search_pin_request = self.env['information.pin.record'].search(
            [('pin_record_id', '=', rec.id), ('user_id', '=', self.env.uid), ('res_model', '=', 'request.request')],
            limit=1)
        domain_action = [
            ('request_id', '=', last_approval_request.id)
        ]

        request_action_reason = self.env['request.action.reason'].search(domain_action, order='action_date desc', limit=1)
        actual_completion_date = last_approval_request.actual_completion_date
        if request_action_reason:
            actual_completion_date = request_action_reason.action_date
        if search_pin_request:
            is_priority = True
        res = {
            'state': rec.get_style_by_status(),
            "name_request": rec.name_request,
            "name": rec.name,
            "is_private": rec.is_private,
            "is_priority": is_priority,
            'last_approval_request': last_approval_request and {
                'id': last_approval_request.id,
                'name': last_approval_request.name,
                'user_id': {
                    'id': last_approval_request.user_id.id,
                    'name': last_approval_request.user_id.name,
                    'login': last_approval_request.user_id.user_id.login,
                    'avatar': last_approval_request.user_id.get_avatar_url(),
                },
                'department_id': {
                    'id': last_approval_request.assign_department.id,
                    'name': last_approval_request.assign_department.name,
                    'code': last_approval_request.assign_department.code,
                    'parent_name': last_approval_request.assign_department.parent_id.name,
                    'parent_code': last_approval_request.assign_department.parent_id.code
                },
                'actual_completion_date': lang.get_format_datetime_for_api(actual_completion_date,
                                                                           type='datetime_format') or '',
                'reason': last_approval_request.get_reason_by_status()
            } or None,
            'type': {
                'code': rec.type or '',
                'name': type_label_dict.get(rec.type, ''),
            },
            'display_type': rec.display_type,
            "id": rec.id,
            'project_id': project,
            'milestone_id': {
                'id': rec.milestone_id.id or '',
                'name': rec.milestone_id.name or ''
            },
            "create_uid": {
                "id": create_uid.id,
                "name": create_uid.name or '',
                "status": self._employee_status_info(create_uid.employee_id.employee_status),
                "avatar": create_uid.get_avatar_url(),
                "login": create_uid.login,
                "email": create_uid.email or create_uid_email,
                'user_department_id': {
                    'id': create_uid.current_department_id.id,
                    'name': create_uid.current_department_id.name,
                    'code': rec.create_uid.current_department_id.code or '',
                }
            },
            'urgency_reason': rec.urgency_reason,
            'root_request_id': {
                'id': rec.root_request_id.id or 0,
                'name': rec.root_request_id.name or '',
            },
            'original_request_id': {
                'id': rec.original_request_id.id or 0,
                'name': rec.original_request_id.name or ''
            },
            'request_text': rec.request_text,
            'date_modified': rec._get_date_modified(),
            'partner_name': rec.partner_name or '',
            'contract_department_sign': rec.contract_department_sign or '',
            'note': rec.note or '',
            'related_fund_id': {
                'id': rec.related_fund_request_id and rec.related_fund_id.id or 0,
                'name': rec.related_fund_request_id and rec.related_fund_id.name or '',
            },
            'fund_reason_id': {
                'id': rec.fund_reason_id.id,
                'name': rec.fund_reason_id.name,
            },
            'performance_standard': rec.performance_standard,
            'number_of_artifacts': rec.number_of_artifacts,
            'actual_performance': rec.actual_performance,
            'employee_actual_complete_date': lang.get_format_datetime_for_api(rec.employee_actual_complete_date,
                                                                           type='datetime_format') or '',
            'counter_unit': {
                'id': rec.counter_unit_id.id or 0,
                'name': rec.counter_unit_id.name or '',
                'code': rec.counter_unit_id.code or '',
            },
            'document_type_id': {
                'id': rec.document_type_id.id or 0,
                'name': rec.document_type_id.name or '',
            },
            'has_fund_advance': rec.has_fund_advance,
            'sla_status': rec.get_sla_status(),
            'type_undefined': rec.type_undefined,
            'returned_request_ids': returned_requests,
            'rework_request_ids': rework_requests,
            'parent_id': parent,
            'process_date': process_date,
            'follower_ids': self._get_follower_details(),
            'pre_tax_value': rec.pre_tax_value,
            'after_tax_value': rec.after_tax_value
        }
        res.update(allow_public_protected_attachments=self._is_allow_public_protected_attachment())
        return res

    def get_data_for_detail_api_v2(self, org_level=4, view_type='web', request_password=None):
        rec = self

        rec.check_detail_request_security()

        # check password
        if rec.default_impact == '3' and self.env.user.id != rec.create_uid.id:
            if request_password is None or not request_password:
                raise ValidationError('Mật khẩu không hợp lệ. Vui lòng kiểm tra lại mật khẩu!')
            else:
                if not rec.check_request_password(request_password):
                    raise ValidationError('Mật khẩu không hợp lệ. Vui lòng kiểm tra lại mật khẩu!')

        # TODO: Move child request info to new API

        data = rec.get_request_detail_data_v2(get_children=True)

        return {
            'DATA': data,
            # 'VIEW': rec.get_views(view_type=view_type),
        }
        
    def get_views_for_detail_api(self, org_level=4, view_type='web'):
        rec = self

        rec.check_detail_request_security()

        # TODO: Move child request info to new API

        # data = rec.get_request_detail_data_v2(get_children=True)

        return {
            'VIEW': rec.get_views(view_type=view_type),
        }

    def get_request_general_info(self):
        self = self.with_context(lang='vi_VN')
        self.ensure_one()
        rec = self
        rec.check_detail_request_security()
        lang = get_lang(self.env)
        # muc do uu tien
        attribute_value = []
        default_urgency_label_dict = dict(self._fields['default_urgency']._description_selection(self.env))
        default_urgency = []
        for selection in default_urgency_label_dict.keys():
            if selection == "2":
                allow_urgency = self.check_allow_urgency()
                if not allow_urgency:
                    continue
            default_urgency.append({
                'code': selection,
                'name': default_urgency_label_dict.get(selection, ''),
                'active': rec.default_urgency == selection,
            })
        # don vi phe duyet ,he thong phan mem
        for attr_val in rec.attribute_value_ids:
            attr_line = self.env['bas.attribute.line'].search([('attribute_value_id', '=', attr_val.id)], limit=1)
            attribute_value.append({
                "id": attr_val.id,
                "code": attr_val.code,
                "name": attr_val.name,
                "attribute": {
                    "id": attr_line.attribute_id.id,
                    "code": attr_line.attribute_id.code,
                    "name": attr_line.attribute_id.name
                }
            })
        # muc do quan trong
        default_impact_label_dict = dict(self._fields['default_impact']._description_selection(self.env))
        default_impact = []
        for selection in default_impact_label_dict.keys():
            default_impact.append({
                'name': default_impact_label_dict.get(selection, ''),
                'code': selection,
                'active': rec.default_impact == selection[0],
            })
        # phong ban yeu cau
        if rec.partner_department_id:
            author_department_id = {
                "id": rec.partner_department_id.id or 0,
                "name": rec.partner_department_id.name or '',
                "code": rec.partner_department_id.code or '',
            }
        else:
            author_department_id = {
                "id": rec.author_department_id.id or 0,
                "name": rec.author_department_id.name or '',
                "code": rec.author_department_id.code or '',
            }
        user_id_email = False
        if not rec.user_id.email:
            employee_assign = self.env['hr.employee'].search([('user_id', '=', rec.user_id.id)], limit=1)
            if employee_assign:
                user_id_email = employee_assign.work_email
        res = {
            "service_id": {
                "id": rec.service_id.id,
                "name": rec.service_id.name,
                "code": rec.service_id.code,
            },
            'project_management_id': {
                'id': rec.project_management_id.id or 0,
                'name': rec.project_management_id.name or '',
            },
            "category_id": {
                "id": rec.category_id.id,
                "name": rec.category_id.name,
                "code": rec.category_id.code
            },
            'request_type': {
                'id': rec.type_id.id or 0,
                'name': rec.type_id.name or '',
                'undefined': rec.type_id.undefined
            },

            "assign_department_id": {
                "id": rec.assign_department.id or 0,
                "name": rec.assign_department.name or '',
                "code": rec.assign_department.code or '',
            },
            "partner_department_id": {
                "id": rec.partner_department_id.id or 0,
                "name": rec.partner_department_id.name or '',
                "code": rec.partner_department_id.code or '',
            },
            "s_user_id": {
                "id": rec.s_user_id.id or 0,
                "name": rec.s_user_id.name or '',
                'avatar': rec.s_user_id.get_avatar_url(),
            },
            "user_id": {
                "id": rec.user_id.id or 0,
                "name": rec.user_id.name or '',
                "status": rec.get_user_id_status(),
                'avatar': rec.user_id.get_avatar_url(),
                'login': rec.user_id.login,
                'email': rec.user_id.email or user_id_email,
                'user_department_id': {
                    'id': rec.user_id.current_department_id.id,
                    'name': rec.user_id.current_department_id.name,
                    'code': rec.user_id.current_department_id.code or '',
                }
            },
            'create_date': lang.get_format_datetime_for_api(rec.create_date, type='datetime_format') or '',
            'bas_from_date': lang.get_format_datetime_for_api(rec.bas_from_date, type='datetime_format') or '',
            'deadline_date': lang.get_format_datetime_for_api(rec.deadline_date, type='datetime_format') or '',
            "author_department_id": author_department_id,
            "attribute_value_ids": attribute_value,
            'default_urgency': default_urgency,
            'bas_limit_time': rec.get_bas_limit_time_format(),
            'default_impact': default_impact,
            'request_default_impact': rec.default_impact,
            'po_code': rec.po_code or '',
        }
        return res
    
    def get_request_subtask_detail(self, org_level=4):
        rec = self
        # rec.check_detail_request_security()
        subtask_detail = self.with_context(current_request_id=self.id)._get_request_subtask_detail(rec,org_level)
        return subtask_detail

    def get_request_subtasks(self,org_level=4, view_type="web"):
        rec = self
        rec.check_detail_request_security()
        childern = self.with_context(current_request_id=self.id)._get_request_subtasks(rec,org_level, view_type)
        res = {
            'children': childern
        }
        return res
        
    def get_request_additional_requests(self, org_level=4):
        rec = self
        rec.check_detail_request_security()
        additional_request = self.with_context(current_request_id=self.id)._get_request_additional_requests(rec,org_level)
        # distinct additional request by id
        additional_request = list({v['id']: v for v in additional_request}.values())
        res = {
            'additional_request': additional_request,
        }
        return res
        

    def get_request_child_details(self, org_level=4):
        rec = self
        rec.check_detail_request_security()
        children, additional_request = self.with_context(current_request_id=self.id)._build_subtasks_group_info(rec,
                                                                                                                org_level)
        res = {
            'children': children,
            'additional_request': additional_request,
        }
        return res

    def get_request_attachment(self):
        self.check_detail_request_security()
        attachments = self._get_all_related_attachments()
        attachment_info = attachments.get_request_summary_info()
        return attachment_info

    def get_rating_infor_request(self):
        self.check_detail_request_security()
        rating_info = self.get_request_rating_info()
        return rating_info

    def get_request_fund_info(self):
        self.check_detail_request_security()
        fund_info = self.get_fund_info()
        return fund_info

    def get_request_offer_changes(self):
        self.check_detail_request_security()
        offer_list = self.gel_offer_change_sla_list()
        flag_wait_approve = self.get_wait_approve_offer()
        response = {
            'offer_list': offer_list,
            'flag_wait_approve': flag_wait_approve
        }
        return response

    def get_request_messages(self):
        self.check_detail_request_security()
        message = self.get_messages_info()
        return message
