from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError, UserError
from odoo import fields, models, api, _
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT

from datetime import datetime, timedelta, date


class RequestRating(models.Model):
    _name = "request.rating"
    _description = 'Request Rating'
    _order = 'create_date desc'

    name = fields.Char(default='/', readonly=True)
    request_id = fields.Many2one('request.request', domain=[('status', '=', 'closed')], required=True)
    request_type = fields.Selection(related='request_id.type')
    from_reassign = fields.Boolean(default=False)
    original = fields.Selection([
        ('wkf_root_request', 'Wkf root request'),
        ('not_wkf_root_request', 'Not Wkf root request'),
        ('sub_request', 'Sub request'),
        ('invitation', 'Invitation')
    ], required=True)
    rate_type = fields.Selection([('personal', 'Personal'), ('department', 'Department')], required=True,
                                 default='personal')
    inviter_id = fields.Many2one('res.users')
    reviewer_id = fields.Many2one('res.users', required=True)
    reviewee_id = fields.Many2one('res.users')
    reviewee_department_id = fields.Many2one('hr.department')
    rating_datetime = fields.Datetime(readonly=True)

    rating_progress_id = fields.Many2one("request.rating.progress.config",
                                         compute='_compute_rating_progress_info', store=True)
    progress_percent = fields.Float(compute='_compute_rating_progress_info', store=True)
    rating_attitude_id = fields.Many2one("request.rating.attitude.option")
    rating_attitude_comment = fields.Char()

    rating_quality_id = fields.Many2one("request.rating.quality.option")
    rating_quality_comment = fields.Char()

    state = fields.Selection([('draft', 'Draft'), ('cancel', 'Cancel'), ('done', 'Done')], required=True,
                             default='draft')
    fe_url = fields.Char(compute='_compute_fe_url', type='char')

    def _compute_progress_percent(self):
        for rec in self:
            if rec.rate_type == 'personal':
                rec.progress_percent = rec.request_id.progress_percent
                continue

            root_request_department_progress_percent_dict = \
                rec.request_id.get_root_request_department_progress_percent()

            rec.progress_percent = root_request_department_progress_percent_dict.get(
                rec.reviewee_department_id.org_level_4.id, {}).get('avg_percent', 0)

    @api.depends('request_id', 'request_id.rating_progress_id', 'request_id.progress_percent')
    def _compute_rating_progress_info(self):
        for rec in self:
            rec.rating_progress_id = rec.request_id.rating_progress_id
            rec.progress_percent = rec.request_id.progress_percent

    def _compute_fe_url(self):
        fe_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_url', '')
        fe_sub_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_rating_sub_url', 'request-rating-detail')
        for rec in self:
            rec_id = rec.request_id.id
            rec.fe_url = f'{fe_url}/{fe_sub_url}/{rec_id}'

    def action_noti_to_reviewer(self):
        for rec in self:
            self.env['bas.push.noti'].action_push_rating_mail_noti(
                'rating_noti', rec.id, noti_res_id=rec.request_id.id, noti_model='request.request')

    def action_cancel(self):
        domain = [('state', '!=', 'draft'), ('id', 'in', self.ids)]
        wrong_ratings = self.search(domain, count=True)

        if wrong_ratings:
            raise ValidationError('Bạn chỉ có thể hủy yêu cầu đánh giá dự thảo!')

        self.write({
            'state': 'cancel'
        })

    @api.model
    def create(self, vals):
        context = self._context
        vals['name'] = self.env['ir.sequence'].sudo().next_by_code('request.rating.code')
        res = super().create(vals)
        if not context.get('invitation', False):
            self.env['bas.push.noti'].action_push_noti('request_rating', res.id)  # push noti/email to reviewer
        else:
            self.env['bas.push.noti'].action_push_noti('invitation_rating', res.id)
        return res

    @api.constrains('rate_type', 'reviewee_id', 'reviewee_department_id')
    def check_rate_type_another_info(self):
        for r in self:
            if r.rate_type == 'personal' and not r.reviewee_id:
                raise ValidationError('Bạn không thể tạo lời mời đánh giá cá nhân không có người được đánh giá!')
            if r.rate_type == 'department' and r.original != 'invitation' and not r.reviewee_department_id:
                raise ValidationError('Bạn không thể tạo lời mời đánh giá phòng ban không có phòng ban được đánh giá!')

    @api.constrains('request_id')
    def check_closed_request_id(self):
        for r in self:
            if r.request_id.status != 'closed':
                raise ValidationError('Bạn không thể tạo lời mời đánh giá cho hồ sơ/công việc chưa hoàn thành!')

    @api.constrains('reviewee_department_id')
    def check_reviewee_department_id(self):
        domain = [
            ('reviewee_department_id.org_level', '>', 4),
            ('id', 'in', self.ids)
        ]
        wrong_department_ratings = self.search(domain, count=True)

        if wrong_department_ratings:
            raise ValidationError('Bạn không thể tạo lời mời đánh giá cho phòng bàn có org level lớn hơn 4!')

    @api.constrains('rate_type', 'reviewer_id', 'request_id', 'state', 'reviewee_department_id')
    def check_duplicate(self):
        for r in self:
            if r.rate_type == 'personal':
                domain = [
                    ('rate_type', '=', r.rate_type),
                    ('reviewer_id', '=', r.reviewer_id.id),
                    ('request_id', '=', r.request_id.id),
                    ('state', '!=', 'cancel'),
                    ('id', '!=', r.id)
                ]
                duplicates = self.search(domain, count=True)
                if duplicates:
                    raise ValidationError(
                        'Bạn không thể tạo lời mời đánh giá 2 lần cho một người dùng trên 1 hồ sơ/DV!')
                continue

            domain = [
                ('rate_type', '=', r.rate_type),
                ('reviewer_id', '=', r.reviewer_id.id),
                ('request_id', '=', r.request_id.id),
                ('reviewee_department_id', '=', r.reviewee_department_id.id),
                ('state', '!=', 'cancel'),
                ('id', '!=', r.id)
            ]
            duplicates = self.search(domain, count=True)

            if duplicates:
                raise ValidationError(
                    'Bạn không thể tạo lời mời đánh giá 2 lần cho một người dùng, phòng ban trên 1 hồ sơ/DV!')

    @api.constrains('original', 'request_id')
    def check_invitation_permission(self):
        for r in self.filtered(lambda r: r.original == 'invitation'):
            allowed_uid = [r.request_id.root_request_id.create_uid.id]
            if r.request_id.root_request_id.s_user_id:
                allowed_uid.append(r.request_id.root_request_id.s_user_id.id)
            if self.env.user.id not in allowed_uid:
                raise ValidationError('Bạn không có quyền tạo lời mời đánh giá cho công việc: {}!'.format(r.name or ''))
