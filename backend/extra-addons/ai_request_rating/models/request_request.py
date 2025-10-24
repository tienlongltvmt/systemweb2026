
from odoo import fields, models, api, _


class RequestRequest(models.Model):
    _inherit = "request.request"

    rating_ids = fields.One2many('request.rating', 'request_id', 'All Ratings', readonly=True)
    not_cancel_rating_ids = fields.One2many('request.rating', 'request_id', 'Active Ratings', readonly=True,
                                            domain=[('state', '!=', 'cancel')], copy=False)
    not_cancel_rating_reviewer_ids = fields.Char(compute='_compute_not_cancel_rating_reviewer_ids', store=True)

    done_rating_ids = fields.One2many('request.rating', 'request_id', 'Done Ratings', readonly=True,
                                      domain=[('state', '=', 'done')], copy=False)
    done_rating_reviewer_ids = fields.Char(compute='_compute_done_rating_reviewer_ids', store=True)

    draft_rating_ids = fields.One2many('request.rating', 'request_id', 'Draft Ratings', readonly=True,
                                       domain=[('state', '=', 'draft')], copy=False)
    draft_rating_reviewer_ids = fields.Char(compute='_compute_draft_rating_reviewer_ids', store=True)

    fe_rating_url = fields.Char(compute='_compute_fe_rating_url', type='char')
    actual_working_time = fields.Float(compute='_compute_progress_info',
                                       store=True,
                                       help='Actual working time(minute)')
    progress_percent = fields.Float(compute='_compute_progress_info', store=True)
    rating_progress_id = fields.Many2one('request.rating.progress.config', 
                                         compute='_compute_progress_info', store=True)
    done_rating_user_ids = fields.Char(compute='_compute_done_rating_user_ids', store=True)
    for_rating_user = fields.Boolean(compute='_compute_rating_type', store=True)
    for_rating_department = fields.Boolean(compute='_compute_rating_type', store=True)

    @api.depends('child_ids', 'child_ids.wkf_request', 'parent_id')
    def _compute_rating_type(self):
        for r in self:
            r.for_rating_user = not bool(r.child_ids.ids)
            r.for_rating_department = bool(r.child_ids.filtered(lambda x: x.wkf_request).ids) and\
                                      not bool(r.parent_id.id)

    @api.depends('child_ids.assign_department', 'child_ids.status', 'rating_ids.state', 'rating_ids.reviewer_id',
                 'parent_id')
    def _compute_done_rating_user_ids(self):
        for rec in self:
            if (rec.parent_id and not rec.child_ids) or rec.is_single_root_request:
                rec.done_rating_user_ids = '/{}/'.format(
                    '/'.join([str(user_id) for user_id in rec.done_rating_ids.mapped('reviewer_id').ids]))
                continue

            department_ids = [department['id'] for department in rec._get_departments_for_rating()]
            department_ids.sort()

            user_dict = {}
            for rating in rec.done_rating_ids:
                department_id = rating.reviewee_department_id.id
                reviewer_id = rating.reviewer_id.id

                if not user_dict.get(reviewer_id, False):
                    user_dict[reviewer_id] = []

                user_dict[reviewer_id].append(department_id)

            done_rating_user_ids = []
            for user_id in user_dict.keys():
                user_department_ids = user_dict[user_id]
                user_department_ids.sort()

                miss_department_ids = \
                    [department_id for department_id in department_ids if department_id not in user_department_ids]

                if not miss_department_ids:
                    done_rating_user_ids.append(user_id)

            rec.done_rating_user_ids = '/{}/'.format('/'.join([str(user_id) for user_id in done_rating_user_ids]))

    def _compute_rating_reviewer_ids(self, o2m_field, char_field):
        for rec in self:
            reviewer_ids = getattr(rec, o2m_field).mapped('reviewer_id').ids
            str_reviewer_ids = '/'.join([str(reviewer_id) for reviewer_id in reviewer_ids])
            str_reviewer_ids = f'/{str_reviewer_ids}/'
            setattr(rec, char_field, str_reviewer_ids)

    @api.depends('rating_ids.state', 'rating_ids.reviewer_id')
    def _compute_not_cancel_rating_reviewer_ids(self):
        self._compute_rating_reviewer_ids('not_cancel_rating_ids', 'not_cancel_rating_reviewer_ids')

    @api.depends('rating_ids.state', 'rating_ids.reviewer_id')
    def _compute_done_rating_reviewer_ids(self):
        self._compute_rating_reviewer_ids('done_rating_ids', 'done_rating_reviewer_ids')

    @api.depends('rating_ids.state', 'rating_ids.reviewer_id')
    def _compute_draft_rating_reviewer_ids(self):
        self._compute_rating_reviewer_ids('draft_rating_ids', 'draft_rating_reviewer_ids')

    def _compute_progress_percent(self):
        for rec in self:
            actual_working_time = rec.actual_working_time
            bas_limit_time = rec.bas_limit_time

            progress_percent = bas_limit_time and actual_working_time * 100 / bas_limit_time or 0
            rec.progress_percent = progress_percent

    # get progress percentage for each org_level 4 on root request
    def get_root_request_department_progress_percent(self):
        self.ensure_one()
        res = {}

        sub_requests = self.search([
            ('root_request_id', '=', self.id),
            ('is_leaf', '=', True)
        ])
        for sub_request in sub_requests:
            department = sub_request.assign_department.org_level_4

            if not res.get(department.id, False):
                res[department.id] = {
                    'department': department,
                    'requests': []
                }
            res[department.id]['requests'].append(sub_request)

        for department_id in res.keys():
            percent_list = []
            for sub_request in res[department_id]['requests']:
                actual_percent = sub_request.progress_percent
                percent_list.append(actual_percent)
            avg_percent = percent_list and sum(percent_list) / len(percent_list) or 0
            avg_percent = round(avg_percent, 1)

            res[department_id]['avg_percent'] = avg_percent
        return res

    def check_progress_config(self, config, actual_percent):
        self.ensure_one()

        if config.from_percentage >= 0:
            if not (actual_percent > config.from_percentage):
                return False

        if config.to_percentage >= 0:
            if not (actual_percent <= config.to_percentage):
                return False
        return True

    def _compute_rating_progress_id(self):
        configs = self.env['request.rating.progress.config'].search([])

        for rec in self:
            rating_progress_id = False
            actual_percent = rec.progress_percent
            for config in configs:
                if rec.check_progress_config(config, actual_percent):
                    rating_progress_id = config

            rec.rating_progress_id = rating_progress_id

    @api.depends('bas_from_date', 'deadline_date', 'wait_done_datetime', 'actual_completion_date')
    def _compute_progress_info(self):
        progress_config_model = self.env['request.rating.progress.config']
        for rec in self:
            actual_completion_date = rec.wait_done_datetime or rec.actual_completion_date
            if not rec.bas_from_date or not actual_completion_date:
                rec.actual_working_time = False
                continue

            actual_working_time = self.calculate_working_time(
                rec.bas_from_date, actual_completion_date, rec.calendar_id, rec.compute_time)
            progress_percent = (actual_working_time * 100 / rec.bas_limit_time) if rec.bas_limit_time else 0.0
            progress_config = progress_config_model.search([
                '&',
                ('from_percentage', '<', progress_percent),
                '|',
                ('to_percentage', '>=', progress_percent),
                ('to_percentage', '=', -1)
            ], limit=1)

            rec.actual_working_time = actual_working_time
            rec.progress_percent = progress_percent
            rec.rating_progress_id = progress_config

    def _compute_fe_rating_url(self):
        fe_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_url', '')
        fe_sub_url = self.env['ir.config_parameter'].sudo().get_param(
            'web.base.fe_rating_sub_url', 'request-rating-detail')
        for rec in self:
            rec_id = rec.id
            rec.fe_rating_url = f'{fe_url}/{fe_sub_url}/{rec_id}'

    def action_noti_to_rating_reviewer(self):
        for rec in self.filtered(lambda r: r.status == 'closed' and not r.parent_id and r.child_ids):
            self.env['bas.push.noti'].action_push_rating_mail_noti(action_type='request_rating_noti', res_id=rec.id)

    def check_user_have_rated(self, user_id):
        # check already exist rating of user
        return user_id in self.not_cancel_rating_ids.mapped('reviewer_id').ids

    def _create_rating_for_not_wfk_root_request(self):
        self.ensure_one()

        reviewee_id = self.user_id.id
        if not reviewee_id:
            return
        reviewer_ids = self.env['res.users']
        reviewer_ids |= self.create_uid
        if self.s_user_id.id:
            reviewer_ids |= self.s_user_id
        vals = []
        for reviewer_id in reviewer_ids:
            #check duplicate rating
            rating_domain = [
                ('rate_type', '=', 'personal'),
                ('reviewer_id', '=', reviewer_id.id),
                ('request_id', '=', self.id),
                ('state', '!=', 'cancel'),
            ]
            duplicates = self.env['request.rating'].search_count(rating_domain)
            if duplicates > 0:
                continue
            vals.append({
                'request_id': self.id,
                'original': 'not_wkf_root_request',
                'rate_type': 'personal',
                'reviewer_id': reviewer_id.id,
                'reviewee_id': reviewee_id,
            })
        if not vals:
            return
        res = self.env['request.rating'].create(vals)
        return res

    def _create_rating_for_sub_request(self):
        self.ensure_one()

        ratings = self.env['request.rating']

        for next_request in self.next_request_ids:
            if not next_request.user_id or not self.user_id.id:
                continue

            if self not in next_request.prev_request_ids:
                continue

            next_request = self._get_missing_intermediate_step(next_request) or next_request

            reviewer_id = next_request.user_id.id

            domain = [
                ('rate_type', '=', 'personal'),
                ('reviewer_id', '=', reviewer_id),
                ('request_id', '=', self.id),
                ('state', '!=', 'cancel'),
            ]
            duplicates = self.env['request.rating'].search(domain, count=True)
            if duplicates:
                continue

            vals = {
                'request_id': self.id,
                'original': 'sub_request',
                'rate_type': 'personal',
                'reviewer_id': reviewer_id,
                'reviewee_id': self.user_id.id,
            }
            rating = self.env['request.rating'].create(vals)
            ratings |= rating

        return ratings

    def _create_rating_for_root_request(self):
        """
        Create rating for root request
        @return:
        """
        # Not need to invite rating after root request closed
        pass

    def _create_rating_from_action_close(self):
        if self.status != 'closed':
            return False

        # case single root request or add request
        if (not self.parent_id and not self.child_ids) or (not self.wkf_request and not self.child_ids):
            return self._create_rating_for_not_wfk_root_request()

        # case subtask
        if (self.parent_id and not self.child_ids) and self.wkf_request:
            return self._create_rating_for_sub_request()

        if self.child_ids.ids and not self.parent_id.id:
            return self._create_rating_for_root_request()

        return False

    def _action_close(self, reason=None):
        res = super()._action_close(reason=reason)
        self._create_rating_from_action_close()
        # self.action_noti_to_rating_reviewer()
        return res

    def _create_rating_for_reassign_sub_request(self):
        self.ensure_one()

        # check is subtask
        if not ((self.parent_id and not self.child_ids) and not self._is_additional_request()):
            return False

        ratings = self.env['request.rating']

        reviewer_id = self.user_id.id
        for prev_request in self.prev_request_ids:
            if prev_request.check_user_have_rated(reviewer_id):
                continue

            if prev_request.status != 'closed':
                continue

            vals = {
                'request_id': prev_request.id,
                'original': 'sub_request',
                'rate_type': 'personal',
                'reviewer_id': reviewer_id,
                'reviewee_id': prev_request.user_id.id,
                'from_reassign': True,
            }
            rating = self.env['request.rating'].create(vals)
            ratings |= rating
        return ratings

    @api.model
    def _create_rating_from_action_reasign(self, request_ids):
        if isinstance(request_ids, int):
            request_ids = [request_ids]
        requests = self.env['request.request'].search([('id', 'in', request_ids)])

        for request in requests:
            ratings = request._create_rating_for_reassign_sub_request()
    
    def action_reasign(self, user_id, request_ids, comment, assign_department, *args, **kwargs):
        res = super().action_reasign(user_id, request_ids, comment, assign_department, *args, **kwargs)
        self._create_rating_from_action_reasign(request_ids)
        return res

    def re_calculate_done_rating(self):
        """
        function for #3744
        recalculate old data
        :return:
        """
        requests = self.search([])
        for request in requests:
            if request.rating_ids:
                request._compute_done_rating_user_ids()
            request._compute_is_single_root_request()
        return True

    def _get_missing_intermediate_step(self, next_request):
        self.ensure_one()
        requests = self.env['request.request']
        intermediates = requests.search([
            ('parent_id', '=', self.parent_id.id),
            ('id', '!=', self.id),
            ('id', '!=', next_request.id),
            ('create_date', '>', self.create_date),
            ('create_date', '<', next_request.create_date),
        ], order='create_date ASC')

        valid_step = None
        for step in intermediates:
            if not step.bypass_rejection and step.user_id:
                valid_step = step
                break
        return valid_step

