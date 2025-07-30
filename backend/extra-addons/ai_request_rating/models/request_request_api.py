from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError, UserError
from odoo import fields, models, api, _
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from odoo.tools.misc import get_lang

from dateutil.relativedelta import relativedelta
from datetime import datetime, timedelta, date


class RequestRequest(models.Model):
    _inherit = "request.request"

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'get_request_rating_info',
            'get_data_for_waiting_rate_list_api'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_request_rating_info': ['sz2_servicedesk_customize.res_permissions_request_rating'],
            'get_data_for_waiting_rate_list_api': ['sz2_servicedesk_customize.res_permissions_request_rating'],
        })
        return published_action_permissions

    @api.model
    def add_waiting_rating_domain(self, domain):
        have_rating_record_domain = [
            ('not_cancel_rating_reviewer_ids', 'ilike', '/{}/'.format(self.env.user.id)),
        ]

        # personal rating
        person_rating_domain = expression.AND([
            have_rating_record_domain,
            [('for_rating_user', '=', True)]
        ])

        # department rating
        # TODO: to confirm that both create_uid and s_user_id is same permission for rating a request
        #       if it's confirmed then we need use block (1) instead of (2)
        #
        # (1)
        # root_record_domain = expression.OR([
        #     [('create_uid', '=', self.env.user.id)],
        #     [('s_user_id', '=', self.env.user.id)],
        # ])

        # (2)
        root_record_domain = expression.OR([
            ['&',
             ('create_uid', '=', self.env.user.id),
             ('s_user_id', '=', False)],
            [('s_user_id', '=', self.env.user.id)],
            have_rating_record_domain
        ])

        root_record_domain = expression.AND([
            root_record_domain,
            # [('parent_id', '=', False), ('child_ids', '!=', False)]
            [('for_rating_department', '=', True)]
        ])

        waiting_rating_domain = expression.OR([
            person_rating_domain,
            root_record_domain
        ])

        required_domain = [
            ('status', '=', 'closed')
        ]

        domain = expression.AND([
            domain,
            waiting_rating_domain,
            required_domain
        ])

        return domain

    def get_waiting_rate_domain(self, filter_conditions=None):
        if filter_conditions is None:
            filter_conditions = {}
        # Check type params
        int_params = ['user_id', 'create_uid', 'category_id']
        str_params = ['type', 'default_impact', 'default_urgency', 'status', 'over_deadline', 'keyword', 'task_type']
        array_params = ['create_date', 'deadline_date', 'assign_department_ids']
        bool_params = ['rated']

        for a in int_params:
            if a in filter_conditions:
                if not isinstance(filter_conditions[a], int):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu int!") % (a))

        for b in str_params:
            if b in filter_conditions:
                if not isinstance(filter_conditions[b], str):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu str!") % (b))

        for c in array_params:
            if c in filter_conditions:
                if not isinstance(filter_conditions[c], list):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu Array!") % (c))

        for d in bool_params:
            if d in filter_conditions:
                if not isinstance(filter_conditions[d], bool):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu Boolean!")% (d))

        domain = []
        category_id = filter_conditions.get('category_id', False)
        if category_id and category_id != 0:
            domain.append(('category_id', '=', category_id))

        user_id = filter_conditions.get('user_id', False)
        if user_id and user_id != 0:
            domain.append(('user_id', '=', user_id))

        type = filter_conditions.get('type', False)
        if type:
            domain.append(('type', '=', type))

        over_deadline = filter_conditions.get('over_deadline', False)
        if over_deadline:
            now = fields.datetime.now()
            if over_deadline == 'all':
                pass
            elif over_deadline == '1':
                domain.append(('deadline_date', '<=', now))
            elif over_deadline == '0':
                domain.append(('deadline_date', '>', now))

        assign_department_ids = filter_conditions.get('assign_department_ids', False)
        if assign_department_ids:
            if len(assign_department_ids) >= 1:
                domain.extend([('assign_department', 'in', assign_department_ids)])

        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        create_date = filter_conditions.get('create_date', False)
        if create_date:
            if len(create_date) == 1:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                domain.extend([('create_date', '>=', from_date)])
            elif len(create_date) >= 2:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(create_date[1], '%Y-%m-%d') + relativedelta(days=1) - diff_tz
                domain.extend([('create_date', '>=', from_date), ('create_date', '<', to_date)])

        deadline_date = filter_conditions.get('deadline_date', False)
        if deadline_date:
            if len(deadline_date) == 1:
                from_date = datetime.strptime(deadline_date[0], '%Y-%m-%d') - diff_tz
                domain.extend([('deadline_date', '>=', from_date)])
            elif len(deadline_date) >= 2:
                from_date = datetime.strptime(deadline_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(deadline_date[1], '%Y-%m-%d') + relativedelta(days=1) - diff_tz
                domain.extend([('deadline_date', '>=', from_date), ('deadline_date', '<', to_date)])

        keyword = filter_conditions.get('keyword', False)
        if keyword and keyword.strip() != '':
            domain.extend(['|', ('name', 'ilike', keyword.strip()),
                           ('name_request', 'ilike', keyword.strip())])

        default_impact = filter_conditions.get('default_impact', False)
        if default_impact and default_impact.strip() != '':
            domain.append(('default_impact', '=', default_impact.strip()))

        default_urgency = filter_conditions.get('default_urgency', False)
        if default_urgency and default_urgency.strip() != '':
            domain.append(('default_urgency', '=', default_urgency.strip()))

        if 'rated' in filter_conditions.keys():
            rated = filter_conditions['rated']
            if rated:
                domain.append(('done_rating_user_ids', 'ilike', '/{}/'.format(self.env.user.id)))
            else:
                domain.append(('done_rating_user_ids', 'not ilike', '/{}/'.format(self.env.user.id)))

        # domain by task_type
        task_type = filter_conditions.get('task_type', False)
        if task_type:
            if task_type == 'created':
                task_type_domain = expression.OR(
                    [('create_uid', '=', self.env.user.id)],
                    [('s_user_id', '=', self.env.user.id)]
                )
            elif task_type == 'received':
                task_type_domain = [('user_id', '=', self.env.user.id)]
            domain = expression.AND([
                domain,
                task_type_domain
            ])

        # domain for create_uid or s_user_id
        create_uid = filter_conditions.get('create_uid', False)
        if create_uid:
            user_domain = expression.OR([
                [('create_uid', '=', create_uid)],
                [('s_user_id', '=', create_uid)],
            ])
            domain = expression.AND([
                domain,
                user_domain
            ])

        return domain

    def get_data_for_waiting_rate_list_api(
            self, filter_conditions=None, page=1, limit=20, sort="id desc", view_type='web'):
        """
        ex:
            filter_conditions: {
                "task_type": string #Tính chất, (Nhận việc, giao việc) ('received', 'created')
                "type": string #Loại công việc,
                "default_impact": string #Mức độ quan trọng,
                "default_urgency": string #Mức độ ưu tiên,
                "over_deadline": string #Tình trạng, (all, quá hạn, chưa đến hạn) ('all', '1', '0')
                "create_uid": int #Người giao (created_by_id or create_uid),
                "user_id": int #Người thực hiện,
                "create_date": [] array #Ngày tạo từ ngày đến ngày, ['2022-02-01', '2022-02-20']
                "deadline_date": [] array #deadline từ ngày đến ngày, ['2022-02-01', '2022-02-20']
                "keyword": string #name or name_request,
                "assign_department_ids": [] array (id phòng ban),
                'rated': boolean, true - đã đanh giá, false - đã đánh giá
            }
        """
        if filter_conditions is None:
            filter_conditions = {}
        domain = self.get_waiting_rate_domain(filter_conditions=filter_conditions)
        domain_unrated = []
        # domain = self.add_department_rule(domain)
        domain = self.add_waiting_rating_domain(domain)
        domain_unrated = self.add_waiting_rating_domain(domain_unrated)

        offset = limit * (page - 1)

        domain_unrated = expression.AND([
            domain_unrated,
            [('done_rating_user_ids', 'not ilike', '/{}/'.format(self.env.user.id))]
        ])

        unrated_rec_count = self.search(domain_unrated, count=True)

        query = self.env['request.request']._where_calc(domain)
        tables, where_clause, where_params = query.get_sql()

        # Verify order statements - Prevent SQL injection on `sort` parameter
        # These fields name in `sort` will be verified by system to make sure it do not contain any malicious sql
        order_elements = self._generate_order_by_inner(self._table, sort, query)
        qualified_order_statement = ', '.join(order_elements)

        query = f'''
                        SELECT rr.id, ipr.id
                        FROM request_request rr
                        LEFT JOIN information_pin_record ipr
                        ON rr.id = ipr.pin_record_id  AND ipr.user_id = %s AND ipr.res_model = 'request.request'
                        WHERE {where_clause.replace('request_request', 'rr')}
                        ORDER BY ipr.id, {qualified_order_statement.replace('request_request', 'rr')}
                        LIMIT %s
                        OFFSET %s
                '''

        params = [self.env.uid] + where_params + [limit, offset]
        self._cr.execute(query, params)
        result_ids = self._cr.fetchall()

        results = []
        for row in result_ids:
            request = self.browse(row[0])
            results.append(request.get_waiting_rating_request_list()[0])

        self.env.cr.execute(
            f'''
                                SELECT COUNT(DISTINCT id)
                                FROM request_request
                                WHERE {where_clause}
                                ''',
            where_params
        )
        result_total = self.env.cr.fetchall()
        rec_all_count = result_total[0][0]

        return {
            # 'fields': self.get_list_view_elements(view_type),
            'data': results,
            'total_record': rec_all_count,
            'total_record_unrated': unrated_rec_count
        }

    def get_rating_buttons(self):
        self.ensure_one()

        department_reviews = {
            'name': 'Đánh giá phòng ban',
            'key': 'department_reviews',
        }

        button_config = self.env['access.info.screen.state.button'].search(
            [('button_id.key', '=', 'department_reviews')], limit=1)
        if button_config:
            department_reviews.update({
                'sequence': button_config.sequence,
                'light_mode': {
                    'label_color': button_config.label_color,
                    'bg_color': button_config.bg_color,
                    'border_color': button_config.border_color
                },
                'dark_mode': {
                    'label_color_dark_mode': button_config.label_color_dark_mode,
                    'bg_color_dark_mode': button_config.bg_color_dark_mode,
                    'border_color_dark_mode': button_config.border_color_dark_mode
                }
            })

        personal_reviews = {
            'name': 'Đánh giá cá nhân',
            'key': 'personal_reviews',
        }

        button_config = self.env['access.info.screen.state.button'].search(
            [('button_id.key', '=', 'personal_reviews')], limit=1)
        if button_config:
            personal_reviews.update({
                'sequence': button_config.sequence,
                'light_mode': {
                    'label_color': button_config.label_color,
                    'bg_color': button_config.bg_color,
                    'border_color': button_config.border_color
                },
                'dark_mode': {
                    'label_color_dark_mode': button_config.label_color_dark_mode,
                    'bg_color_dark_mode': button_config.bg_color_dark_mode,
                    'border_color_dark_mode': button_config.border_color_dark_mode
                }
            })
        buttons = []

        # if (not self.child_ids and not self.parent_id) or (not self.child_ids and self.parent_id):
        if self.for_rating_user:
            if not self.done_rating_ids.filtered(lambda r: r.reviewer_id == self.env.user):
                buttons.append(personal_reviews)
        elif self.for_rating_department:
            allow_department_ids = \
                [department['id'] for department in self._get_departments_for_rating() if department['active']]
            if allow_department_ids:
                buttons.append(department_reviews)

        return buttons

    def get_waiting_rating_request_list(self):
        self = self.with_context(lang='vi_VN')
        lang = get_lang(self.env)

        res = []
        for rec in self:
            deadline_date = lang.get_format_datetime_for_api(
                rec.deadline_date, type='datetime_format') if rec.deadline_date else ''
            actual_completion_date = lang.get_format_datetime_for_api(
                rec.actual_completion_date, type='datetime_format') if rec.actual_completion_date else ''

            type_dict = dict(self._fields['type']._description_selection(self.env))

            request_type = {
                'name': type_dict.get(rec.type, ''),
                'code': rec.type,
            }

            default_impact_label_dict = dict(self._fields['default_impact']._description_selection(self.env))
            default_impact_label = default_impact_label_dict.get(rec.default_impact, '') or ''
            default_impact = {
                'code': rec.default_impact,
                'name': default_impact_label,
            }

            default_urgency_label_dict = dict(self._fields['default_urgency']._description_selection(self.env))
            default_urgency_label = default_urgency_label_dict.get(rec.default_urgency, False) or ''
            default_urgency = {
                'code': rec.default_urgency,
                'name': default_urgency_label,
            }

            over_due = False
            if rec.deadline_date:
                actual_completion_date_obj = rec.actual_completion_date or datetime.now()
                if actual_completion_date_obj > rec.deadline_date:
                    over_due = True

            is_priority = False
            search_pin_request = self.env['information.pin.record'].search(
                [('pin_record_id', '=', rec.id), ('user_id', '=', self.env.uid), ('res_model', '=', 'request.request')],
                limit=1)
            if search_pin_request:
                is_priority = True

            rec_item = {
                "id": rec.id,
                'type': request_type,
                "name": rec.name,
                "name_request": rec.name_request or '',
                'assign_department': {
                    'id': rec.assign_department.id or 0,
                    'name': rec.assign_department.name or '',
                },
                'deadline_date': deadline_date,
                'actual_completion_date': actual_completion_date,
                'over_due': over_due,
                'is_priority': is_priority,
                "user_id": {
                    "id": rec.user_id.id or 0,
                    "name": rec.user_id.name or '',
                    "status": rec.get_user_id_status(),
                    'avatar': rec.user_id.get_avatar_url(),
                    'position': rec.get_user_id_position(),
                    'login': rec.user_id.login,
                },
                'default_impact': default_impact,
                'default_urgency': default_urgency,
                'state': rec.get_style_by_status(),
            }

            rec_item['buttons'] = rec.get_rating_buttons()

            res.append(rec_item)
        return res

    def get_department_rating_key(self, department):
        self.ensure_one()

        if not self.is_single_root_request and not (self.parent_id and not self.child_ids):
            key = department.id
            department_info = {
                'id': department.id,
                'name': department.name,
            }
            return key, department_info

        key = 0
        department_info = {
            'id': 0,
            'name': 'Trung Bình',
        }
        return key, department_info

    def get_request_done_rating_ids(self, limit=10, offset=0, sort=False):
        # personal rating
        if self.is_single_root_request or (not self.child_ids and self.parent_id):

            domain = [('request_id', '=', self.id), ('state', '=', 'done')]
            done_rating_count = self.env['request.rating'].search(domain, count=True)
            done_rating_ids = self.env['request.rating'].search(domain, limit=limit, offset=offset, order=sort)

            return done_rating_count, done_rating_ids

        # department rating
        departments_for_rating = self._get_departments_for_rating()
        department_ids = [department['id'] for department in departments_for_rating]
        department_domain = [('id', 'in', department_ids)]
        filter_department_ids = self.env['hr.department'].search(
            department_domain, limit=limit, offset=offset, order=sort)

        request_domain = [
            ('request_id', '=', self.id),
            ('state', '=', 'done'),
            ('reviewee_department_id', 'in', filter_department_ids.ids)
        ]
        done_rating_ids = self.env['request.rating'].search(request_domain, limit=limit, offset=offset, order=sort)

        read_group_request_domain = [
            ('request_id', '=', self.id),
            ('state', '=', 'done')
        ]
        done_rating_read_group = self.env['request.rating'].read_group(
            read_group_request_domain, groupby=['reviewee_department_id'], fields=['reviewee_department_id'])
        
        done_rating_count = len(done_rating_read_group)

        return done_rating_count, done_rating_ids

    def get_request_rating_info(self, limit=10, offset=0, sort=False):
        self.ensure_one()
        res = {}

        lang = get_lang(self.env)
        done_rating_count, done_rating_ids = self.get_request_done_rating_ids(limit=limit, offset=offset, sort=sort)

        for rating in done_rating_ids.sorted(key=lambda x: x.rating_datetime, reverse=True):
            reviewee_department = rating.reviewee_department_id

            department_key, department_info = self.get_department_rating_key(reviewee_department)

            if not res.get(department_key, False):
                res[department_key] = {
                    'department_info': department_info,
                    'rates': []
                }

            res[department_key]['rates'].append({
                'id': rating.id,
                'rating_datetime': lang.get_format_datetime_for_api(rating.rating_datetime, type='datetime_format'),
                'reviewer': {
                    'id': rating.reviewer_id.id,
                    'name': rating.reviewer_id.name,
                    'avatar': rating.reviewer_id.get_avatar_url(),
                    'login': rating.reviewer_id.login,
                },
                'rating_progress_score': rating.rating_progress_id.scores,
                'rating_attitude_score': rating.rating_attitude_id.scores,
                'rating_quality_score': rating.rating_quality_id.scores,
                'rating_attitude_comment': rating.rating_attitude_comment,
                'rating_quality_comment': rating.rating_quality_comment,
            })
        rating_type = 0
        for department_id in res.keys():
            rating_type = department_id
            rates = res[department_id]['rates']

            rating_progress_score_list = [rating['rating_progress_score'] for rating in rates]
            avg_rating_progress_score = rating_progress_score_list and sum(rating_progress_score_list) /\
                                        len(rating_progress_score_list) or 0
            avg_rating_progress_score = round(avg_rating_progress_score, 1)
            res[department_id]['avg_rating_progress_score'] = avg_rating_progress_score

            rating_attitude_score_list = [rating['rating_attitude_score'] for rating in rates]
            avg_rating_attitude_score = rating_attitude_score_list and sum(rating_attitude_score_list) /\
                                        len(rating_attitude_score_list) or 0
            avg_rating_attitude_score = round(avg_rating_attitude_score, 1)
            res[department_id]['avg_rating_attitude_score'] = avg_rating_attitude_score

            rating_quality_score_list = [rating['rating_quality_score'] for rating in rates]
            avg_rating_quality_score = rating_quality_score_list and sum(rating_quality_score_list) /\
                                       len(rating_quality_score_list) or 0
            avg_rating_quality_score = round(avg_rating_quality_score, 1)
            res[department_id]['avg_rating_quality_score'] = avg_rating_quality_score

        department_list = list(res.values())
        # To Do: In the case where it is necessary to distinguish the evaluation type when there is no evaluation data,
        # the logic needs to be modified. (similar to adding the rating button)
        return {
            'rating_groups': department_list,
            'total_record': done_rating_count,
            'rating_type': rating_type #for mobile gen tab review: 0-Persional, !=0 - Department
        }
