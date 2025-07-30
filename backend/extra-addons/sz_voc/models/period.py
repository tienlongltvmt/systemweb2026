# Created by trananhdung on 06/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError
from odoo.osv import expression
from odoo.tools.misc import get_lang
import calendar
from datetime import datetime, timedelta, date
from odoo.exceptions import AccessDenied


class VocPeriod(models.Model):
    """
    Các kỳ đánh giá
    """
    _name = 'voc.ass_period'
    _description = 'Voc Ass Period'
    _order = 'date_from desc'

    name = fields.Char(string=_('Name'), required=True)
    code = fields.Char(string=_('Code'), required=True)
    display_name = fields.Char(string=_('Name'), compute='_compute_display_name')
    date_from = fields.Date(string=_('From Date'), required=True)
    date_to = fields.Date(string=_('To Date'), required=True)
    time_create = fields.Datetime(_('Created Time'), default=fields.Datetime.now)
    time_setting = fields.Datetime(string=_('Setting Time'))
    time_cancel = fields.Datetime(string=_('Cancelled Time'))
    time_assessment = fields.Datetime(string=_('Assessment Time'))
    time_close = fields.Datetime(string=_('Closed Time'))
    sequence = fields.Integer(string=_('Sequence'), default=lambda self: self._get_default_sequence())
    ass_group_ids = fields.One2many(comodel_name='voc.ass_group',
                                    string=_('Assessment Groups'),
                                    inverse_name='period_id')
    ranking_group_ids = fields.One2many(comodel_name='voc.ranking_group',
                                        string=_('Ranking Groups'),
                                        inverse_name='period_id')
    delegate_ids = fields.One2many(comodel_name='voc.delegate',
                                   string=_('Delegates'),
                                   inverse_name='period_id')
    delegate_level_ids = fields.One2many(comodel_name='voc.delegate.level',
                                         string=_('Delegate Levels'),
                                         inverse_name='period_id')
    category_ids = fields.One2many(comodel_name='voc.ass_category',
                                   string=_('Assessment Categories'),
                                   inverse_name='period_id')
    assignment_ids = fields.One2many(comodel_name='voc.ass_assignment',
                                     inverse_name='period_id',
                                     string=_('Assignments'))
    assessment_ids = fields.One2many(comodel_name='voc.assessment', inverse_name='period_id',
                                     string=_('Assessments'))
    assessment_hdr_ids = fields.One2many(comodel_name='voc.assessment.hdr', inverse_name='period_id',
                                         string=_('Assessments HDR'))
    assessment_ranking_ids = fields.One2many(comodel_name='voc.assessment.ranking', inverse_name='period_id',
                                             string=_('Assessments Ranking'))
    state = fields.Selection(selection=[('new', _('Not started yet')),
                                        ('setting', _('Setting up')),
                                        ('in_progress', _('In Progress')),
                                        ('closed', _('Closed')),
                                        ('cancel', _('Cancelled'))],
                             string=_('Status'), default='new')
    view_sub_assessment = fields.Boolean(string=_('Allow to view Sub-Assessments'), default=True)

    access_delegate_log_ids = fields.One2many(comodel_name='access.role.delegate.log', inverse_name='period_id',
                                              string=_('Access Role Delegate'))

    def action_update_access_delegate(self):
        if not self.delegate_ids:
            raise ValidationError("Chưa cấu hình danh sách đơn vị tham gia đánh giá!")
        list_data_log = []
        role_id = self.env.ref('sz_voc.res_roles_voc_delegate')
        list_delegate_line = self.delegate_ids.mapped('detail_ids')
        if not list_delegate_line:
            raise ValidationError("Chưa cấu hình danh sách các đại biểu tham gia đánh giá!")
        for detail in list_delegate_line:
            employee = detail.confirmed_employee_id
            user_id = employee.user_id
            if user_id:
                department_id = detail.department_id
                #   check phân quyền theo phòng ban
                if user_id.department_role_ids.filtered(lambda x: x.role_id == role_id and department_id == x.department_id):
                    continue
                role_department = self.add_role_department_to_user(user_id, role_id, department_id)
                list_data_log.append((0, 0, {
                    'period_id': self.id,
                    'employee_id': employee.id,
                    'department_id': department_id.id,
                    'date_apply': fields.Date.today(),
                }))
        self.access_delegate_log_ids = list_data_log

    def add_role_department_to_user(self, user_id, role_id, department_id):
        department_role_obj = self.env['res.user.department_roles']
        add_role = department_role_obj.create(
            {
                'department_id': department_id.id if department_id else False,
                'user_id': user_id.id if user_id else False,
                'role_id': role_id.id if role_id else False,
            })
        return add_role

    # TODO: Add period info fields
    def _compute_display_name(self):
        for r in self:
            r.display_name = f'[{r.code}] {r.name}'

    @api.model
    def _get_default_sequence(self):
        """

        @return:
        """
        return self.search_count([('date_from', '<', fields.Date.context_today(self))]) + 1

    def _get_published_model_action(self):
        published_model_action = super(VocPeriod, self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
            'create_periods',
            'update_assessment_period',
            'get_detail_period',
            'delete_assessment_period',
            'api_action_run',
            'api_action_setting',
            'api_action_close',
            'api_action_cancel'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocPeriod, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['sz_voc.res_permissions_voc_manage_ass_period','sz_voc.res_permissions_voc_assess_assessment'],
            'create_periods': ['sz_voc.res_permissions_voc_manage_ass_period'],
            'update_assessment_period': ['sz_voc.res_permissions_voc_manage_ass_period'],
            'get_detail_period': ['sz_voc.res_permissions_voc_manage_ass_period'],
            'api_action_run': ['sz_voc.res_permissions_voc_manage_ass_period'],
            'api_action_setting': ['sz_voc.res_permissions_voc_manage_ass_period'],
            'api_action_close': ['sz_voc.res_permissions_voc_manage_ass_period'],
            'api_action_cancel': ['sz_voc.res_permissions_voc_manage_ass_period'],
            'delete_assessment_period': ['sz_voc.res_permissions_voc_manage_ass_period'],

        })
        return published_action_permissions


    def _prepare_domain_for_list(self, filter_conditions=None):
        """

        @param filter_conditions:
        @return:
        """

        if filter_conditions is None:
            filter_conditions = {}

        domain = []

        keyword = filter_conditions.get('keyword')
        if keyword is not None:
            if not isinstance(keyword, str):
                raise ValueError(_('Keyword for searching assessment period must be string!'))
            domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])

        state = filter_conditions.get('state')
        if state is not None:
            # if not isinstance(state, str):
            #     raise ValueError(_('State for searching assessment period must be string!'))
            domain = expression.AND([domain, [('state', 'in', state)]])

        period_date = filter_conditions.get('period_date', False)
        if period_date:
            period_date = str(period_date) + "-01"
            domain = expression.AND([domain, [('date_from', '<=', period_date), ('date_to', '>=', period_date)]])

        return domain

    def _get_general_info(self):
        """

        @return:
        """
        self.ensure_one()

        self = self.with_context(lang='vi_VN')
        lang = get_lang(self.env)

        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'date_from': lang.get_format_datetime_for_api(self.date_from, type='date_format') or '',
            'date_to': lang.get_format_datetime_for_api(self.date_to, type='date_format') or '',
            'sequence': self.sequence,
            'view_sub_assessment': self.view_sub_assessment,
            'state': {
                'value': self.state,
                'string': dict(self._fields['state']._description_selection(self.env))[self.state]
            }
        }

    def get_list(self, filter_conditions=None, limit=20, page=1, sort='date_from desc'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """

        domain = self._prepare_domain_for_list(filter_conditions)
        periods = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)
        return {
            'records': [p._get_general_info() for p in periods],
            'total_records': count
        }

    def create_periods(self, data):
        """
        @param data:
        @return:
        """

        if not len(data):
            raise MissingError(_("Data Input Is Not Enough To Create Period!"))

        name = data.get('name', False)
        if not name:
            raise MissingError(_("Name Period Blank!"))

        code = data.get('code', False)
        if not code:
            raise MissingError(_("Code Period Is Blank!"))

        search_period = self.env['voc.ass_period'].search(['|', ('name', '=', name), ('code', '=', code)], limit=1)
        if search_period:
            raise ValidationError(_('Name or Code Period is Available in System!'))

        date_from = data.get('date_from', False)
        if not date_from:
            raise MissingError(_("Period Date From Blank!"))

        date_to = data.get('date_to', False)
        if not date_to:
            raise MissingError(_("Period Date To Is Blank!"))

        view_sub_assessment = data.get('view_sub_assessment', False)

        date_from = date_from.split("-")
        date_from = str(date_from[0]) + "-" + str(date_from[1]) + "-01"

        date_to = date_to.split("-")
        last_day = calendar.monthrange(int(date_to[0]), int(date_to[1]))
        date_to = str(date_to[0]) + "-" + str(date_to[1]) + "-" + str(last_day[1])

        create_period = self.env['voc.ass_period'].create({
            'name': name,
            'code': code,
            'date_from': date_from,
            'date_to': date_to,
            'view_sub_assessment': view_sub_assessment,
            'state': 'new'
        })

        return create_period.id

    def get_detail_period(self, period_id):
        period = self.browse(period_id)
        if not period:
            raise ValidationError(_("Can Not Find Period ID In System!"))

        period = period.with_context(lang='vi_VN')
        lang = get_lang(period.env)

        data = period._get_general_info()
        data.update({
            "time_create": lang.get_format_datetime_for_api(period.time_create, type='datetime_format') or '',
            "time_setting": lang.get_format_datetime_for_api(period.time_setting, type='datetime_format') or '',
            "time_cancel": lang.get_format_datetime_for_api(period.time_cancel, type='datetime_format') or '',
            "time_assessment": lang.get_format_datetime_for_api(period.time_assessment, type='datetime_format') or '',
            "time_close": lang.get_format_datetime_for_api(period.time_close, type='datetime_format') or ''
        })

        return data

    def update_assessment_period(self, data):
        self.ensure_one()
        vals = {}
        if 'name' in data:
            vals.update(name=data['name'])
        if 'code' in data:
            vals.update(code=data['code'])
        if 'sequence' in data:
            vals.update(sequence=data['sequence'])
        if self.state != 'new' and ('date_from' in data or 'date_to' in data):
            state = dict(self._fields['state']._description_selection(self.env))[self.state]
            raise MissingError(
                f"Không thể chỉnh sửa thời gian vì kỳ đánh giá ID {self.id} đang ở trạng thái {state}!")

        if 'date_from' in data:
            date_from = str(data['date_from']) + "-01"
            vals.update(date_from=date_from)
        if 'date_to' in data:
            data_date_to = data['date_to'].split("-")
            last_day = calendar.monthrange(int(data_date_to[0]), int(data_date_to[1]))
            date_to = str(data_date_to[0]) + "-" + str(data_date_to[1]) + "-" + str(last_day[1])
            vals.update(date_to=date_to)
        if 'view_sub_assessment' in data:
            vals.update(view_sub_assessment=data['view_sub_assessment'])
        return self.write(vals)

    def delete_assessment_period(self):
        """

        @return
        """
        self.ensure_one()
        if self.state != 'new':
            raise MissingError(
                f"không thể xóa bản ghi ở trạng thái {self._get_selection_field_string('state', self.state)}!")
        for categ in self.category_ids:
            categ.detail_ids.unlink()
        for delegate in self.delegate_ids:
            delegate.detail_ids.unlink()
        for ranking_group in self.ranking_group_ids:
            ranking_group.detail_ids.unlink()
        for ass_group in self.ass_group_ids:
            ass_group.detail_ids.unlink()
        for assessment in self.assessment_ids:
            assessment.detail_ids.unlink()
        self.category_ids.unlink()
        self.delegate_ids.unlink()
        self.delegate_level_ids.unlink()
        self.ranking_group_ids.unlink()
        self.ass_group_ids.unlink()
        self.assessment_ids.unlink()
        self.assignment_ids.unlink()
        return self.unlink()

    def _build_period_action(self, action_ext_id):
        action = self.env.ref(action_ext_id).read()[0]
        action_domain = action['domain']
        if not action_domain:
            action_domain = []
        else:
            action_domain = eval(action_domain)
        action_domain.append(('period_id', '=', self.id))
        action['domain'] = action_domain

        action_context = action['context']
        if not action_context:
            action_context = {}
        else:
            action_context = eval(action_context)
        action_context.update(default_period_id=self.id, open_from_period=1)
        action['context'] = action_context

        return action

    def open_config_delegates(self):
        """

        @return:
        """
        self.ensure_one()
        return self._build_period_action('sz_voc.voc_delegate_view_action')

    def open_config_delegate_levels(self):
        """

        @return:
        """
        self.ensure_one()
        return self._build_period_action('sz_voc.voc_delegate_level_view_action')

    def open_config_assessment_groups(self):
        """

        @return:
        """
        self.ensure_one()
        return self._build_period_action('sz_voc.voc_assessment_group_view_action')

    def open_config_ranking_groups(self):
        """

        @return:
        """

        self.ensure_one()
        return self._build_period_action('sz_voc.voc_ranking_group_view_action')

    def open_config_categories(self):
        """

        @return:
        """

        self.ensure_one()
        return self._build_period_action('sz_voc.voc_category_view_action')

    def open_assessments(self):
        """

        @return:
        """

        self.ensure_one()
        return self._build_period_action('sz_voc.voc_assessment_view_action')

    def open_assessment_hdr(self):
        """

        @return:
        """

        self.ensure_one()
        return self._build_period_action('sz_voc.voc_assessment_hdr_view_action')

    def open_assessment_ranking(self):
        """

        @return:
        """

        self.ensure_one()
        return self._build_period_action('sz_voc.voc_assessment_ranking_view_action')

    def action_setting(self):
        """

        @return:
        """
        # self._generate_delegate_levels()
        if self.state != "new":
            state = dict(self._fields['state']._description_selection(self.env))[self.state]
            raise ValidationError(_(f'Can Not Change State From {state} To Setting Up'))

        return self.write({'state': 'setting', 'time_setting': fields.Datetime.now()})

    def action_update_new_config(self):
        """
        """
        self.ass_group_ids.detail_ids.create_assignment_rules()
        return True

    def action_run(self):
        """
        TODO: Run VOC, send all assessment to delegates
        @return:
        """
        self.ensure_one()

        if self.state != "setting":
            state = dict(self._fields['state']._description_selection(self.env))[self.state]
            raise ValidationError(_(f'Can Not Change State From {state} To Progress'))

        self.delegate_ids.action_done()
        # for group in self.ass_group_ids:
        #     group.action_generate_assignment_rules()

        self._generate_assessments()
        self.assessment_ids.action_notify()
        return self.write({'state': 'in_progress', 'time_assessment': fields.Datetime.now()})
    
    def action_test_email(self):
        # 10120
        # _action_single_notify()
        userIds = self.env['ir.config_parameter'].sudo().get_param('voc.test.email.users.id')
        # Split the userIds string into an array by ','
        user_ids_array = userIds.split(',')

        # Convert the array elements to integers
        user_ids_array = list(map(int, user_ids_array))
        assessmentId = self.env['ir.config_parameter'].sudo().get_param('voc.test.email.assessment.id')
        if assessmentId:
            if assessmentId.isnumeric():
                assessmentId = int(assessmentId)
                self.env['bas.push.noti'].action_push_noti_queue('new_assessment', assessmentId, False, False, user_ids_array)
        return True

    def action_close(self):
        """
        TODO: implement this func
        Close assessment period
        Do not accept any submission from employee
        @return:
        """
        if self.state != "in_progress":
            state = dict(self._fields['state']._description_selection(self.env))[self.state]
            raise ValidationError(_(f'Can Not Change State From {state} To Closed'))
        str_error = ''
        for ass in self.assessment_ids:
            #phiếu chính chưa đánh giá
            if ass.level == '1' and ass.state == 'new':
                str_error += ass.employee_id.work_email + ' - ' + ass.employee_id.name + ' - ' + ass.department_id.name + '\n'
        if str_error != '':
            raise ValidationError(
                'Còn các phiếu chính chưa thực hiện đánh giá, BTC vui lòng copy danh sách phiếu chính và yêu cầu hoàn thành trước khi đóng kỳ. Danh sách phiếu chính: \n' + str_error)
        self.assessment_ids.action_done()
        return self.write({'state': 'closed', 'time_close': fields.Datetime.now()})

    def action_ranking(self):
        """

        @return:
        """
        self.ensure_one()
        self.assessment_hdr_ids.unlink()
        self.assessment_ranking_ids.unlink()
        self.env['voc.assessment.ranking.line'].search([('ranking_id', '=', False)]).unlink()
        if self.state != 'closed':
            raise ValidationError(_('Cannot ranking before close assessment period!'))

        hdr = self.env['voc.assessment.hdr'].create_assessment_hdr(self)
        hdr.compute_scores()
        assessment_rankings = self.env['voc.assessment.ranking'].create_assessment_ranking(self)
        self.env['voc.assessment.ranking.line'].create_assessment_ranking_line(assessment_rankings)
        assessment_rankings.ranking()

    def action_reranking(self):
        assessment_rankings = self.env['voc.assessment.ranking'].search([('period_id', '=', self.id)])
        for rnk in assessment_rankings:
            rnk.assessment_ranking_line_ids.unlink()
        assessment_rankings.unlink()
        assessment_rankings = self.env['voc.assessment.ranking'].create_assessment_ranking(self)
        self.env['voc.assessment.ranking.line'].create_assessment_ranking_line(assessment_rankings)
        assessment_rankings.ranking()
        
    def action_cancel(self):
        """

        @return:
        """
        if self.state not in ["new", 'setting']:
            state = dict(self._fields['state']._description_selection(self.env))[self.state]
            raise ValidationError(_('Can Not Change State From %s To Cancelled.') % state)

        return self.write({'state': 'cancel', 'time_cancel': fields.Datetime.now()})

    def _validate_delegate_levels(self):
        """

        @return:
        """
        self.ensure_one()
        configured_delegate_levels = {}
        for config in self.delegate_level_ids:
            if config.category_id.id in configured_delegate_levels:
                if config.level not in configured_delegate_levels[config.category_id.id]:
                    configured_delegate_levels[config.category_id.id].add(config.level)
            else:
                configured_delegate_levels[config.category_id.id] = {config.level}

        all_categories = self.category_ids.ids
        all_levels = set(map(lambda x: x[0], self.env['voc.config'].delegate_levels))
        for categ in all_categories:
            if categ not in configured_delegate_levels or \
                    configured_delegate_levels[categ] != all_levels:
                raise ValidationError(_('You need to config all delegate levels for all '
                                        'categories before set up delegate details!'))

    def _prepare_department_delegate_vals(self, department):
        """

        @param department:
        @return:
        """
        return {
            'name': _('Define Delegate for %s in %s') % (department.name, self.name),
            'department_id': department.id,
            'period_id': self.id,
            'state': 'processing'
        }

    def button_generate_delegate_levels(self):
        """

        @return:
        """
        return self._generate_delegate_levels()

    def _generate_delegate_levels(self):
        delegate_level_vals = []
        for categ in self.category_ids:
            for level in self.env['voc.config'].delegate_levels:
                delegate_level_vals.append({
                    'name': _('Config level %s for %s') % (level[1], categ.name),
                    'category_id': categ.id,
                    'level': level[0],
                    'ratio': 80 if level[0] == '1' else 20,
                    'period_id': self.id
                })
        return self.env['voc.delegate.level'].create(delegate_level_vals)

    def _get_available_departments(self):
        """
        Get all departments available for this assessment period
        @return:
        """
        self.ensure_one()
        departments = self.env['voc.ass_category.detail'].search([
            ('period_id', '=', self.id),
            ('status_adjusted', '=', '1')
        ]).mapped('department_id')
        return departments

    def _get_delegates_by_department(self, department):
        """

        @param department:
        @return:
        """
        self.ensure_one()
        delegates = self.env['voc.delegate'].search([
            ('period_id', '=', self.id),
            ('department_id', '=', department.id),
            ('state', '=', 'done')
        ])
        return delegates.detail_ids
        # return delegate.detail_ids.mapped('confirmed_employee_id')

    def button_generate_delegates(self):
        """

        @return:
        """
        return self._generate_delegates()

    def _generate_delegates(self):
        """
        TODO: implement this func, generate detail by category type
        @return:
        """
        self.ensure_one()
        if not self.category_ids.ids or not self.category_ids.mapped('detail_ids').ids:
            raise ValidationError(_('You need to config categories before config delegates'))

        self._validate_delegate_levels()
        delegate_model = self.env['voc.delegate']

        departments = self._get_available_departments()
        delegate_vals = []
        for d in departments:
            existed_delegate = delegate_model.search([('period_id', '=', self.id), ('department_id', '=', d.id)])
            if existed_delegate.ids:
                continue
            delegate_vals.append(self._prepare_department_delegate_vals(d))
        delegates = self.env['voc.delegate'].create(delegate_vals)
        delegates._action_generate_delegate_details()
        return delegates

    def _prepare_assessment_vals(self, department, employee):
        """

        @param department:
        @param employee:
        @return:
        """
        if isinstance(department, int):
            department = self.env['hr.department'].browse(department)
        if isinstance(employee, int):
            employee = self.env['hr.employee'].browse(employee)
        delegate_detail = self.env['voc.delegate.detail'].search([
            ('department_id', '=', department.id),
            ('confirmed_employee_id', '=', employee.id),
            ('period_id', '=', self.id),
            ('delegate_id.state', '=', 'done')
        ])

        domain = [('level', '=', delegate_detail.level),
                  ('period_id', '=', self.id),
                  ('voters_id', '=', delegate_detail.voters_id.id)]

        # Use last category that cover the department
        category = self.env['voc.ass_category.detail'].search([
            ('period_id', '=', self.id),
            ('department_id', '=', department.id),
            ('status_adjusted', '=', '1')
        ], limit=1, order='id desc').category_id

        level = self.env['voc.delegate.level'].search(domain + [('category_id', '=', category.id)], limit=1, order='id')
        if not level.id:
            level = self.env['voc.delegate.level'].search(domain, limit=1, order='id')

        if not level.id:
            raise ValidationError(_('Please config ratio for `%s` of department `%s`')
                                  % (delegate_detail.voters_id.name, f'[{department.code}] {department.name}'))

        return {
            # 'name': _('Assessments of %s from %s') % (employee.name or '', department.name or ''),
            'name': 'Bản đánh giá bởi ' + str(employee.name or '') + ' từ ' + str(department.name or ''),
            'department_id': department.id,
            'employee_id': employee.id,
            'period_id': self.id,
            'level': delegate_detail.level,
            'level_id': level.id,
            # 'voters_id': delegate_detail.voters_id.id
        }

    def _validate_period(self):
        """

        @return:
        """
        periods = self.mapped('period_id')
        if len(periods.ids) > 1:
            raise ValidationError(_('Cannot generate assessments for more than one period at once time!'))
        if periods.state != 'setting':
            raise ValidationError(_('Cannot generate assessments since period not in setting state!'))
        return periods

    def button_generate_assessments(self):
        """

        @return:
        """
        self.ensure_one()
        return self._generate_assessments()

    def _generate_assessments(self):
        """
        TODO:
        @return:
        """
        assessment_model = self.env['voc.assessment']
        assessment_detail_model = self.env['voc.assessment.detail']
        assessment_detail_vals = []
        group_assignments = {}
        for assignment in self.assignment_ids:
            # if assignment.status != 'allow' or not assignment.group_detail_ids.ids:
            if assignment.status != 'allow':
                continue
            key = (assignment.response_department_id.id, assignment.employee_id.id)
            if key not in group_assignments:
                group_assignments[key] = assignment
            else:
                group_assignments[key] |= assignment

        prepared_assessment_details = []
        for department_id, e_id in group_assignments:
            if not e_id:
                delegate_config = self.env['voc.delegate'].search([
                    ('department_id', '=', department_id),
                    ('period_id', '=', self.id),
                    ('state', '=', 'done')
                ])
                employee_ids = delegate_config.detail_ids.mapped('confirmed_employee_id').ids
            else:
                employee_ids = [e_id]

            for employee_id in employee_ids:
                assessment = assessment_model.search([('period_id', '=', self.id),
                                                      ('department_id', '=', department_id),
                                                      ('employee_id', '=', employee_id)])
                if not assessment.ids:
                    assessment = assessment_model.create(self._prepare_assessment_vals(department_id, employee_id))
                for assignment in group_assignments[(department_id, e_id)]:
                    key = (department_id, assignment.target_department_id.id, employee_id)
                    if key in prepared_assessment_details:
                        continue
                    prepared_assessment_details.append(key)
                    existed_assessment_detail = assessment_detail_model.search([
                        ('period_id', '=', self.id),
                        ('response_department_id', '=', department_id),
                        ('target_department_id', '=', assignment.target_department_id.id),
                        ('employee_id', '=', employee_id)
                    ])
                    if existed_assessment_detail.ids:
                        # This assessment is existed, so we not need to create a new one
                        existed_assessment_detail.write({'assessment_id': assessment.id})
                        continue
                    assessment_detail_vals.append(assignment._prepare_assessment_detail_vals(assessment))

        return self.env['voc.assessment.detail'].create(assessment_detail_vals)

    def api_action_cancel(self, period_id):
        """

        @return:
        """
        period = self.browse(period_id)
        if not period:
            raise ValidationError(_("Can Not Find Period In System!"))

        return period.action_cancel()

    def api_action_close(self, period_id):
        """
        implement this func
        Close assessment period
        Do not accept any submission from employee
        @return:
        """
        period = self.browse(period_id)
        if not period:
            raise ValidationError(_("Can Not Find Period In System!"))

        return period.action_close()

    def api_action_run(self, period_id):
        """
        Run VOC, send all assessment to delegates
        @return:
        """
        period = self.browse(period_id)
        if not period:
            raise ValidationError(_("Can Not Find Period In System!"))

        return period.action_run()

    def api_action_setting(self, period_id):
        """

        @return:
        """
        period = self.browse(period_id)
        if not period:
            raise ValidationError(_("Can Not Find Period In System!"))

        return period.action_setting()


class AccessRoleDelegateLog(models.Model):
    _name = "access.role.delegate.log"

    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Period'))
    employee_id = fields.Many2one(comodel_name='hr.employee', string=_('Employee'))
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'))
    date_apply = fields.Date("Date Apply")
