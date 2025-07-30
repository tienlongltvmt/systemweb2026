# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import AccessDenied, ValidationError, MissingError
from odoo.osv import expression
from odoo.exceptions import AccessDenied


class VocAssessmentPermission(models.AbstractModel):
    _name = 'voc.assessment.permission'
    _description = 'Voc Assessment Permission'

    def _check_permission_read(self, group):
        """

        @param group:
        @return:
        """

        if group not in ('user', 'admin'):
            raise PermissionError(_('You do not have permission to view assessment(s) with ID %s') % self.ids)
        if group == 'user':
            for ass in self:
                delegate_level = self.env['voc.delegate.detail'].search([
                    ('department_id', '=', ass.department_id.id),
                    ('confirmed_employee_id', '=', self.env.user.employee_id.id),
                    ('period_id', '=', ass.period_id.id),
                    ('state', '=', 'done')
                ]).level

                if ass.employee_id.user_id.id != self.env.user.id and delegate_level != '1' and ass.level == '1':
                    raise PermissionError(_('You do not have permission to view assessment with ID %s') % ass.id)
        return True

    def _check_permission_update(self, group):
        """

        @param group:
        @return:
        """

        if group not in ('user', 'admin'):
            raise PermissionError(_('You do not have permission to update assessment(s) with ID %s') % self.ids)
        for ass in self:
            if ass.employee_id.user_id.id != self.env.user.id:
                raise PermissionError(_('You do not have permission to update assessment with ID %s') % ass.id)
        return True

    def _check_permission_create(self, group):
        """

        @param group:
        @return:
        """
        raise PermissionError(_('You do not have permission to create assessment'))

    def _check_permission_delete(self, group):
        """

        @param group:
        @return:
        """
        raise PermissionError(_('You do not have permission to delete assessment(s) with ID %s') % self.ids)

    def _check_permission(self, action='read'):
        """

        @param action: read|update|create|delete
        @return:
        """
        if self.env.context.get('trusted_action'):
            return True
        if self.env.user.has_permission('sz_voc.res_permissions_voc_manage_master_data'):
            group = 'admin'
        elif self.env.user.has_permission('sz_voc.res_permissions_voc_assess_assessment'):
            group = 'user'
        else:
            group = None

        if action == 'read':
            self._check_permission_read(group)
        elif action == 'update':
            self._check_permission_update(group)
        elif action == 'create':
            self._check_permission_create(group)
        elif action == 'delete':
            self._check_permission_delete(group)
        else:
            raise PermissionError('Action is not specific!')

        return True


class VocAssessment(models.Model):
    _name = 'voc.assessment'
    _description = 'Voc Assessment'
    _inherit = 'voc.assessment.permission'

    name = fields.Char(string=_('Name'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'), required=True)
    period_sequence = fields.Integer(string=_('Period Sequence'), related='period_id.sequence',
                                     store=True, readonly=True)
    period_name = fields.Char(string=_('Period Name'), related='period_id.name', store=True, readonly=True)
    period_code = fields.Char(string=_('Period Code'), related='period_id.code', store=True, readonly=True)
    department_id = fields.Many2one(comodel_name='hr.department',
                                    string=_('Response Department'), required=True)
    employee_id = fields.Many2one(comodel_name='hr.employee', string=_('Delegate'), required=True)
    level = fields.Selection(selection=lambda self: self.env['voc.config'].delegate_levels,
                             string=_('Delegate Level'))
    department_name = fields.Char(string=_('Department Name'), related='department_id.name', store=True, readonly=True)
    department_code = fields.Char(string=_('Department Code'), related='department_id.code', store=True, readonly=True)
    detail_ids = fields.One2many(comodel_name='voc.assessment.detail', string=_('Details'),
                                 inverse_name='assessment_id')
    count_assessment_detail = fields.Integer(string=_('Number of Assessments'),
                                             compute='_compute_count_assessment_detail',
                                             store=True)
    count_done_assessment_detail = fields.Integer(string=_('Number of Submitted Assessments'),
                                                  compute='_compute_count_done_assessment_detail',
                                                  store=True)
    state = fields.Selection(selection=[('new', _('New')),
                                        ('in_progress', _('In Progress')),
                                        ('done', _('Done'))], default='new', string=_('Status'))
    # voters_id = fields.Many2one('voc.config_voters', string=_('Voters'))
    level_id = fields.Many2one('voc.delegate.level', string=_('Voter'))

    def _get_published_model_action(self):
        published_model_action = super(VocAssessment, self)._get_published_model_action()
        published_model_action.extend([
            'list_my_assessments',
            'list_assessments',
            'get_assessment_details',
            'submit_assessment_details'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocAssessment, self)._get_model_action_permissions()
        published_action_permissions.update({
            'list_my_assessments': ['sz_voc.res_permissions_voc_assess_assessment'],
            'list_assessments': ['sz_voc.res_permissions_voc_assess_assessment'],
            'get_assessment_details': ['sz_voc.res_permissions_voc_assess_assessment'],
            'submit_assessment_details': ['sz_voc.res_permissions_voc_assess_assessment']
        })
        return published_action_permissions

    @api.depends('detail_ids')
    def _compute_count_assessment_detail(self):
        """

        @return:
        """
        for r in self:
            r.count_assessment_detail = len(r.detail_ids.ids)

    @api.depends('detail_ids', 'detail_ids.state')
    def _compute_count_done_assessment_detail(self):
        """

        @return:
        """
        for r in self:
            r.count_done_assessment_detail = len(r.detail_ids.filtered(lambda x: x.state == 'done'))

    def action_done(self):
        """

        @return:
        """
        self.detail_ids.action_done()
        self.write({'state': 'done'})

    # def create_assessment(self, department_id, employee_id):
    #     """
    #
    #     @param department_id:
    #     @param employee_id:
    #     @return:
    #     """
    #     department = self.env['hr.department'].browse(department_id)
    #     employee = self.env['hr.employee'].browse(employee_id)
    #     return self.create(self._prepare_assessment_vals(department, employee))

    def _action_single_notify(self):
        """
        @return:
        """
        if self.state == 'done':
            return
        else:
            # TODO: implement this logic in sub-module
            pass

    def action_notify(self):
        """

        @return:
        """
        for r in self:
            r._action_single_notify()

    @api.model
    def _get_current_period(self, period):
        """

        @return:
        """
        today = fields.Date.context_today(self)
        return self._get_period_by_date(today, period)

    @api.model
    def _get_period_by_date(self, date):
        """

        @param date: date or string in date format
        @return:
        """
        return self.env['voc.ass_period'].search([('date_from', '<=', date), ('date_to', '>=', date)],
                                                 limit=1, order='id desc')

    @api.model
    def _get_latest_period(self):
        """

        @return:
        """
        return self.env['voc.ass_period'].search([('state', 'in', ['in_progress', 'closed'])], order='date_from desc', limit=1)

    def _prepare_domain_for_list(self, filter_conditions=None):
        """

        @param filter_conditions: dict with format below:
        {
            "keyword": string,
            "period_id": int,
            "employee_id": int,
            "department_id": int,
            "level": string, // available value of string: "1", "2"
            "state": string
        }
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}

        domain = []

        keyword = filter_conditions.get('keyword')
        if keyword is not None:
            if not isinstance(keyword, str):
                raise ValueError(_('Keyword for searching assessment must be string!'))
            if keyword.strip():
                domain = expression.AND([domain, [('name', 'ilike', keyword)]])

        period_id = filter_conditions.get('period_id', None)
        if period_id is not None:
            if not isinstance(period_id, int):
                raise ValueError(_('Period ID for searching assessment must be integer!'))
            domain = expression.AND([domain, [('period_id', '=', period_id)]])

        employee_id = filter_conditions.get('employee_id', None)
        if employee_id is not None:
            if not isinstance(employee_id, int):
                raise ValueError(_('Employee ID for searching assessment must be integer!'))
            domain = expression.AND([domain, [('employee_id', '=', employee_id)]])

        department_id = filter_conditions.get('department_id', None)
        if department_id is not None:
            if not isinstance(department_id, int):
                raise ValueError(_('Department ID for searching assessment must be integer!'))
            domain = expression.AND([domain, [('department_id', '=', department_id)]])

        level = filter_conditions.get('level', None)
        if level is not None:
            if not isinstance(level, str):
                raise ValueError(_('Delegate level for searching assessment must be string!'))
            domain = expression.AND([domain, [('level', '=', level)]])

        state = filter_conditions.get('state', None)
        if state is not None:
            if not isinstance(state, str):
                raise ValueError(_('Status ID for searching assessment must be string!'))
            domain = expression.AND([domain, [('state', '=', state)]])

        return domain

    def _prepare_domain_for_my_list(self):
        """

        @return:
        """
        current_employee = self.env.user.employee_id

        # Domain for user's assessments
        domain = [('employee_id', '=', current_employee.id)]

        # Domain for user's department's assessments if user is important voter of department
        # Only filter for periods that allow to see sub-assessments
        for period in self.env['voc.ass_period'].search([('view_sub_assessment', '=', True)]):
            delegates = self.env['voc.delegate.detail'].search([
                ('confirmed_employee_id', '=', current_employee.id),
                ('period_id', '=', period.id),
                ('state', '=', 'done')])
            for delegate_info in delegates:
                if delegate_info.level == '2':
                    continue
                domain = expression.OR([domain, ['&', '&',
                                                 ('period_id', '=', period.id),
                                                 ('department_id', '=', delegate_info.department_id.id),
                                                 ('level', '=', '2')]])

        return domain

    def list_my_assessments(self, filter_conditions=None, limit=20, page=1, sort='period_sequence desc'):
        """
        API list all user's assessments for VOC Users
        URL: /api/v2/common/voc.assessment/list_my_assessments
        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """

        # Build domain with filter conditions
        domain = self._prepare_domain_for_list(filter_conditions)

        # Add domain for user's list
        domain = expression.AND([domain, self._prepare_domain_for_my_list()])

        assessments = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count_assessments = self.search_count(domain)

        data = [ass._get_general_info(detail_score=True,
                                      filter_target_department=filter_conditions.get('target_department_id')) for ass in
                assessments]

        return {
            'records': data,
            'total_records': count_assessments
        }

    def list_assessments(self, filter_conditions=None, limit=20, page=1, sort='period_sequence desc'):
        """
        API list all assessments for VOC Admin
        URL: /api/v2/common/voc.assessment/list_assessments
        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """

        domain = self._prepare_domain_for_list(filter_conditions)
        assessments = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count_assessments = self.search_count(domain)
        return {
            'records': [ass._get_general_info(detail_score=True) for ass in assessments],
            'total_records': count_assessments
        }

    def _get_general_info(self, detail_score=False, filter_target_department=None):
        """

        @return:
        """
        attitude = []
        performance = []
        quality = []
        for score in self.detail_ids:
            if not score.ignore:
                attitude.append(score.score_attitude)
                performance.append(score.score_performance)
                quality.append(score.score_quality)
        everage_attitude = round(sum(attitude) / len(attitude), 1) if len(attitude) != 0 else 0
        everage_performance = round(sum(performance) / len(performance), 1) if len(attitude) != 0 else 0
        everage_quality = round(sum(quality) / len(quality), 1) if len(attitude) != 0 else 0
        info = {
            'id': self.id,
            'name': self.name,
            'period_id': {
                'id': self.period_id.id,
                'name': self.period_id.name or None,
                'code': self.period_id.code or None,
            },
            'employee_id': {
                'id': self.employee_id.id,
                'name': self.employee_id.name or None,
                'email': self.employee_id.work_email or None,
                # TODO: fill avatar in sub-module
            },
            # 'level': {
            #     'value': self.level or None,
            #     'string': dict(self._fields['level']._description_selection(self.env))[
            #         self.level] if self.level else None
            # },
            'level': {
                'value': self.level_id.voters_id.id or None,
                'string': self.level_id.voters_id.name if self.level_id else ''
            },
            'allow_ignore': self.level != '1',
            'department_id': {
                'id': self.department_id.id,
                'name': self.department_id.name or '',
                'code': self.department_id.code or '',
                'parent_name': self.department_id.org_level_4.name or '',
                'parent_code': self.department_id.org_level_4.code or '',
                'complete_name_org_4': self.department_id.complete_name_org_4
            },
            'score_attitude': everage_attitude,
            'score_performance': everage_performance,
            'score_quality': everage_quality,
            'count_assessment_detail': self.count_assessment_detail,
            'count_done_assessment_detail': self.count_done_assessment_detail,
            'state': {
                'value': self.state,
                'string': dict(self._fields['state']._description_selection(self.env))[self.state]
            }
        }
        if detail_score:
            details = self.detail_ids
            if filter_target_department:
                details = details.filtered(lambda x: x.target_department_id.id == filter_target_department)
            info.update(children=[detail._get_score_info() for detail in details])
        return info

    def _get_detail_info(self):
        """

        @return:
        """
        info = self._get_general_info()
        info.update(detail_ids=[detail._get_info() for detail in self.detail_ids])
        return info

    def get_assessment_details(self, assessment_id=None):
        """
        Function for API detail assessment
        url: /api/v2/common/voc.assessment/get_assessment_details
        @param assessment_id: int
        @return:
        """
        if not assessment_id:
            return []
        assessment = self.search([('id', '=', assessment_id)])
        if not assessment.id:
            raise MissingError(_('Assessment with ID %s is not found in system!'))
        assessment._check_permission('read')
        # get get my list assessments

        # Add domain for user's list
        domain = self._prepare_domain_for_my_list()

        assessments = self.search(domain)
        list_asssessment_id = assessments.mapped('id')

        if assessment_id not in list_asssessment_id:
            raise AccessDenied(_('You do not have permission to view assessment with ID %s') % assessment_id)
        # if not exist, raise AccessDenied
        return assessment._get_detail_info()

    def submit_assessment_details(self, data):
        """
        Function to create api for updating assessment detail when user submit answers
        URL: /api/v2/common/voc.assessment/submit_assessment_details
        @param data:
        @return:
        """
        # period = self._get_current_period()
        # if period.state != 'in_progress':
        #     raise ValidationError(_('Cannot submit assessments since period is not running'))

        updated_assessments = self.env['voc.assessment.detail']
        assessment_detail_model = self.env['voc.assessment.detail']
        for answer in data:
            assessment_id = answer.get('id')
            assessment = assessment_detail_model.search([('id', '=', assessment_id)])

            if not assessment:
                raise MissingError(_('Assessment with ID %s is not found in system!') % assessment_id)
            # period = self._get_current_period()
            period = assessment.period_id
            if period.state != 'in_progress':
                raise ValidationError(_('Cannot submit assessments since period is not running'))

            assessment._check_permission('update')

            if assessment.locked:
                raise ValidationError(_('This assessment was submitted already and can not be updated'))

            update_vals = assessment_detail_model._prepare_answer_vals_from_api(answer)
            assessment.write(update_vals)
            # #check thêm có Đại biểu đi đánh giá cho 2 đơn vị --> cập nhật bản đánh giá sang các thằng còn lại
            # assessment_detail_duplicate = assessment_detail_model.search([('id', '!=', assessment.id),
            #                                                               ('assessment_id', '!=', assessment.assessment_id.id),
            #                                                               ('period_id', '=', assessment.period_id.id),
            #                                                               ('employee_id', '=', assessment.employee_id.id),
            #                                                               ('target_department_id', '=', assessment.target_department_id.id),
            #                                                               ])
            # if assessment_detail_duplicate:
            #     for dup in assessment_detail_duplicate:
            #         dup.write(update_vals)
            #     assessment_detail_duplicate.write({'submitted': True, 'submit_time': fields.Datetime.now()})

            updated_assessments |= assessment
        updated_assessments.write({'submitted': True, 'submit_time': fields.Datetime.now()})
        updated_assessments.mapped('assessment_id').write({'state': 'in_progress'})

        return [ass._get_info() for ass in updated_assessments]


class VocAssessmentDetail(models.Model):
    _name = 'voc.assessment.detail'
    _description = 'Voc Assessment Detail'
    _inherit = 'voc.assessment.permission'

    name = fields.Char(string=_('Name'))
    assessment_id = fields.Many2one(comodel_name='voc.assessment', required=True,
                                    string=_('Master Assessment'), ondelete='cascade')
    period_id = fields.Many2one(comodel_name='voc.ass_period',
                                string=_('Assessment Period'),
                                related='assessment_id.period_id',
                                store=True, readonly=True)
    employee_id = fields.Many2one(comodel_name='hr.employee',
                                  string=_('Delegate'),
                                  related='assessment_id.employee_id',
                                  store=True, readonly=True)
    response_department_id = fields.Many2one(comodel_name='hr.department',
                                             string=_('Response Department'),
                                             related='assessment_id.department_id',
                                             store=True, readonly=True)
    target_department_id = fields.Many2one(comodel_name='hr.department',
                                           string=_('Target Department'), required=True)
    score_quality = fields.Float(string=_('Quality'))
    score_performance = fields.Float(string=_('Performance'))
    score_attitude = fields.Float(string=_('Attitude'))
    good_request_type_codes = fields.Char(string=_('Good Request Types Codes'))
    bad_request_type_codes = fields.Char(string=_('Bad Request Types Codes'))
    good_service_ids = fields.Many2many(comodel_name='hr.department.service',
                                        relation='voc_assessment_detail_good_service_rel',
                                        column1='assessment_id', column2='service_id', string='Good Department Services')
    bad_service_ids = fields.Many2many(comodel_name='hr.department.service',
                                       relation='voc_assessment_detail_bad_service_rel',
                                       column1='assessment_id', column2='service_id', string='Bad Department Services')
    comment = fields.Text(string=_('Another Idea'))
    state = fields.Selection(selection=lambda self: self.env['voc.assessment']._fields['state']._description_selection(self.env),
                             related='assessment_id.state', string=_('Status'))
    ignore = fields.Boolean(string=_('Ignore'), default=False)
    submitted = fields.Boolean(string=_('Submitted', default=False))
    submit_time = fields.Datetime(string=_('Submission Time'))
    locked = fields.Boolean(string=_('Locked'), default=False)
    assessment_hdr_id = fields.Many2one(comodel_name='voc.assessment.hdr', string=_('Assessment HDR'))

    def action_lock(self):
        """

        @return:
        """
        return self.write({'locked': True})

    def _action_done(self):
        """

        @return:
        """
        self.ensure_one()
        vals = {'locked': True}
        if not self.submitted:
            vals.update(ignore=True, score_quality=-1, score_performance=-1, score_attitude=-1)
        self.write(vals)

    def action_done(self):
        """

        @return:
        """
        for r in self:
            r._action_done()

    def _get_score_employee_info(self):
        return {
            'id': self.id,
            'employee_id': {
                'id': self.employee_id.id,
                'name': self.employee_id.name,
                'email': self.employee_id.work_email,
                'avatar': self.employee_id.user_id.get_avatar_url()
            },
            'level': {'value': self.assessment_id.level_id.id, 'string': self.assessment_id.level_id.name},

            'score_quality': self.score_quality,
            'score_performance': self.score_performance,
            'score_attitude': self.score_attitude,
            'good_request_type_ids': [{'id': rq.id, 'name': rq.name, 'code': rq.code} for rq in self.good_request_type_ids],
            'bad_request_type_ids': [{'id': rq.id, 'name': rq.name, 'code': rq.code} for rq in self.bad_request_type_ids],
            'comment': self.comment
        }

    def _get_info(self):
        """

        @return:
        """
        self.ensure_one()
        return {
            'id': self.id,
            'name': self.name or None,
            'period_id': {
                'id': self.period_id.id,
                'name': self.period_id.name or None,
                'code': self.period_id.code or None
            },
            'response_department_id': {
                'id': self.response_department_id.id,
                'name': self.response_department_id.name or '',
                'code': self.response_department_id.code or '',
                'parent_name': self.response_department_id.org_level_4.name or '',
                'parent_code': self.response_department_id.org_level_4.code or '',
                'complete_name_org_4': self.response_department_id.complete_name_org_4
            },
            'target_department_id': {
                'id': self.target_department_id.id,
                'name': self.target_department_id.name or None,
                'code': self.target_department_id.code or None,
                'parent_name': self.target_department_id.org_level_4.name or '',
                'parent_code': self.target_department_id.org_level_4.code or '',
                'complete_name_org_4': self.target_department_id.complete_name_org_4
            },
            'score_quality': self.score_quality,
            'score_performance': self.score_performance,
            'score_attitude': self.score_attitude,
            'good_request_type_codes': self.good_request_type_codes,
            'bad_request_type_codes': self.bad_request_type_codes,
            'good_request_type_ids': [{'id': rt.id,
                                       'name': rt.name,
                                       'code': rt.code} for rt in self.good_service_ids],
            'bad_request_type_ids': [{'id': rt.id,
                                      'name': rt.name,
                                      'code': rt.code} for rt in self.bad_service_ids],
            'comment': self.comment or None,
            'ignore': self.ignore,
            'locked': self.locked or (self.env.user.employee_id.id != self.employee_id.id)
        }

    def _get_score_info(self):
        """

        @return:
        """
        self.ensure_one()
        return {
            'id': self.id,
            'target_department_id': {
                'id': self.target_department_id.id,
                'name': self.target_department_id.name or None,
                'code': self.target_department_id.code or None,
                'parent_name': self.target_department_id.parent_id.name,
                'parent_code': self.target_department_id.parent_id.code
            },
            'score_quality': self.score_quality,
            'score_performance': self.score_performance,
            'score_attitude': self.score_attitude,
            'ignore': self.ignore
        }

    def _prepare_answer_vals_from_api(self, data):
        """

        @param data:
        @return:
        """
        vals = {}

        comment = data.get('comment')
        if comment is not None:
            vals.update(comment=comment)

        ignore = data.get('ignore')
        if ignore:
            vals.update(ignore=True, score_quality=-1, score_performance=-1, score_attitude=-1)
            if not comment:
                raise ValidationError(_('If you abstain from voting, you need to fill down some comment'))
            return vals
        else:
            vals.update(ignore=False)

        score_quality = data.get('score_quality')
        if score_quality is not None:
            vals.update(score_quality=score_quality)

        score_performance = data.get('score_performance')
        if score_performance is not None:
            vals.update(score_performance=score_performance)

        score_attitude = data.get('score_attitude')
        if score_attitude is not None:
            vals.update(score_attitude=score_attitude)

        good_request_type_codes = data.get('good_request_type_codes')
        if good_request_type_codes is not None:
            vals.update(good_request_type_codes=good_request_type_codes)

        bad_request_type_codes = data.get('bad_request_type_codes')
        if bad_request_type_codes is not None:
            vals.update(bad_request_type_codes=bad_request_type_codes)

        good_request_type_ids = data.get('good_request_type_ids')
        if good_request_type_ids is not None:
            vals.update(good_service_ids=[(6, 0, good_request_type_ids)])

        bad_request_type_ids = data.get('bad_request_type_ids')
        if bad_request_type_ids is not None:
            vals.update(bad_service_ids=[(6, 0, bad_request_type_ids)])

        return vals
