from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError, UserError, AccessError
from odoo import fields, models, api, _
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from odoo.tools.mail import is_html_empty

from datetime import datetime, timedelta, date
import calendar
from collections import OrderedDict
from odoo.tools.misc import get_lang


class RequestRequest(models.Model):
    _inherit = "request.request"

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'action_open_department_rating',
            'action_create_department_rating',
            'action_open_personal_rating',
            'action_update_personal_rating',
            'open_rating_invitation',
            'create_rating_invitation',
        ])
        return published_model_action

    # DEPARTMENT RATING OPEN
    def get_invitation_department_rating(self):
        self.ensure_one()
        rating_domain = [
            ('request_id', '=', self.id),
            ('reviewer_id', '=', self.env.user.id),
            ('state', '=', 'draft'),
            ('original', '=', 'invitation'),
            ('rate_type', '=', 'department'),
        ]
        rating = self.env['request.rating'].search(rating_domain, limit=1)
        return rating

    def _check_open_department_rating_permission(self):
        self.ensure_one()

        if self.status != 'closed':
            raise ValidationError('Hồ sơ/công việc chưa hoàn thành !')

        create_uid = [self.create_uid.id]
        if self.s_user_id:
            create_uid.append(self.s_user_id.id)
        if self.env.user.id in create_uid:
            return

        rating = self.get_invitation_department_rating()
        if rating:
            return rating
        return

    def _get_departments_for_rating(self):
        self.ensure_one()

        sub_request = self.search([
            ('root_request_id', '=', self.id),
            ('is_leaf', '=', True),
            ('status', '=', 'closed')
        ]).filtered(lambda r: not r._is_additional_request())

        root_request_department_progress_percent = self.get_root_request_department_progress_percent()
        departments = sub_request.mapped('assign_department').mapped('org_level_4')

        ratings = self.done_rating_ids.filtered(lambda r: r.reviewer_id==self.env.user)
        rated_departments = ratings.mapped('reviewee_department_id')

        not_yet_rate_departments = departments.filtered(lambda r: r not in rated_departments)

        configs = self.env['request.rating.progress.config'].search([])

        res = []
        for department in departments:
            percent = root_request_department_progress_percent.get(department.id, {}).get('avg_percent', 0)

            rating_progress_id = False
            for config in configs:
                if self.check_progress_config(config, percent):
                    rating_progress_id = config

            active = department in not_yet_rate_departments
            res.append({
                'id': department.id,
                'name': department.name,
                'code': department.code,
                'percent': percent,
                'active': active,
                'rating_progress': {
                    'id': rating_progress_id and rating_progress_id.id or 0,
                    'name': rating_progress_id and rating_progress_id.name or '',
                    'code': rating_progress_id and rating_progress_id.code or '',
                },
            })
        return res

    # for open department rating api
    def action_open_department_rating(self):
        self.ensure_one()
        already_exist_rating = self._check_open_department_rating_permission()

        rating_attitude_ids = self.env['request.rating.attitude.option'].get_rating_attitude_ids()
        rating_quality_ids = self.env['request.rating.quality.option'].get_rating_quality_ids()

        data = {
            'departments': self._get_departments_for_rating(),
            'rating_attitude': rating_attitude_ids,
            'rating_quality': rating_quality_ids,
        }
        res = {
            'DATA': data,
            'VIEWS': self.get_rating_view()
        }
        return res

    # for create department rating api
    def action_create_department_rating(self, department_id, rating_attitude_id, rating_attitude_comment,
                                        rating_quality_id, rating_quality_comment):
        self.ensure_one()
        already_exist_rating = self._check_open_department_rating_permission()

        if not department_id:
            raise ValidationError('Bạn chưa nhập phòng ban !')

        allow_department_ids = \
            [department['id'] for department in self._get_departments_for_rating() if department['active']]
        if department_id not in allow_department_ids:
            raise ValidationError('Phòng ban đã đánh giá hoặc không nằm trong danh sách chờ đánh giá!')

        if not rating_attitude_id:
            raise ValidationError('Bạn chưa đánh giá thái độ !')

        if not rating_quality_id and self.type != 'cms':
            raise ValidationError('Bạn chưa đánh giá chất lượng !')

        vals = {
            'reviewee_department_id': department_id,
            'rating_datetime': datetime.now(),
            'state': 'done',
            'rating_attitude_id': rating_attitude_id,
            'rating_attitude_comment': rating_attitude_comment,
            'rating_quality_id': rating_quality_id,
            'rating_quality_comment': rating_quality_comment
        }

        if not already_exist_rating:
            vals.update({
                'request_id': self.id,
                'reviewer_id': self.env.user.id,
                'original': 'wkf_root_request',
                'rate_type': 'department',
            })
            rate = self.env['request.rating'].create(vals)
            return rate.id

        already_exist_rating.write(vals)
        return already_exist_rating.id

    # OPEN PERSONAL RATING
    def get_invitation_personal_rating(self):
        self.ensure_one()
        rating_domain = [
            ('request_id', '=', self.id),
            ('reviewer_id', '=', self.env.user.id),
            ('state', '=', 'draft'),
            ('rate_type', '=', 'personal'),
        ]
        rating = self.env['request.rating'].search(rating_domain, limit=1)
        return rating

    def _check_open_personal_rating_permission(self):
        rating = self.get_invitation_personal_rating()
        if rating:
            return rating

        raise AccessError(
            'Bạn không có quyền đánh giá Hồ sơ / Công việc này hoặc Hồ sơ / Công việc này đã được đánh giá!')

    # for open personal rating api
    def action_open_personal_rating(self):
        self.ensure_one()
        rating = self._check_open_personal_rating_permission()

        rating_attitude_ids = self.env['request.rating.attitude.option'].get_rating_attitude_ids()
        rating_quality_ids = self.env['request.rating.quality.option'].get_rating_quality_ids()

        data = {
            'reviewee': {
                'id': rating.reviewee_id.id,
                'name': rating.reviewee_id.name,
                'user_department': {
                    'id': rating.reviewee_id.current_department_id.id,
                    'name': rating.reviewee_id.current_department_id.name
                },
                'avatar': rating.reviewee_id.get_avatar_url(),
                'login': rating.reviewee_id.login,
            },
            'rating_progress': {
                'id': self.rating_progress_id.id,
                'name': self.rating_progress_id.name,
                'code': self.rating_progress_id.code,
                'percent': rating.progress_percent,
            },
            'rating_attitude': rating_attitude_ids,
            'rating_quality': rating_quality_ids,
        }

        res = {
            'DATA': data,
            'VIEWS': self.get_rating_view()
        }
        return res

    # for update personal rating
    def action_update_personal_rating(self, rating_attitude_id, rating_attitude_comment,
                                      rating_quality_id, rating_quality_comment):
        self.ensure_one()
        rating = self._check_open_personal_rating_permission()

        if not rating_attitude_id:
            raise ValidationError('Bạn chưa đánh giá thái độ !')

        if not rating_quality_id and self.type != 'cms':
            raise ValidationError('Bạn chưa đánh giá chất lượng !')

        vals = {
            'rating_datetime': datetime.now(),
            'rating_attitude_id': rating_attitude_id,
            'rating_attitude_comment': rating_attitude_comment,
            'rating_quality_id': rating_quality_id,
            'rating_quality_comment': rating_quality_comment,
            'state': 'done',
        }

        rating.write(vals)
        self.env['bas.push.noti'].action_push_noti('rated', rating.id)
        return True

    def get_rating_view(self):
        self.ensure_one()

        res = {
            'fields': [
                {
                    "name": "Đánh giá chất lượng",
                    "key": "quality_block",
                    "readonly": False,
                    "invisible": self.type == 'cms'
                }
            ],
            'buttons': []
        }
        return res
    
    # CREATE INVITATION
    def _check_create_invitation_permission(self):
        self.ensure_one()

        create_uid = [self.create_uid.id]
        if self.s_user_id:
            create_uid.append(self.s_user_id.id)

        if self.env.user.id not in create_uid:
            raise ValidationError('Bạn không có quyền mời đánh giá công việc: {}!'.format(self.name or ''))

        if self.status != 'closed':
            raise ValidationError('Bạn không thể mời đánh giá công việc {} chưa hoàn thành!'.format(self.name or ''))

    # open popup
    def get_rating_invitation_user_domain(self, keyword=False):
        create_uid = self.create_uid
        exclude_user_ids = [create_uid.id]
        if self.s_user_id:
            exclude_user_ids.append(self.s_user_id.id)
        if self.user_id:
            exclude_user_ids.append(self.user_id.id)

        user_domain = [('id', 'not in', exclude_user_ids)]
        if keyword:
            keyword_domain = [
                '|',
                ('name', 'ilike', keyword),
                ('email', 'ilike', keyword),
            ]
            user_domain = expression.AND([user_domain, keyword_domain])
        return user_domain

    def get_rating_invitation_users(self, keyword=False, limit=15, page=1, sort=False):
        self.ensure_one()

        user_domain = self.get_rating_invitation_user_domain(keyword=keyword)

        offset = limit * (page - 1)
        total_records = self.env['res.users'].search(user_domain, count=True)
        users = self.env['res.users'].search(user_domain, limit=limit, offset=offset, order=sort)
        rated_user_ids = self.done_rating_ids.mapped('reviewer_id')
        rating_user_ids = self.draft_rating_ids.mapped('reviewer_id')

        de_active_users = rated_user_ids
        de_active_users |= rating_user_ids

        invite_users = []
        for user in users:
            invite_users.append({
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'position': self.get_user_position(user, user.current_department_id),
                'user_department': {
                    'id': user.current_department_id.id or 0,
                    'name': user.current_department_id.name or ''
                },
                'avatar': user.get_avatar_url(),
                'active': user not in de_active_users,
                'login': user.login,
            })
        return invite_users, total_records

    def get_user_position(self, user, department_id):
        position_data = {
            'id': user.employee_id.job_id.id or 0,
            'name': user.employee_id.job_id.name or '',
            'code': user.employee_id.job_id.code or '',
        }
        if department_id:
            current_position = user.employee_id.employee_position_ids.filtered(
            lambda p: p.department_id.id == department_id.id)
            if current_position and current_position[0].job_id:
                position_data['id'] = current_position[0].job_id.id
                position_data['name'] = current_position[0].job_id.name
                position_data['code'] = current_position[0].job_id.code
        return position_data


    def open_rating_invitation(self, keyword=False, limit=15, page=1, sort=False):
        self.ensure_one()
        self._check_create_invitation_permission()
        invite_users, total_records = self.get_rating_invitation_users(keyword, limit=limit, page=page, sort=sort)

        res = {
            'total_records': total_records,
            'users': invite_users
        }
        return res

    def check_rating_invitation_reviewer_ids(self, reviewer_ids):
        user_domain = self.get_rating_invitation_user_domain()

        user_domain = expression.AND([
            user_domain,
            [('id', 'in', reviewer_ids)]
        ])

        user_count = self.env['res.users'].search(user_domain, count=True)

        if user_count < len(reviewer_ids):
            raise ValidationError('Người được mời đánh giá không đúng !')

    # action create invitation
    def create_rating_invitation(self, reviewer_ids):
        self.ensure_one()
        self._check_create_invitation_permission()

        self.check_rating_invitation_reviewer_ids(reviewer_ids)

        if not self.parent_id and self.child_ids:
            rate_type = 'department'
        else:
            rate_type = 'personal'

        ratings = self.env['request.rating']
        for reviewer_id in reviewer_ids:
            vals = {
                'inviter_id': self.env.user.id,
                'request_id': self.id,
                'reviewer_id': reviewer_id,
                'rate_type': rate_type,
                'original': 'invitation',
            }

            if rate_type == 'personal':
                vals['reviewee_id'] = self.user_id.id

            rating = self.env['request.rating'].with_context(invitation=True).create(vals)
            ratings |= rating

        return {
            'message': 'Mời đánh giá thành công', 
            'rating_ids': ratings.ids
        }
