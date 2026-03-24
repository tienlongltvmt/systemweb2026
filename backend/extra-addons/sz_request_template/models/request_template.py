# -*- coding: utf-8 -*-

from odoo import models, fields, api, _, tools
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from datetime import datetime, timedelta, date
import json


class RequestTemplate(models.Model):
    _name = 'request.template'
    _inherit = 'request.request'
    _description = _('Request Template')

    name_template = fields.Char(string='Tên mẫu')
    auto_delete = fields.Boolean(string='Tự động xóa', default=False)
    request_id = fields.Many2one(comodel_name='request.request', string=_('Bản yêu cầu'))
    name_request = fields.Char(string="Name request", required=False)
    type_id = fields.Many2one(
        'request.type', 'Type', ondelete='restrict',
        required=False, index=True, tracking=True,
        help="Type of request")
    stage_id = fields.Many2one(
        'request.stage', 'Stage', ondelete='restrict',
        required=False, index=True, tracking=True, copy=False)
    related_request_ids = fields.Many2many(
        'request.request',
        'request_template_request_rel', 'related_id', 'related_to_id',
        string='Related requests',
        help="Other requests referenced from this request")
    related_reverse_request_ids = fields.Many2many(
        'request.request',
        'request_template_request_rel', 'related_to_id', 'related_id',
        string='Related to requests',
        help="Requests that have references to this request")
    attribute_ids = fields.Many2many('bas.attribute', 'request_template_request_attribute_rel', 'request_id', 'attribute_id',
                                     string="Attribute")
    attribute_value_ids = fields.Many2many('bas.attribute.value', 'request_template_request_attribute_value_rel', 'request_id',
                                           'value_id',
                                           string='Attribute Value')
    parent_stage_ids = fields.Many2many('request.stage', 'request_template_bas_request_stage_rel', 'request_id', 'stage_id')
    done_attachment_ids = fields.Many2many('ir.attachment', 'request_template_done_attachment_rel', 'request_id',
                                           'attachment_id')
    wait_done_attachment_ids = fields.Many2many('ir.attachment', 'request_template_wait_done_attachment_rel', 'request_id',
                                                'attachment_id')
    group_noti_ids = fields.Many2many('bas.group.noti', 'request_template_group_noti_rel', 'request_id', 'group_id',
                                      string='Nhóm nhận thông tin')
    user_ids = fields.Many2many('res.users', 'request_template_user_rel', 'request_id', 'user_id')
    prev_request_ids = fields.Many2many(comodel_name='request.request', relation='request_template_request_sequence_rel',
                                        column1='prev_request_id', column2='next_request_id',
                                        string=_('Previous Requests'), help=_('Using to define which tasks need to '
                                                                              'finish before this task can be perform'))
    next_request_ids = fields.Many2many(comodel_name='request.request', relation='request_template_request_sequence_rel',
                                        column1='next_request_id', column2='prev_request_id')
    returned_request_ids = fields.Many2many(comodel_name='request.request',
                                            relation='request_template_request_return_rework_rel',
                                            column1='returned_request_id', column2='rework_request_id')
    rework_request_ids = fields.Many2many(comodel_name='request.request', relation='request_template_request_return_rework_rel',
                                          column1='rework_request_id', column2='returned_request_id')
    follower_ids = fields.Many2many(comodel_name='res.users', relation='request_template_follower',
                                    column1='request_id', column2='user_id', string=_('Followers'))
    value_ids = fields.One2many(
        'request.field.value', 'template_id', string='Values',
        readonly=True)
    related_doc_ids = fields.One2many(
        'request.related.document', 'template_id', string='Documents')
    trigger_event_ids = fields.One2many(
        'request.stage.route.trigger.event', 'template_id', readonly=True)
    attachment_ids = fields.One2many(
        'ir.attachment', 'res_id',
        domain=[('res_model', '=', 'request.template')],
        string='Attachments')
    parent_id = fields.Many2one(
        'request.template', 'Parent',
        help="Parent template request")
    child_ids = fields.One2many(
        'request.template', 'parent_id', 'Subrequests', readonly=True)
    sla_log_ids = fields.One2many('request.sla.log', 'template_id', copy=False)
    bid_forwarding_template_id = fields.Many2one(comodel_name='request.template', string='Công việc chuyển thầu')
    bid_request_ids = fields.One2many(comodel_name='request.template',
                                      inverse_name='bid_forwarding_template_id',
                                      string='Các HS thầu')
    follower_detail_ids = fields.One2many(comodel_name='request.follower', inverse_name='template_id',
                                          string=_('Follower Details'))
    request_log_ids = fields.One2many(comodel_name='request.request.log', inverse_name="template_id",
                                      string='Lịch sử bản ghi')
    sla_control_ids = fields.One2many(
        'request.sla.control', 'template_id', 'SLA Controls', readonly=True,
        copy=False)
    channel_ids = fields.One2many('request.mail.channel', 'template_id', string='Group chat')
    deadline_log_ids = fields.One2many('deadline.log', 'template_id')
    preview_ids = fields.One2many('bas.preview.sub.task', 'template_id', string='Preview sub task')
    request_assign_ids = fields.One2many('request.assignment', 'template_id')
    budget_lines = fields.One2many('request.budget', 'template_id', string='Budget lines')
    inverse_additional_template_id = fields.Many2one(comodel_name='request.template', string=_('Related Template'))
    additional_request_ids = fields.One2many(comodel_name='request.template',
                                             inverse_name='inverse_additional_template_id',
                                             string=_('Additional Request for Single Request'))
    rating_ids = fields.One2many('request.rating', 'template_id', 'All Ratings', readonly=True)
    not_cancel_rating_ids = fields.One2many('request.rating', 'template_id', 'Active Ratings', readonly=True,
                                            domain=[('state', '!=', 'cancel')], copy=False)
    done_rating_ids = fields.One2many('request.rating', 'template_id', 'Done Ratings', readonly=True,
                                      domain=[('state', '=', 'done')], copy=False)
    draft_rating_ids = fields.One2many('request.rating', 'template_id', 'Draft Ratings', readonly=True,
                                       domain=[('state', '=', 'draft')], copy=False)
    fund_line_ids = fields.One2many(comodel_name='request.fund.line', inverse_name='template_id',
                                    readonly=1, string=_('Fund Details'), copy=False)
    action_change_status_ids = fields.One2many(comodel_name='action.change.status.request',
                                               inverse_name='action_template_id',
                                               ondelete='cascade')
    action_reason_ids = fields.One2many('request.action.reason', 'template_id')
    
    @api.depends('parent_id', 'parent_id.root_request_id')
    def _compute_root_request(self):
        for r in self:
            r.root_request_id = False
    
    def _get_published_model_action(self):
        published_model_action = super(RequestTemplate, self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
            'save_template',
            'delete_template',
            'create_draft_template',
            'update_draft_template',
            'get_data_for_detail_api'
        ])
        return published_model_action

    def get_list(self, keyword=False, type=False, limit=20, page=1, sort='create_date desc'):
        domain = [('create_uid', '=', self.env.user.id)]
        if keyword and isinstance(keyword, str):
            domain.append(("name_template", "ilike", keyword))

        if type:
            domain.append(("type", "=", type))

        offset = limit * (page - 1)
        records = []
        recs = self.env['request.template'].search(domain, offset=offset, limit=limit, order=sort)
        rec_all_count = self.env['request.template'].search(domain, count=True)

        for rec in recs:
            records.append({
                "id": rec.id,
                "name": rec.name_template or rec.name,
                "type": rec.type,
                "request_id": rec.request_id.id
            })
        return {
            'records': records,
            'total_records': rec_all_count
        }

    def save_template(self, request_id, name, type=None):
        search_request_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        if search_request_request:
            # check xem user hiện tại đã lưu biểu mẫu công việc với tên tương tự chưa
            duplicate_records = self.env['request.template'].search_count([('name_template', '=', name), ('create_uid', '=', self.env.user.id)])
            if duplicate_records > 0:
                raise UserError('Dữ liệu không hợp lệ!')
            template = self.env['request.template'].create({
                'name_template': name,
                'request_id': request_id,
                'type': type or search_request_request.type
            })
            return {
                "id": template.id,
                "name": template.name_template,
                "type": template.type,
                "request_id": template.request_id.id
            }
        else:
            raise MissingError(f'Không tìm thấy HS/giao viêc/dịch vụ với ID {request_id}')

    def delete_template(self, request_id):
        if isinstance(request_id, int):
            request_id = [request_id]
        for record in request_id:
            search_request_request = self.env['request.template'].search([('id', '=', record)], limit=1)
            if search_request_request:
                search_request_request.unlink()
            else:
                raise MissingError(f'Không tìm thấy HS/giao viêc/dịch vụ với ID {record}')
        return True
    
    def create_draft_template(self, data):
        error = self.env['request.request']._validate_vals_create_request_api(data)
        if error:
            raise ValidationError(error)
        author_department = self.env.user.current_department_id
        vals = self.env['request.request']._prepare_request_vals_from_api(data, author_department)
        vals['name_template'] = data.get('name_template', '')
        vals['auto_delete'] = True
        template = self.with_context(not_push_notify=True).create(vals)
        return {
            "id": template.id,
            "name": template.name_template,
            "type": template.type,
        }
        
    def update_draft_template(self, id, data):
        template = self.env['request.template'].browse(id).exists()
        if not template:
            raise ValidationError('Không tồn tại template có id ' + str(id) + '!')
        error = self.env['request.request']._validate_vals_create_request_api(data)
        if error:
            raise ValidationError(error)
        author_department = self.env.user.current_department_id
        vals = self.env['request.request']._prepare_request_vals_from_api(data, author_department)
        template.write(vals)
        return {
            "id": template.id,
            "name": template.name_template,
            "type": template.type,
        }
    
    def clone_request(self, source_id, user, **kwargs):
        clone_request = self.sudo().search([('id', '=', source_id)])
        if not clone_request:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Không tìm được thông tin bản nháp!'),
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
    
    def check_detail_request_security(self, raise_exception=True):
        return False
    
    def get_data_for_detail_api(self, org_level=4, view_type='web', request_password=None):
        data = self.get_request_detail_data(get_children=False)
        return {
            'DATA': data,
            'VIEW': self.get_views(view_type=view_type),
        }
    
