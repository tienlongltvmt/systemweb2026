# import datetime
from datetime import datetime, timedelta
import base64
import xlrd
from odoo.addons.ai_masterdata_importer.models import common
import re

import pytz
from odoo import models, fields, api, _, tools
from odoo.osv import expression
from odoo.exceptions import ValidationError, UserError, AccessError
import logging

_logger = logging.getLogger(__name__)


class ProjectType(models.Model):
    _name = "project.type"
    _description = 'Project Type'

    name = fields.Char(required=True)
    code = fields.Char(required=True)
    active = fields.Boolean(default=True)

    def _get_published_model_action(self):
        published_model_action = super(ProjectType, self)._get_published_model_action()
        published_model_action.extend(['list'])
        return published_model_action

    @api.constrains('code')
    def check_duplicate_code(self):
        domain = [('code', 'in', self.mapped('code')), ('id', 'not in', self.ids)]
        duplicate_recs = self.search(domain, count=True)

        if duplicate_recs:
            raise ValidationError(_('Không được nhập trùng mã loại dự án!'))


class Project(models.Model):
    _name = "bas.project.management"
    _inherit = [
        'mail.thread',
        'mail.activity.mixin',
        'bas.project.management'
    ]
    _order = 'create_date desc'

    code = fields.Char(string='Project Code', required=True, copy=False, tracking=True)
    name = fields.Char(string='Project Name', required=True, tracking=True)
    project_level = fields.Selection(
        [('01', '01. Dự án trọng điểm cấp tập đoàn'), ('02', '02. Dự án cấp khối'), ('03', '03. Dự án cấp vùng'),
         ('04', '04. Dự án cấp đơn vị')],
        default='01', required=True,
        string='Project Level', help="Determines level of project", tracking=True)
    project_type_id = fields.Many2one('project.type', required=True, tracking=True)
    department_id = fields.Many2one('hr.department', string='Department', required=True, tracking=True)
    service_id = fields.Many2one('generic.service', tracking=True)
    fund_amount_total = fields.Float(tracking=True)
    actual_fund_amount_total = fields.Float(tracking=True)
    partner_id = fields.Many2one('res.partner', tracking=True, domain=[('is_company', '!=', False)])
    parent_id = fields.Many2one('bas.project.management', string='Parent Project', index=True, tracking=True)
    child_ids = fields.One2many('bas.project.management', 'parent_id', string='Child Project')

    director_id = fields.Many2one('res.users', required=True, tracking=True)
    manager_id = fields.Many2one('res.users', required=True, tracking=True)

    estimate_start_date = fields.Datetime(string='Estimate start date', tracking=True)
    estimate_end_date = fields.Datetime(string='Estimate end date', tracking=True)
    description = fields.Html(tracking=True)
    project_employee_ids = fields.One2many('bas.project.employee', 'project_management_id', string='Employee',
                                           copy=True, required=True, tracking=True, ondelete="cascade")
    milestone_ids = fields.One2many('project.milestone', 'project_id', tracking=True, ondelete="cascade")
    attachment_ids = fields.One2many('ir.attachment', 'res_id', domain=[('res_model', '=', 'bas.project.management')])

    company_id = fields.Many2one('res.company', string='Company', index=True, default=lambda self: self.env.company)
    active_date_from = fields.Datetime(string='Active Date From', default=lambda self: fields.Datetime.now(), tracking=True)
    active_date_to = fields.Datetime(string='Active Date To', default="9998-12-31", tracking=True)

    actual_start_date = fields.Datetime(string='Actual start date', readonly=True, tracking=True, copy=False)
    actual_end_date = fields.Datetime(string='Actual end date', readonly=True, tracking=True, copy=False)

    active = fields.Boolean(string='Active', default=True, tracking=True)
    parent_domain_ids = fields.Many2many('bas.project.management', compute='get_parent_domain')

    employee_domain_ids = fields.Many2many('hr.employee', compute='get_employee_domain_ids', store=True)
    is_dtxdcb_project = fields.Boolean(string='Is ĐTXDCB Project')
    state = fields.Selection(
        [('draft', 'Bản nháp'), ('doing', 'Bắt đầu'), ('completed', 'Đã hoàn thành'), ('closed', 'Đóng'),
         ('hold', 'Tạm dừng'), ('cancel', 'Hủy')],
        string='State', default='draft', required=True, tracking=True)
    request_ids = fields.One2many('request.request', 'project_management_id', string='Employee')
    project_count_request = fields.Integer('Request Count', compute='_compute_project_count_request')

    member_user_ids = fields.Many2many('res.users', 'bas_project_employee', 'project_management_id', 'user_id',
                                       readonly=True, copy=False)

    def init(self):
        try:
            self._cr.execute('ALTER TABLE bas_project_management DROP CONSTRAINT IF EXISTS bas_project_management_code_uniq')
        except Exception as e:
            _logger.info('Cannot delete constraint code_uniq. Error: %s' % e)

    def _get_published_model_action(self):
        published_model_action = super(Project, self)._get_published_model_action()
        published_model_action.extend([
            'list_project_from_api',
            'delete_project_from_api',
            'action_cancel',
            'action_closed',
            'action_completed',
            'action_continue_doing',
            'action_hold_to_doing',
            'action_hold',
            'detail_project_from_api',
            'create_project_from_api',
            'update_project_from_api',
            'list',
            'list_security_project',
            'get_project_participants',
            'action_doing',
        ])
        return published_model_action

    @api.constrains('code')
    def check_duplicate_code(self):
        domain = [('code', 'in', self.mapped('code')), ('id', 'not in', self.ids)]
        duplicate_recs = self.search(domain, count=True)

        if duplicate_recs:
            raise ValidationError(_('Không được nhập trùng mã dự án!'))

    @api.constrains('estimate_start_date', 'estimate_end_date')
    def check_estimate_start_date_estimate_end_date(self):
        for rec in self:
            if not rec.parent_id and not rec.child_ids:
                continue

            if rec.estimate_start_date and rec.parent_id.estimate_start_date:
                if rec.estimate_start_date < rec.parent_id.estimate_start_date:
                    raise ValidationError(_('Ngày bắt đầu dự kiến của dự án con không được nhỏ hơn dự án cha!'))

            if rec.estimate_end_date and rec.parent_id.estimate_end_date:
                if rec.estimate_end_date > rec.parent_id.estimate_end_date:
                    raise ValidationError(_("Ngày kết thúc dự kiến của dự án con không được lớn hơn dự án cha!"))

            if rec.child_ids:
                rec.child_ids.check_estimate_start_date_estimate_end_date()

    @api.constrains('fund_amount_total', 'actual_fund_amount_total', 'parent_id')
    def check_fund_amount(self):
        for rec in self:
            if not rec.parent_id and not rec.child_ids:
                continue

            total_child_fund_amount = sum([c['fund_amount_total'] for c in rec.parent_id.child_ids])
            if total_child_fund_amount > rec.parent_id.fund_amount_total and rec.parent_id:
                raise ValidationError(_('Tổng Giá trị ngân sách của dự án con không được lớn hơn dự án cha!'))

            total_child_actual_fund_amount = sum([c['actual_fund_amount_total'] for c in rec.parent_id.child_ids])
            if total_child_actual_fund_amount > rec.parent_id.actual_fund_amount_total and rec.parent_id:
                raise ValidationError(_(
                    "Tổng Giá trị ngân sách thực tế của dự án con không được lớn hơn dự án cha!"))

            if rec.child_ids:
                rec.child_ids.check_fund_amount()

    @api.constrains('fund_amount_total', 'actual_fund_amount_total')
    def constraint_fund_amount(self):
        for rec in self:
            if rec.fund_amount_total < rec.actual_fund_amount_total:
                raise ValidationError(_('Tổng giá trị thực tế phải nhỏ hơn tổng ngân sách!'))

            if rec.fund_amount_total < 0 or rec.actual_fund_amount_total < 0:
                raise ValidationError(_('Giá trị ngân sách phải là số dương!'))

    @api.model
    def apply_read_security_domain(self, domain):
        user = self.env.user

        if user.has_group('base.group_system'):
            return domain

        create_uid_domain = [('create_uid', '=', user.id)]
        member_domain = [('member_user_ids', 'in', user.id)]
        director_domain = [('director_id', '=', user.id)]
        manager_domain = [('manager_id', '=', user.id)]

        security_domain = expression.OR([
            create_uid_domain,
            member_domain,
            director_domain,
            manager_domain
        ])

        domain = expression.AND([domain, security_domain])

        return domain

    @api.model
    def search(self, args, offset=0, limit=None, order=None, count=False):
        args = args or []
        if 'from_dashboard' in self._context and not self._context['from_dashboard'] == 'from_dashboard':
            args = self.apply_read_security_domain(args)
        return super(Project, self).search(args, offset=offset, limit=limit, order=order, count=count)

    def check_write_security(self, vals, raise_exception=True):
        user = self.env.user

        if user.has_group('base.group_system'):
            return True

        domain = [
            ('id', 'in', self.ids)
        ]
        security_domain = [
            ('create_uid', '!=', user.id),
            ('manager_id', '!=', user.id)
        ]

        domain = expression.AND([domain, security_domain])
        write_denies_records = self.search(domain)

        if write_denies_records:
            raise UserError('Lỗi: bạn không có quyền chỉnh sửa các dự án "{}"'.format(
                ','.join([r.code for r in write_denies_records])))

        if 'code' in vals.keys():
            raise UserError("Bạn không có quyền chỉnh sửa mã dự án!")

        return True

    def check_delete_security(self, raise_exception=True):
        user = self.env.user

        write_denies_records = []
        for rec in self:
            if rec.state == 'draft':
                if rec.manager_id.id == user.id or rec.create_uid.id == user.id:
                    continue

            write_denies_records.append(rec)

        if write_denies_records:
            return False, write_denies_records

        return True, []

    def write(self, vals):
        self.check_write_security(vals)
        return super().write(vals)

    def action_doing(self):
        user = self.env.user

        not_draft_record = self.search([('id', 'in', self.ids), ('state', 'not in', ['draft'])])
        if not_draft_record:
            raise AccessError("Bạn chỉ có thể bắt đầu dự án ở trạng thái dự thảo!")

        denies_record = []
        records = self.search([('id', 'in', self.ids)])

        for rec in records:
            if rec.manager_id.id == user.id or rec.create_uid.id == user.id:
                continue

            denies_record.append(rec)

        if denies_record:
            raise AccessError("Bạn chỉ có thể bắt đầu dự án khi bạn là người tạo hoặc là người quản lý dự án!")

        self.state = 'doing'

        to_update_actual_start_date = self.filtered(lambda p: not p.actual_start_date)
        if to_update_actual_start_date:
            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
            actual_start_date = datetime.now(pytz.UTC) + timedelta(hours=diff_hour)
            to_update_actual_start_date.actual_start_date = actual_start_date.now()

        return True

    def open_action_form(self, name, comment_type):
        view = self.env.ref('ai_project.project_comment_popup_view_form')
        view_id = view and view.id or False

        return {
            'name': name,
            'type': 'ir.actions.act_window',
            'view_type': 'form',
            'view_mode': 'form',
            'res_model': 'project.comment.popup',
            'views': [(view_id, 'form')],
            'view_id': view_id,
            'target': 'new',
            'context': {
                'default_project_id': self.id,
                'default_comment_type': comment_type
            }
        }

    def open_action_hold_to_doing_form(self):
        return self.open_action_form(name="Tiếp tục dự án!", comment_type="hold_to_doing")

    def action_hold_to_doing(self):
        user = self.env.user

        not_hold_record = self.search([('id', 'in', self.ids), ('state', 'not in', ['hold'])])
        if not_hold_record:
            raise AccessError("Bạn chỉ có thể tiếp tục dự án ở trạng thái tạm dừng!")

        denies_record = self.search(
            [('id', 'in', self.ids), ('director_id', '!=', user.id)])
        if denies_record:
            raise AccessError("Bạn chỉ có thể tiếp tục dự án bạn là giám đốc dự án!")

        self.state = 'doing'

        return True

    def open_action_continue_doing_form(self):
        return self.open_action_form(name="Tiếp tục dự án!", comment_type="continue_doing")

    def action_continue_doing(self):
        user = self.env.user

        not_completed_record = self.search([('id', 'in', self.ids), ('state', 'not in', ['completed'])])
        if not_completed_record:
            raise AccessError("Bạn chỉ có thể tiếp tục dự án ở trạng thái hoàn thành!")

        denies_record = self.search(
            [('id', 'in', self.ids), ('manager_id', '!=', user.id)])
        if denies_record:
            raise AccessError("Bạn chỉ có thể tiếp tục dự án bạn là người quản lý dự án!")

        self.state = 'doing'

        return True

    def open_action_hold_form(self):
        return self.open_action_form(name="Tạm dừng dự án!", comment_type="hold")

    def action_hold(self):
        user = self.env.user

        not_doing_record = self.search([('id', 'in', self.ids), ('state', '!=', 'doing')])
        if not_doing_record:
            raise AccessError("Bạn chỉ có thể tạm dừng dự án ở trạng thái đang thực hiện!")

        denies_record = self.search(
            [('id', 'in', self.ids), ('director_id', '!=', user.id)])
        if denies_record:
            raise AccessError("Bạn chỉ có thể tạm dừng dự án bạn là giám đốc dự án!")

        vals = {
            'state': 'hold'
        }
        self.write(vals)

        return True

    def open_action_cancel_form(self):
        return self.open_action_form(name="Hủy dự án!", comment_type="cancel")

    def action_cancel(self):
        user = self.env.user

        not_doing_record = self.search([('id', 'in', self.ids), ('state', 'not in', ('doing', 'hold'))])
        if not_doing_record:
            raise AccessError("Bạn chỉ có thể hủy dự án ở trạng thái đang thực hiện hoặc tạm dừng!")

        denies_record = self.search(
            [('id', 'in', self.ids), ('director_id', '!=', user.id)])
        if denies_record:
            raise AccessError("Bạn chỉ có thể hủy dự án bạn là giám đốc dự án!")

        vals = {
            'state': 'cancel'
        }
        self.write(vals)

        return True

    def action_completed_validation(self):
        wrong_request_domain = [
            ('status', 'not in', ['closed', 'flag_reject', 'flag_cancel']),
            ('project_management_id', 'in', self.ids)
        ]
        wrong_requests = self.env['request.request'].search(wrong_request_domain, count=True)

        if wrong_requests:
            raise ValidationError(
                _('Còn {} công việc đang thực hiện. Vui lòng hoàn thiện trước khi hoàn thành dự án').format(
                    wrong_requests))

        wrong_child_project_domain = [
            ('state', 'not in', ['cancel', 'completed']),
            ('parent_id', 'in', self.ids)
        ]
        wrong_child_projects = self.search(wrong_child_project_domain, count=True)

        if wrong_child_projects:
            raise ValidationError(
                _(' Còn {} dự án con đang thực hiện. Vui lòng hoàn thiện trước khi hoàn thành dự án').format(
                    wrong_child_projects))

    def action_completed(self):
        self.action_completed_validation()
        user = self.env.user

        not_doing_record = self.search([('id', 'in', self.ids), ('state', '!=', 'doing')])
        if not_doing_record:
            raise AccessError("Bạn chỉ có thể hoàn thành án ở trạng thái đang thực hiện!")

        denies_record = self.search(
            [('id', 'in', self.ids), ('manager_id', '!=', user.id)])
        if denies_record:
            raise AccessError("Bạn chỉ có thể hoàn thành dự án khi bạn là quản lý dự án!")

        self.state = 'completed'

        to_update_actual_end_date = self.filtered(lambda p: not p.actual_end_date)
        if to_update_actual_end_date:
            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
            actual_end_date = datetime.now(pytz.UTC) + timedelta(hours=diff_hour)
            to_update_actual_end_date.actual_end_date = actual_end_date.now()

        return True

    def open_action_closed_form(self):
        return self.open_action_form(name="Đóng dự án!", comment_type="closed")

    def action_closed(self):
        user = self.env.user

        not_completed_record = self.search([('id', 'in', self.ids), ('state', '!=', 'completed')])
        if not_completed_record:
            raise AccessError("Bạn chỉ có thể đóng án ở trạng thái hoàn thành!")

        denies_record = self.search(
            [('id', 'in', self.ids), ('director_id', '!=', user.id)])
        if denies_record:
            raise AccessError("Bạn chỉ có thể đóng án bạn là giám đốc dự án!")

        vals = {
            'state': 'closed'
        }
        self.write(vals)

        return True

    def check_valid_param_type(self, json_value):
        """
        Check param type
        :param json_value:
        :return:
        """
        # get 1 param type
        int_params = ['project_type_id', 'department_id', 'director_id', 'manager_id']
        str_params = ['code', 'name', 'project_level', 'description']
        array_params = ['project_employees', 'milestones', 'state', 'filter_estimate_start_date',
                        'filter_estimate_end_date', 'filter_actual_start_date', 'filter_actual_end_date', 'filter_create_date']

        # get more param type
        both_int_n_bool_params = ['service_id', 'partner_id', 'parent_id']
        both_str_n_bool_params = ['estimate_start_date', 'estimate_end_date']
        both_float_n_bool_params = ['fund_amount_total', 'actual_fund_amount_total']

        for a in int_params:
            if a in json_value:
                if not isinstance(json_value[a], int):
                    res = {
                        "type": "int",
                        "param": a
                    }
                    return False, res

        for a in str_params:
            if a in json_value:
                if not isinstance(json_value[a], str):
                    res = {
                        "type": "str",
                        "param": a
                    }
                    return False, res

        for a in array_params:
            if a in json_value:
                if not isinstance(json_value[a], list):
                    res = {
                        "type": "list",
                        "param": a
                    }
                    return False, res

        for a in both_int_n_bool_params:
            if a in json_value:
                if not isinstance(json_value[a], int) and not isinstance(json_value[a], bool):
                    res = {
                        "type": "boolean hoặc int",
                        "param": a
                    }
                    return False, res

        for a in both_str_n_bool_params:
            if a in json_value:
                if not isinstance(json_value[a], str) and not isinstance(json_value[a], bool):
                    res = {
                        "type": "str hoặc boolean",
                        "param": a
                    }
                    return False, res

        for a in both_float_n_bool_params:
            if a in json_value:
                if not isinstance(json_value[a], int) and not isinstance(json_value[a], float) and not isinstance(json_value[a], bool):
                    res = {
                        "type": "float hoặc boolean",
                        "param": a
                    }
                    return False, res

        return True, ''

    def create_project_from_api(self, json_value):
        code = json_value.get('code', False)
        name = json_value.get('name', False)
        project_level = json_value.get('project_level', False)
        project_type_id = json_value.get('project_type_id', False)
        department_id = json_value.get('department_id', False)
        service_id = json_value.get('service_id', False)
        fund_amount_total = json_value.get('fund_amount_total', False)
        actual_fund_amount_total = json_value.get('actual_fund_amount_total', False)
        partner_id = json_value.get('partner_id', False)
        parent_id = json_value.get('parent_id', False)
        director_id = json_value.get('director_id', False)
        manager_id = json_value.get('manager_id', False)
        estimate_start_date = json_value.get('estimate_start_date', False)
        estimate_end_date = json_value.get('estimate_end_date', False)
        description = json_value.get('description', False)
        project_employees = json_value.get('project_employees', [])
        milestones = json_value.get('milestones', [])

        valid_param, msg = self.check_valid_param_type(json_value)
        if not valid_param:
            raise ValueError("Tham số %s truyền vào phải là kiểu %s!" % (msg['param'], msg['type']))

        estimate_start_date = datetime.strptime(estimate_start_date, '%Y-%m-%d %H:%M:%S') if estimate_start_date else False
        estimate_end_date = datetime.strptime(estimate_end_date, '%Y-%m-%d %H:%M:%S') if estimate_end_date else False

        milestone_ids = []
        if milestones:
            for line in milestones:
                deadline = datetime.strptime(line['deadline'], '%Y-%m-%d %H:%M:%S') if 'deadline' in line else False
                if estimate_end_date and deadline > estimate_end_date:
                    raise ValidationError("Thời hạn cột mốc phải nhỏ hơn ngày kết thúc thực tế!")

                data = {
                    'name': line['name'],
                    'target': line['target'] if 'target' in line else False,
                    'deadline': deadline,
                }
                result = (0, 0, data)
                milestone_ids.append(result)

        project_employee_ids = []
        if project_employees:
            for line in project_employees:
                data = {
                    'user_id': line['user_id'],
                    'employee_role': line['employee_role'] if 'employee_role' in line else False
                }
                result = (0, 0, data)
                project_employee_ids.append(result)

        vals = {
            "code": code,
            "name": name,
            "project_level": project_level,
            "project_type_id": project_type_id,
            "department_id": department_id,
            "service_id": service_id,
            "fund_amount_total": fund_amount_total,
            "actual_fund_amount_total": actual_fund_amount_total,
            "partner_id": partner_id,
            "parent_id": parent_id,
            "director_id": director_id,
            "manager_id": manager_id,
            "description": description,
            "estimate_start_date": estimate_start_date,
            "estimate_end_date": estimate_end_date,
            "milestone_ids": milestone_ids,
            "project_employee_ids": project_employee_ids,
        }

        project_id = self.create(vals).id

        return project_id

    def delete_project_from_api(self):
        domain = [
            ('id', 'in', self.ids)
        ]
        records = self.search(domain)

        child_project_domain = [('parent_id', 'in', records.ids)]
        child_projects = self.search(child_project_domain)
        if child_projects:
            raise ValidationError('Bạn chỉ có thể xóa những dự án không có dự án con!')

        res, results = records.check_delete_security(raise_exception=False)
        if not res:
            raise ValidationError("Bạn không thể xóa dự án {}!".format(', '.join([r.code for r in results])))

        if records.milestone_ids:
            records.milestone_ids.unlink()

        records.unlink()

        return True

    def update_project_from_api(self, json_value):
        project_ids = self.ids

        domain = [('id', 'in', project_ids), ('active', 'in', [True, False])]
        records = self.search(domain)
        if not records:
            raise ValidationError("Không tìm thấy dự án phù hợp!")

        data_value = json_value.get('data', False)
        name = data_value.get('name', False)
        project_level = data_value.get('project_level', False)
        project_type_id = data_value.get('project_type_id', False)
        department_id = data_value.get('department_id', False)
        service_id = data_value.get('service_id', False)
        fund_amount_total = data_value.get('fund_amount_total', False)
        actual_fund_amount_total = data_value.get('actual_fund_amount_total', False)
        partner_id = data_value.get('partner_id', False)
        parent_id = data_value.get('parent_id', False)
        director_id = data_value.get('director_id', False)
        manager_id = data_value.get('manager_id', False)
        estimate_start_date = data_value.get('estimate_start_date', False)
        estimate_end_date = data_value.get('estimate_end_date', False)
        description = data_value.get('description', False)
        project_employees = data_value.get('project_employees', [])
        milestones = data_value.get('milestones', None)

        valid_param, msg = self.check_valid_param_type(data_value)
        if not valid_param:
            raise ValueError("Tham số %s truyền vào phải là kiểu %s!" % (msg['param'], msg['type']))

        vals = {}
        if 'name' in data_value:
            vals['name'] = name
        if 'project_level' in data_value:
            vals['project_level'] = project_level
        if 'project_type_id' in data_value:
            vals['project_type_id'] = project_type_id
        if 'department_id' in data_value:
            vals['department_id'] = department_id
        if 'service_id' in data_value:
            vals['service_id'] = service_id
        if 'fund_amount_total' in data_value:
            vals['fund_amount_total'] = fund_amount_total
        if 'actual_fund_amount_total' in data_value:
            vals['actual_fund_amount_total'] = actual_fund_amount_total
        if 'partner_id' in data_value:
            vals['partner_id'] = partner_id
        if 'parent_id' in data_value:
            vals['parent_id'] = parent_id
        if 'director_id' in data_value:
            vals['director_id'] = director_id
        if 'manager_id' in data_value:
            vals['manager_id'] = manager_id
        if 'description' in data_value:
            vals['description'] = description
        if 'estimate_start_date' in data_value:
            estimate_start_date = datetime.strptime(estimate_start_date, '%Y-%m-%d %H:%M:%S')
            vals['estimate_start_date'] = estimate_start_date
        if 'estimate_end_date' in data_value:
            estimate_end_date = datetime.strptime(estimate_end_date, '%Y-%m-%d %H:%M:%S')
            vals['estimate_end_date'] = estimate_end_date
        if 'delete_attachment_ids' in data_value:
            domain = [('id', 'in', data_value['delete_attachment_ids'])]
            attachments = self.env['ir.attachment'].search(domain)
            if attachments:
                attachments.unlink()

        res = records.check_write_security(vals, raise_exception=False)
        if not res:
            return res

        for record in records:
            if 'project_employees' in data_value:
                project_employee_ids = []
                if record.project_employee_ids:
                    record.project_employee_ids.unlink()

                for line in project_employees:
                    data = {
                        'user_id': line['user_id'] if 'user_id' in line else False,
                        'employee_role': line['employee_role'] if 'employee_role' in line else False,
                        'project_management_id': record.id
                    }
                    record_id = self.env['bas.project.employee'].create(data).id
                    project_employee_ids.append(record_id)

            if 'milestones' in data_value:
                milestone_ids = []
                if record.milestone_ids:
                    record.milestone_ids.unlink()

                for line in milestones:
                    deadline = datetime.strptime(line['deadline'], '%Y-%m-%d %H:%M:%S') if 'deadline' in line else False
                    if estimate_end_date and deadline > estimate_end_date:
                        raise ValidationError("Thời hạn cột mốc phải nhỏ hơn ngày kết thúc thực tế!")

                    data = {
                        'name': line['name'] if 'name' in line else False,
                        'target': line['target'] if 'target' in line else False,
                        'deadline': deadline,
                        'project_id': record.id
                    }
                    record_id = self.env['project.milestone'].create(data).id
                    milestone_ids.append(record_id)

            record.write(vals)

        return True

    def get_fund_view_permission(self):
        self.ensure_one()
        return self.env.user.id in (self.director_id.id, self.manager_id.id, self.create_uid.id)

    def detail_project_from_api(self):
        self.ensure_one()

        project_id = self.id

        domain = [('id', '=', project_id), ('active', 'in', [True, False])]
        domain = self.apply_security_rule(domain)
        record = self.search(domain)
        if not record:
            raise ValidationError("Không tìm thấy dự án phù hợp!")

        project_type_id = {
            'id': record.project_type_id.id,
            'name': record.project_type_id.name
        }
        department_id = {
            'id': record.department_id.id,
            'name': record.department_id.name
        }
        service_id = {
            'id': record.service_id.id,
            'name': record.service_id.name
        }
        partner_id = {
            'id': record.partner_id.id,
            'name': record.partner_id.name
        }
        parent_id = {
            'id': record.parent_id.id,
            'name': record.parent_id.name
        }
        director_id = {
            'id': record.director_id.id,
            'name': record.director_id.name
        }
        manager_id = {
            'id': record.manager_id.id,
            'name': record.manager_id.name
        }

        attachment_ids = []
        web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        for line in record.attachment_ids:
            ir_att_url = line.local_url
            attachment_url = (web_base_url or '') + (ir_att_url or '')
            create_uid = {
                'id': line.create_uid.id,
                'name': line.create_uid.name,
            }

            res = {
                'id': line.id,
                'file_name': line.name,
                'file': line.store_fname,
                'url': attachment_url,
                'create_uid': create_uid,
                'create_date': line.create_date
            }
            attachment_ids.append(res)

        milestone_ids = []
        for line in record.milestone_ids:
            res = {
                'id': line.id,
                'name': line.name,
                'target': line.target,
                'deadline': line.deadline,
            }
            milestone_ids.append(res)

        project_employee_ids = []
        for line in record.project_employee_ids:
            employee_id = {
                'id': line.employee_id.id,
                'name': line.employee_id.name,
            }
            user_id = {
                'id': line.user_id.id,
                'name': line.user_id.name,
            }
            employee_department_id = {
                'id': line.department_id.id,
                'name': line.department_id.name,
            }
            employee_role = {
                'id': line.employee_role.id,
                'name': line.employee_role.name,
            }

            res = {
                'id': line.id,
                'employee_id': employee_id,
                'user_id': user_id,
                'email': line.email,
                'department_id': employee_department_id,
                'employee_role': employee_role,
            }
            project_employee_ids.append(res)

        comments = []
        text = re.compile('<[^<]+?>')
        for mess in record.message_ids:
            history_attachment = []
            body = re.sub(text, '', mess.body)
            if not body:
                tracking_fields = mess.sudo().tracking_value_ids
                if tracking_fields:
                    body = ''
                    for tracking_field in tracking_fields:
                        old_value = ''
                        new_value = ''
                        if tracking_field.field_type == 'integer':
                            old_value = tracking_field.old_value_integer
                            new_value = tracking_field.new_value_integer
                        elif tracking_field.field_type == 'float':
                            old_value = tracking_field.old_value_float
                            new_value = tracking_field.new_value_float
                        elif tracking_field.field_type in ('char', 'many2one', 'selection'):
                            old_value = tracking_field.old_value_char
                            new_value = tracking_field.new_value_char
                        elif tracking_field.field_type == 'text':
                            old_value = tracking_field.old_value_text
                            new_value = tracking_field.new_value_text
                        elif tracking_field.field_type == 'datetime':
                            old_value = tracking_field.old_value_datetime
                            new_value = tracking_field.new_value_datetime

                        body += str(tracking_field.field_desc) + ': ' + str(old_value) + ' -> ' + str(new_value) + '<br/>'

            for his_att in mess.attachment_ids:
                att_val = {
                    'id': his_att.id,
                    'file_name': his_att.name,
                    'write_date': his_att.write_date.strftime('%Y-%m-%d %H:%M:%S') if his_att.write_date else '',
                    'file_size': his_att.file_size,
                    'user_name': mess.author_id.name or ''
                }
                history_attachment.append(att_val)

            mess_val = {
                'action_name': mess.subtype_id.name or '',
                'write_user': mess.author_id.name or '',
                'write_date': mess.write_date.strftime('%Y-%m-%d %H:%M:%S') if record.write_date else '',
                'type': mess.type,
                'comment': tools.html2plaintext(body),
                'list_comment_attachment': history_attachment
            }
            comments.append(mess_val)

        data = {
            "code": record.code,
            "name": record.name,
            "project_level": record.project_level,
            "project_type_id": project_type_id,
            "department_id": department_id,
            "service_id": service_id,
            "partner_id": partner_id,
            "parent_id": parent_id,
            "director_id": director_id,
            "manager_id": manager_id,
            "description": record.description,
            "estimate_start_date": record.estimate_start_date,
            "estimate_end_date": record.estimate_end_date,
            "actual_start_date": record.actual_start_date,
            "actual_end_date": record.actual_end_date,
            "milestones": milestone_ids,
            "project_employees": project_employee_ids,
            "attachments": attachment_ids,
            "comments": comments,
            "child_projects": self.get_child_projects(),
            "state": self.get_color_config(record.state)
        }

        if self.get_fund_view_permission():
            data["fund_amount_total"] = record.fund_amount_total
            data["actual_fund_amount_total"] = record.actual_fund_amount_total

        if record.state != 'draft':
            data["request_count"] = len(record.request_ids.filtered(lambda rec: not rec.parent_id))

        return {
            'DATA': data
        }

    def get_color_config(self, state):
        detail_project_config_id = self.env.ref('ai_project.detail_project_screen').id

        domain = [('parent_id', '=', detail_project_config_id), '|', ('name', '=', state), ('code', '=', state)]
        config = self.env['access.info.screen.state'].search(domain)

        if not config:
            return {}

        data = {
            "name": config.name,
            "code": config.code,
            "sequence": config.sequence,
            "light_mode": {
                'bg_color': config.bg_color,
                'label_color': config.label_color,
                'border_color': config.border_color
            },
            "dark_mode": {
                'bg_color_dark_mode': config.bg_color_dark_mode,
                'label_color_dark_mode': config.label_color_dark_mode,
                'border_color_dark_mode': config.border_color_dark_mode
            }
        }

        return data

    def filter_date_domain(self, list_date, param):
        domain = []
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()

        if list_date[0]:
            from_date = list_date[0]
            convert_from_date = datetime.strptime(from_date, '%Y-%m-%d').date()
            convert_from_date = datetime.combine(convert_from_date, datetime.min.time()) - timedelta(hours=diff_hour)
        else:
            convert_from_date = False

        if list_date[1]:
            to_date = list_date[1]
            convert_to_date = datetime.strptime(to_date, '%Y-%m-%d').date()
            convert_to_date = datetime.combine(convert_to_date, datetime.max.time()) - timedelta(hours=diff_hour)
        else:
            convert_to_date = False

        if convert_from_date:
            domain.extend([(param, '>=', convert_from_date)])

        if convert_to_date:
            domain.extend([(param, '<=', convert_to_date)])

        return domain

    def filter_domain_form_value(self, json_value):
        sort = json_value.get('sort', False)
        page = json_value.get('page', 1)
        limit = json_value.get('limit', 20)

        if limit and int(limit) > 100 or int(limit) <= 0:
            raise ValidationError("Sai tham số limit. Chỉ có thể nhập từ 1 đến 100 bản ghi trên 1 trang!")

        filter_conditions = json_value.get('filter_conditions', {})
        active = filter_conditions.get('active', None)
        project_type_id = filter_conditions.get('project_type_id', False)
        department_id = filter_conditions.get('department_id', False)
        department_keyword = filter_conditions.get('department_keyword', False)
        director_id = filter_conditions.get('director_id', False)
        manager_id = filter_conditions.get('manager_id', False)
        state = filter_conditions.get('state', [])
        name = filter_conditions.get('name', False)
        project_level = filter_conditions.get('project_level', False)
        estimate_start_date = filter_conditions.get('filter_estimate_start_date', [])
        estimate_end_date = filter_conditions.get('filter_estimate_end_date', [])
        actual_start_date = filter_conditions.get('filter_actual_start_date', [])
        actual_end_date = filter_conditions.get('filter_actual_end_date', [])
        create_date = filter_conditions.get('filter_create_date', [])

        valid_param, msg = self.check_valid_param_type(filter_conditions)
        if not valid_param:
            raise ValueError("Tham số %s truyền vào phải là kiểu %s!" % (msg['param'], msg['type']))

        domain = []

        if active is not None:
            if active:
                domain.extend([('active', '=', True)])
            else:
                domain.extend([('active', '=', False)])
        else:
            domain.extend([('active', 'in', [True, False])])
        if project_type_id:
            domain.extend([('project_type_id', '=', project_type_id)])
        if department_id:
            domain.extend([('department_id', '=', department_id)])
        if department_keyword:
            domain.extend([('department_id.name', 'ilike', department_keyword)])
        if director_id:
            domain.extend([('director_id', '=', director_id)])
        if manager_id:
            domain.extend([('manager_id', '=', manager_id)])
        if project_level:
            domain.extend([('project_level', '=', project_level)])
        if state:
            domain.extend([('state', 'in', state)])
        if name:
            domain.extend(['|', ('name', 'ilike', name), ('code', 'ilike', name)])

        if estimate_start_date:
            filter_domain = self.filter_date_domain(estimate_start_date, 'estimate_start_date')
            domain.extend(filter_domain)

        if estimate_end_date:
            filter_domain = self.filter_date_domain(estimate_end_date, 'estimate_end_date')
            domain.extend(filter_domain)

        if actual_start_date:
            filter_domain = self.filter_date_domain(actual_start_date, 'actual_start_date')
            domain.extend(filter_domain)

        if actual_end_date:
            filter_domain = self.filter_date_domain(actual_end_date, 'actual_end_date')
            domain.extend(filter_domain)

        if create_date:
            filter_domain = self.filter_date_domain(create_date, 'create_date')
            domain.extend(filter_domain)

        offset = limit * (page - 1)

        return domain, limit, offset, sort

    def get_projects_from_api_list(self, json_value):
        domain_info = self.filter_domain_form_value(json_value)

        if isinstance(domain_info, dict):
            return domain_info

        domain, limit, offset, sort = domain_info
        domain = self.apply_security_rule(domain)

        projects = self.search(domain, limit=limit, offset=offset, order=sort)
        total_record = self.search(domain, count=True)
        last_page = total_record <= offset + limit

        return projects, total_record, last_page

    def get_style_by_state(self):
        self.ensure_one()

        state_style_list = self.env['access.info.screen'].get_states('bas.project.management', 'project_detail')
        state_style_dict = dict((s['code'], s) for s in state_style_list)

        return state_style_dict.get(self.state, {})

    @api.model
    def list_project_from_api(self, json_value):
        projects, total_record, last_page = self.get_projects_from_api_list(json_value)

        data = []
        for record in projects:

            project_type_id = {
                'id': record.project_type_id.id,
                'name': record.project_type_id.name
            }
            department_id = {
                'id': record.department_id.id,
                'name': record.department_id.name,
                'code': record.department_id.code
            }
            service_id = {
                'id': record.service_id.id,
                'name': record.service_id.name
            }
            partner_id = {
                'id': record.partner_id.id,
                'name': record.partner_id.name
            }
            parent_id = {
                'id': record.parent_id.id,
                'name': record.parent_id.name
            }
            director_id = {
                'id': record.director_id.id,
                'name': record.director_id.name
            }
            manager_id = {
                'id': record.manager_id.id,
                'name': record.manager_id.name
            }
            create_uid = {
                'id': record.create_uid.id,
                'name': record.create_uid.name
            }

            vals = {
                "id": record.id,
                "name": record.name,
                "code": record.code,
                "active": record.active,
                "project_level": {
                    "code": record.project_level,
                    "name": dict(self._fields['project_level'].selection).get(record.project_level),
                },
                "state": record.get_style_by_state(),
                "project_type_id": project_type_id,
                "department_id": department_id,
                "service_id": service_id,
                "partner_id": partner_id,
                "parent_id": parent_id,
                "director_id": director_id,
                "manager_id": manager_id,
                "create_uid": create_uid,
                "estimate_start_date": record.estimate_start_date,
                "estimate_end_date": record.estimate_end_date,
                "actual_start_date": record.actual_start_date,
                "actual_end_date": record.actual_end_date,
                "create_date": record.create_date
            }
            data.append(vals)

        res = {
            'total_record': total_record,
            'list_record': data,
            'last_page': last_page
        }
        return res

    def list_security_project(self, json_value):
        records, total_records, last_page = self.get_projects_from_api_list(json_value)

        data = []
        for rec in records:
            res = {
                'id': rec.id,
                'code': rec.code,
                'name': rec.name
            }
            data.append(res)

        return {
            'records': data,
            'total_records': total_records,
            'last_page': last_page
        }

    @api.model
    def apply_security_rule(self, domain):
        # if self.env.user.has_group('base.group_system'):
        #     return domain

        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            domain = expression.AND([
                domain,
                ['|', '|', '|', '|',
                 ('department_id', 'in',
                  [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids),
                 ('member_user_ids', 'in', self.env.user.id),
                 ('create_uid', '=', self.env.user.id),
                 ('manager_id', '=', self.env.user.id),
                 ('director_id', '=', self.env.user.id),
                 ]])

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            domain = expression.AND([domain, ['|', '|', '|', '|',
                                              ('department_id', '=', self.env.user.current_department_id.id),
                                              ('member_user_ids', 'in', self.env.user.id),
                                              ('create_uid', '=', self.env.user.id),
                                              ('manager_id', '=', self.env.user.id),
                                              ('director_id', '=', self.env.user.id),
                                              ]])

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
            domain = expression.AND([domain, ['|', '|', '|',
                                              ('member_user_ids', 'in', self.env.user.id),
                                              ('create_uid', '=', self.env.user.id),
                                              ('manager_id', '=', self.env.user.id),
                                              ('director_id', '=', self.env.user.id),
                                              ]])
        return domain

    @api.model
    def get_child_projects(self):
        self.ensure_one()

        project_id = self.id
        child_domain = [('parent_id', '=', project_id)]
        child_projects = self.search(child_domain)

        child_project_list = []
        for record in child_projects:
            director_id = {
                'id': record.director_id.id,
                'name': record.director_id.name
            }
            manager_id = {
                'id': record.manager_id.id,
                'name': record.manager_id.name
            }
            data = {
                'id': record.id,
                'code': record.code,
                'name': record.name,
                'director_id': director_id,
                'manager_id': manager_id,
                'estimate_start_date': record.estimate_start_date,
                'estimate_end_date': record.estimate_end_date,
                'actual_start_date': record.actual_start_date,
                'actual_end_date': record.actual_end_date,
                "state": {
                    "code": record.state,
                    "name": dict(self._fields['state'].selection).get(record.state),
                }
            }
            child_project_list.append(data)

        return child_project_list

    @api.model
    def get_comment_project(self, filedatas, project_id, comment, type, create_from_be=False):
        project = self.search([('id', '=', project_id), ('active', 'in', [True, False])])

        if project:
            request_attachment_ids = []
            attachment = False
            message = project.message_post(body=comment, author_id=self.env.user.partner_id.id, message_type="comment", subtype_xmlid="mail.mt_note")
            if type:
                message.write({'type': type})

            if not create_from_be:
                for file in filedatas:
                    data = base64.encodebytes(file.read())
                    attachment_obj = self.env['ir.attachment']
                    filename = file.filename
                    already_attachment = False
                    if message:
                        domain = [('name', '=', filename), ('res_id', '=', message.id), ('res_model', '=', 'mail.message')]
                        already_attachment = attachment_obj.sudo().search(domain)

                    if data and not already_attachment:
                        attachment = attachment_obj.create({
                            'name': filename,
                            'datas': data,
                            'res_model': 'mail.message',
                            'res_id': int(message.id),
                            'type': 'binary',
                            'store_fname': filename,
                        })
                        request_attachment_ids.append(attachment.id)

                    if data and already_attachment:
                        already_attachment.write({
                            'name': filename,
                            'datas': data,
                            'res_model': 'mail.message',
                            'res_id': int(message.id),
                            'type': 'binary',
                            'store_fname': filename,
                        })
                        request_attachment_ids.append(already_attachment.id)

                if request_attachment_ids:
                    attachment = self.env['ir.attachment'].browse(request_attachment_ids)
                if attachment:
                    message.attachment_ids = [(6, 0, attachment.ids)]

            else:
                list_attachment_ids = []
                for rec in filedatas:
                    vals = {
                        'name': rec.name,
                        'datas': rec.datas,
                        'res_model': 'mail.message',
                        'res_id': int(message.id),
                        'type': rec.type,
                        'store_fname': rec.store_fname,
                    }
                    attachment_id = self.env['ir.attachment'].create(vals).id
                    list_attachment_ids.append(attachment_id)

                message.attachment_ids = [(6, 0, list_attachment_ids)]

        return True

    @api.model
    def upload_attachment_file(self, attachments, project_id):
        for att in attachments:
            vals = {
                "res_model": "bas.project.management",
                "res_id": project_id,
                "name": att.filename,
                "type": "binary",
                "datas": base64.b64encode(att.stream.read()),
                "public": True
            }
            self.env['ir.attachment'].create(vals)

        return True

    def get_project_participants(self, keyword=False):
        res = []

        participant_ids = self.manager_id.ids + self.director_id.ids + self.project_employee_ids.mapped('user_id.id')
        domain = [('id', 'in', participant_ids)]

        if keyword:
            domain.extend([('name', 'ilike', keyword.strip())])

        users = self.env['res.users'].search(domain)

        for rec in users:
            data = {
                'id': rec.id,
                'name': rec.name
            }
            res.append(data)

        return {
            'records': res
        }

    def detect_special_character(self, string):
        regex = re.compile('[@_!#$%^&*()<>?/\|}{~:]')
        if regex.search(string) is not None or len(string) > 10:
            return False
        return True

    def check_department_rule(self, department_id):
        if department_id in self.env.user.department_role_ids.mapped('department_id.id'):
            return True

        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            if department_id in [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids:
                return True

            return False

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request') or self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
            if department_id == self.env.user.current_department_id.id:
                return True

            return False

        return False

    def import_project_from_file(self, data):
        if data:
            book = xlrd.open_workbook(file_contents=data)
            sheet = book.sheets()[0]
            if sheet.nrows <= 3:
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Import thất bại!'),
                    'reason': _("Tệp không có dữ liệu!"),
                    'total_records': 0,
                    'legal_records': 0,
                    'illegal_records': 0
                }
            try:
                error_content = {}
                error_msg = []
                last_col = None
                project_code_dict = {}
                for row in range(sheet.nrows):
                    if row >= 3:
                        row_values = sheet.row_values(row)
                        if row_values[1] not in project_code_dict.keys():
                            project_code_dict[row_values[1]] = []
                        project_code_dict[row_values[1]].append(row + 1)

                for row in range(sheet.nrows):
                    if row >= 3:
                        row_values = sheet.row_values(row)
                        last_col = len(row_values)
                        if row_values[1]:
                            valid_character = self.detect_special_character(str(row_values[1]))
                            if not valid_character:
                                error_msg.append(_(f"Dòng {row + 1}: Mã dự án không được vượt quá 10 ký tự và không chứa ký tự đặc biệt!"))
                                common.import_error(error_content, row, f"Mã dự án không được vượt quá 10 ký tự và không chứa ký tự đặc biệt!")

                            if row_values[1] in project_code_dict.keys():
                                all_code_in_file = project_code_dict[row_values[1]]
                                if len(all_code_in_file) > 1:
                                    list_row_duplicate = []
                                    for duplicate_row in all_code_in_file:
                                        if duplicate_row != row + 1:
                                            list_row_duplicate.append(str(duplicate_row))

                                    duplicate_row_str = ', '.join(list_row_duplicate)
                                    error_msg.append(_(f"Dòng {row + 1}: Mã dự án bị trùng với dòng {duplicate_row_str}!"))
                                    common.import_error(error_content, row, f"Mã dự án bị trùng với dòng {duplicate_row_str}!")

                            check_code = self.search([('code', '=', row_values[1])])
                            if check_code.id:
                                error_msg.append(_(f"Dòng {row+1}: Mã dự án {row_values[1]} đã tồn tại!"))
                                common.import_error(error_content, row, f"Mã dự án {row_values[1]} đã tồn tại!")
                        else:
                            error_msg.append(_(f"Dòng {row + 1}: Chưa nhập mã dự án!"))
                            common.import_error(error_content, row, f"Chưa nhập mã dự án!")

                        if not row_values[2]:
                            error_msg.append(_(f"Dòng {row + 1}: Chưa nhập tên dự án!"))
                            common.import_error(error_content, row, f"Chưa nhập tên dự án!")

                        if not row_values[3]:
                            error_msg.append(_(f"Dòng {row + 1}: Chưa nhập mô tả dự án!"))
                            common.import_error(error_content, row, f"Chưa nhập mô tả dự án!")

                        if not row_values[4]:
                            error_msg.append(_(f"Dòng {row + 1}: Cấp dự án đang bị bỏ trống!"))
                            common.import_error(error_content, row, f"Cấp dự án đang bị bỏ trống!")
                        else:
                            if row_values[4] not in dict(self._fields['project_level'].selection).keys():
                                error_msg.append(_(f"Dòng {row + 1}: Không tồn tại cấp dự án!"))
                                common.import_error(error_content, row, f"Không tồn tại cấp dự án!")

                        if row_values[5]:
                            project_type = self.env['project.type'].search([('code', '=', row_values[5])], limit=1)
                            if not project_type:
                                error_msg.append(_(f"Dòng {row+1}: Không tồn tại loại dự án!"))
                                common.import_error(error_content, row, f"Không tồn tại loại dự án!")
                        else:
                            project_type = False
                            error_msg.append(_(f"Dòng {row + 1}: Chưa nhập loại dự án!"))
                            common.import_error(error_content, row, f"Chưa nhập loại dự án!")

                        if row_values[6]:
                            parent_id = self.search([('code', '=', row_values[6])], limit=1).id
                            if not parent_id:
                                error_msg.append(_(f"Dòng {row + 1}: Không tồn tại mã dự án cấp trên!"))
                                common.import_error(error_content, row, f"Không tồn tại mã dự án cấp trên!")
                        else:
                            parent_id = False

                        if row_values[7]:
                            department = self.env['hr.department'].search([('code', '=', row_values[7])], limit=1)
                            if not department:
                                error_msg.append(_(f"Dòng {row+1}: Không tồn tại mã phòng ban!"))
                                common.import_error(error_content, row, f"Không tồn tại mã phòng ban!")
                            else:
                                valid_department = self.check_department_rule(department.id)
                                if not valid_department:
                                    error_msg.append(_(f"Dòng {row + 1}: Bạn không có quyền tạo dự án thuộc phòng ban {row_values[7]}!"))
                                    common.import_error(error_content, row, f"Bạn không có quyền tạo dự án thuộc phòng ban {row_values[7]}!")
                        else:
                            department = False
                            error_msg.append(_(f"Dòng {row + 1}: Chưa nhập mã phòng ban thực hiện!"))
                            common.import_error(error_content, row, f"Chưa nhập mã phòng ban thực hiện!")

                        if row_values[9] == '':
                            partner_id = False
                        else:
                            partner_id = self.env['res.partner'].search([('name', '=', row_values[9]), ('is_company', '=', True)], limit=1).id
                            if not partner_id:
                                error_msg.append(_(f"Dòng {row + 1}: Không tồn tại nhà thầu!"))
                                common.import_error(error_content, row, f"Không tồn tại nhà thầu!")

                        if row_values[10] and row_values[11]:
                            if row_values[10] < row_values[11]:
                                error_msg.append(_(f"Dòng {row + 1}: Tổng giá trị thực tế phải nhỏ hơn tổng ngân sách!"))
                                common.import_error(error_content, row, f"Tổng giá trị thực tế phải nhỏ hơn tổng ngân sách!")

                        if row_values[12]:
                            service_id = self.env['generic.service'].search([('code', '=', row_values[12])], limit=1).id
                            if not service_id:
                                error_msg.append(_(f"Dòng {row + 1}: Không tồn tại nhóm chức năng {row_values[12]}!"))
                                common.import_error(error_content, row, f"Không tồn tại nhóm chức năng {row_values[12]}!")
                        else:
                            service_id = False

                        if row_values[14]:
                            director = self.env['res.users'].search([('login', '=', row_values[14])], limit=1)
                            if not director:
                                error_msg.append(_(f"Dòng {row + 1}: Không tồn tại email!"))
                                common.import_error(error_content, row, f"Không tồn tại email!")
                        else:
                            director = False
                            error_msg.append(_(f"Dòng {row + 1}: Chưa nhập email giám đốc!"))
                            common.import_error(error_content, row, f"Chưa nhập email giám đốc!")

                        if row_values[15]:
                            manager = self.env['res.users'].search([('login', '=', row_values[15])], limit=1)
                            if not manager:
                                error_msg.append(_(f"Dòng {row + 1}: Không tồn tại email!"))
                                common.import_error(error_content, row, f"Không tồn tại email!")
                        else:
                            manager = False
                            error_msg.append(_(f"Dòng {row + 1}: Chưa nhập email quản lý!"))
                            common.import_error(error_content, row, f"Chưa nhập email quản lý!")

                        if row_values[16]:
                            try:
                                estimate_start_date = datetime.strptime(row_values[16], '%d/%m/%Y %H:%M:%S')
                            except Exception as e:
                                estimate_start_date = False
                                error_msg.append(_(f"Dòng {row + 1}: Sai định dạng thời gian!"))
                                common.import_error(error_content, row, f"Sai định dạng thời gian!")
                        else:
                            estimate_start_date = False

                        if row_values[17]:
                            try:
                                estimate_end_date = datetime.strptime(row_values[17], '%d/%m/%Y %H:%M:%S')
                            except Exception as e:
                                estimate_end_date = False
                                error_msg.append(_(f"Dòng {row + 1}: Sai định dạng thời gian!"))
                                common.import_error(error_content, row, f"Sai định dạng thời gian!")
                        else:
                            estimate_end_date = False

                        if estimate_start_date and estimate_end_date and estimate_start_date > estimate_end_date:
                            error_msg.append(_(f"Dòng {row + 1}: Ngày kết thúc dự kiến phải lớn hơn ngày bắt đầu dự kiến!"))
                            common.import_error(error_content, row, f"Ngày kết thúc dự kiến phải lớn hơn ngày bắt đầu dự kiến!")

                        project_employee_ids = []
                        if row_values[18]:
                            users = row_values[18].split(";")
                            for rec in users:
                                record = rec.split("|")
                                name = record[0].strip()
                                employee_role = record[1].strip()

                                user = self.env['res.users'].search([('login', '=', name)], limit=1)
                                if not user:
                                    error_msg.append(_(f"Dòng {row + 1}: Không tồn tại thành viên!"))
                                    common.import_error(error_content, row, f"Không tồn tại thành viên!")

                                if employee_role:
                                    role = self.env['bas.project.role'].search([('name', '=', employee_role)], limit=1)
                                    if not role:
                                        error_msg.append(_(f"Dòng {row + 1}: Không tồn tại vai trò {employee_role}!"))
                                        common.import_error(error_content, row, f"Không tồn tại vai trò {employee_role}!")
                                else:
                                    role = False
                                    error_msg.append(_(f"Dòng {row + 1}: Chưa nhập vai trò!"))
                                    common.import_error(error_content, row, f"Chưa nhập vai trò!")

                                if user and role:
                                    res = {
                                        'user_id': user.id,
                                        'employee_role': role.id
                                    }
                                    result = (0, 0, res)
                                    project_employee_ids.append(result)
                        else:
                            error_msg.append(_(f"Dòng {row + 1}: Cột thành viên đang bị bỏ trống!"))
                            common.import_error(error_content, row, f"Cột thành viên đang bị bỏ trống!")

                        milestone_ids = []
                        if row_values[19]:
                            milestones = row_values[19].split(";")
                            for rec in milestones:
                                record = rec.split("|")
                                name = record[0].strip() if record[0] else False
                                target = record[1].strip() if record[1] else False
                                if record[2]:
                                    try:
                                        deadline = datetime.strptime(record[2].strip(), '%d/%m/%Y %H:%M:%S')
                                    except Exception as e:
                                        deadline = False
                                        error_msg.append(_(f"Dòng {row + 1}: Sai định dạng thời hạn!"))
                                        common.import_error(error_content, row, f"Sai định dạng thời hạn!")
                                else:
                                    deadline = False

                                if deadline and estimate_start_date and estimate_end_date:
                                    if not estimate_start_date < deadline < estimate_end_date:
                                        error_msg.append(_(f"Dòng {row + 1}: Thời hạn phải nằm trong khoảng thời gian bắt đầu, kết thúc dự kiến!"))
                                        common.import_error(error_content, row, f"Thời hạn phải nằm trong khoảng thời gian bắt đầu, kết thúc dự kiến!")

                                if name and deadline:
                                    res = {
                                        'name': name,
                                        'target': target,
                                        'deadline': deadline
                                    }
                                    result = (0, 0, res)
                                    milestone_ids.append(result)
                                elif not name:
                                    error_msg.append(_(f"Dòng {row + 1}: Chưa nhập tiêu đề cột mốc!"))
                                    common.import_error(error_content, row, f"Chưa nhập tiêu đề cột mốc!")
                                elif not deadline:
                                    error_msg.append(_(f"Dòng {row + 1}: Chưa nhập thời hạn!"))
                                    common.import_error(error_content, row, f"Chưa nhập thời hạn!")

                        if error_msg:
                            continue
                        else:
                            vals = {
                                'code': row_values[1],
                                'name': row_values[2],
                                'description': row_values[3],
                                'project_level': row_values[4],
                                'project_type_id': project_type.id,
                                'parent_id': parent_id,
                                'department_id': department.id,
                                'partner_id': partner_id,
                                'fund_amount_total': row_values[10] if row_values[10] != '' else False,
                                'actual_fund_amount_total': row_values[11] if row_values[11] != '' else False,
                                'service_id': service_id,
                                'director_id': director.id,
                                'manager_id': manager.id,
                                'estimate_start_date': estimate_start_date,
                                'estimate_end_date': estimate_end_date,
                                'project_employee_ids': project_employee_ids,
                                'milestone_ids': milestone_ids
                            }
                            try:
                                self.create(vals)
                            except Exception as e:
                                error_msg.append(_(f"Dòng {row + 1}: {e.name}"))
                                common.import_error(error_content, row, f"{e.name}")
                if error_msg:
                    self.env.cr.rollback()
                    error_id_name = common.generate_error_id_name(self.env.user.id)
                    error_id = common.create_error_excel(data, error_content, last_col + 1, error_id_name)
                    return {
                        'RESULT': _('ERROR'),
                        'MESSAGE': _('Đã có lỗi xảy ra'),
                        'reason': error_msg,
                        'error_id': error_id
                    }
                else:
                    return {
                        'RESULT': _('SUCCESS'),
                        'MESSAGE': _('Nhập dữ liệu thành công!'),
                        'total_records': sheet.nrows - 3
                    }
            except IndexError:
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Đã có lỗi xảy ra'),
                    'reason': _('Lỗi định dạng tài liệu nhập!')
                }

    def export_project_file(self, json_value):
        domain, limit, offset, sort = self.filter_domain_form_value(json_value)

        records = self.search(domain, order=sort)
        report_id_name = common.generate_error_id_name(self.env.user.id)
        report_id = common.create_excel_file(records, type='bas_project_management', report_id=report_id_name)

        if report_id:
            return report_id

        return False


class BasProjectEmployee(models.Model):
    _inherit = "bas.project.employee"

    email = fields.Char(related='user_id.employee_id.work_email', readonly=True, store=True)
    department_id = fields.Many2one(related='user_id.employee_id.department_id', relation='hr.department', readonly=True, store=True)
    user_id = fields.Many2one('res.users')
