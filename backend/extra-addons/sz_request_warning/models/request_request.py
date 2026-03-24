import datetime

from odoo import fields, models, _
import logging

_logger = logging.getLogger(__name__ + ' [REQUEST WARNING]')


class RequestRequest(models.Model):
    _inherit = "request.request"

    # warning_before_deadline_job_id = fields.Many2one(
    #     comodel_name='queue.job',
    #     string=_('Job for Warning Before Deadline'),
    #     readonly=1
    # )
    # warning_over_deadline_job_id = fields.Many2one(
    #     comodel_name='queue.job',
    #     string=_('Job for Warning Over Deadline'),
    #     readonly=1
    # )
    warning_before_deadline_job_id = fields.Integer(
        string=_('Job for Warning Before Deadline'),
        readonly=1
    )
    warning_over_deadline_job_id = fields.Integer(
        string=_('Job for Warning Over Deadline'),
        readonly=1
    )

    def get_warning_before_deadline_job(self):
        return self.env['queue.job'].search([('id', '=', self.warning_before_deadline_job_id)])

    def get_warning_over_deadline_job(self):
        return self.env['queue.job'].search([('id', '=', self.warning_over_deadline_job_id)])

    #   Kich hoat HS/GV/DVHT
    def active_request(self):
        """

        @return:
        """
        res = super().active_request()
        self._create_warning_deadline_jobs()
        return res

    #   API tu choi xac nhan hoan thanh
    def action_refuse_done(self, comment):
        """

        @param comment:
        @return:
        """
        res = super().action_refuse_done(comment)
        self._create_warning_deadline_jobs()
        return res

    #   API phan cong lai
    def action_reassign(self, user_id, request_ids, comment, assign_department, *args, **kwargs):
        """

        @param user_id:
        @param request_ids:
        @param comment:
        @param assign_department:
        @param args:
        @param kwargs:
        @return:
        """
        res = super().action_reassign(
            user_id=user_id,
            request_ids=request_ids,
            comment=comment,
            assign_department=assign_department,
            *args, **kwargs
        )
        if isinstance(request_ids, int):
            request_ids = [request_ids]
        requests = self.search([('id', 'in', request_ids)])
        requests._create_warning_deadline_jobs_by_batch()
        return res

    def _adjust_warning_jobs(self):
        """
        Adjust request's warning job after change deadline
        @return:
        """
        self.ensure_one()
        warning_before_deadline_job = self.get_warning_before_deadline_job()
        warning_over_deadline_job = self.get_warning_over_deadline_job()
        if warning_before_deadline_job and warning_before_deadline_job.state not in ['done', 'failed', 'cancelled']:
            warning_before_deadline_job.button_done()
            warning_before_deadline_job.message_post(
                body=f'Cancelled by {self.env.user.name} since deadline is changed', message_type='comment')
        if warning_over_deadline_job and warning_over_deadline_job.state not in ['done', 'failed', 'cancelled']:
            warning_over_deadline_job.button_done()
            warning_over_deadline_job.message_post(
                body=f'Cancelled by {self.env.user.name} since deadline is changed', message_type='comment')
        self._create_warning_deadline_jobs()

    def _create_warning_deadline_jobs_by_batch(self):
        """

        @return:
        """
        for r in self:
            r._create_warning_deadline_jobs()

    def _create_warning_deadline_jobs(self):
        """

        @return:
        """
        if self.env.context.get('preview_request_steps'):
            # Do not create warning jobs when preview request workflow
            return False
        self.ensure_one()
        if self.child_ids.ids:
            # Do not create warning job for virtual request (that have child)
            return False

        request_sla = self.bas_limit_time
        if not request_sla:
            return False
        config = self.env['request.config.warning'].search([
            ('sla_from', '<=', request_sla)
        ], order='sla_from desc', limit=1)
        _logger.info(f'Get request warning config with ID: {config.id}')

        calendar_obj = self.calendar_id or self.env.user.company_id.resource_calendar_id
        tz_offset_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()

        now = datetime.datetime.now()
        if config.warning_before_deadline != 0 and \
                self.get_warning_before_deadline_job().state not in ('pending',
                                                                     'enqueued') and self.deadline_date > now:
            
            # FIX: Đối với warning time ngắn (< 1 ngày), dùng timedelta đơn giản
            # Vì compute_working_day() tính theo working hours sẽ lùi về ngày làm việc trước đó
            if config.warning_before_deadline < 1440:  # < 1 ngày (1440 phút)
                warning_time_before_deadline = self.deadline_date - datetime.timedelta(
                    minutes=config.warning_before_deadline
                )
            else:
                # Đối với warning time dài (>= 1 ngày), vẫn dùng compute_working_day
                warning_time_before_deadline = calendar_obj.compute_working_day(
                    self.deadline_date, config.warning_before_deadline * -1,
                    compute_time=self.compute_time or 'calendar',
                    tz_offset_hours=tz_offset_hour
                )

            # Fix: Nếu warning time đã qua (do tính theo working hours với deadline gần),
            # đặt ETA = bây giờ + 1 phút để job chạy ngay
            if warning_time_before_deadline <= now:
                warning_time_before_deadline = now + datetime.timedelta(minutes=1)

            wbd_job = self.with_delay(
                eta=warning_time_before_deadline,
                description=f'Warning before deadline job for {self.name}'
            ).action_warning_before_deadline()
            wbd_job_obj = self.env['queue.job'].search([('uuid', '=', wbd_job.uuid)], limit=1)
            self.write({
                'warning_before_deadline_job_id': wbd_job_obj.id
            })

        if self.get_warning_over_deadline_job().state not in ('pending', 'enqueued'):
            # FIX: Tương tự before deadline, dùng timedelta cho warning ngắn
            if config.warning_over_deadline < 1440:  # < 1 ngày
                warning_time_over_deadline = self.deadline_date + datetime.timedelta(
                    minutes=config.warning_over_deadline
                )
            else:
                # Đối với warning dài, vẫn dùng compute_working_day
                warning_time_over_deadline = calendar_obj.compute_working_day(
                    self.deadline_date, config.warning_over_deadline,
                    compute_time=self.compute_time or 'calendar',
                    tz_offset_hours=tz_offset_hour
                )

            wod_job = self.with_delay(
                eta=warning_time_over_deadline,
                description=f'Warning over deadline job for {self.name}'
            ).action_warning_over_deadline()
            wod_job_obj = self.env['queue.job'].search([('uuid', '=', wod_job.uuid)], limit=1)

            self.write({
                'warning_over_deadline_job_id': wod_job_obj.id
            })

        return True

    def action_warning_before_deadline(self):
        """

        @return:
        """
        self.ensure_one()
        if self.status in ('doing', 'started', 'refuse_done'):
            self.env['bas.push.noti'].action_push_noti_queue('warning_request_before_deadline', self.id)
        else:
            _logger.info('Request already processed, It\'s not need to warning!')

    def action_warning_over_deadline(self):
        """

        @return:
        """
        self.ensure_one()
        if self.status in ('doing', 'started', 'refuse_done'):
            self.env['bas.push.noti'].action_push_noti_queue('warning_request_over_deadline', self.id)
        else:
            _logger.info('Request already processed, It\'s not need to warning!')
