from odoo import models, fields, api
from odoo.osv import expression
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT

import pytz
from datetime import datetime, timedelta


week_day_dict = {
            '0': 'monday',
            '1': 'tuesday',
            '2': 'wednesday',
            '3': 'thursday',
            '4': 'friday',
            '5': 'saturday',
            '6': 'sunday',
        }

TRIGGER_RE_CALCULATE_FIELDS = [
    'type',
    'start_date',
    'end_date',
    'selected_week_day',
    'selected_month',
    'selected_day_in_month',
    'active',
]


class RequestSchedule(models.Model):
    _inherit = 'request.schedule'

    last_run_to = fields.Date(copy=False)
    job_ids = fields.Many2many(
        'queue.job', 'request_schedule_queue_job_rel', 'schedule_id', 'queue_id', readonly=1, copy=False)

    @api.model
    def convert_datetime_utc_to_local(self, datetime):
        tz = self.env.user.tz or 'Asia/Ho_Chi_Minh'
        tz = pytz.timezone(tz)
        return datetime.replace(tzinfo=pytz.utc).astimezone(tz)

    @api.model
    def convert_datetime_local_to_utc(self, datetime):
        tz = 'UTC'
        tz = pytz.timezone(tz)
        return datetime.replace(tzinfo=pytz.utc).astimezone(tz)

    def run(self):
        self.action_for_cron_job()

    @api.model
    def action_for_cron_job(self):
        request_schedule_limit = self.env['ir.config_parameter'].sudo().get_param('request_schedule_limit', '30')

        try:
            request_schedule_limit = int(request_schedule_limit)
        except:
            request_schedule_limit = 30

        if request_schedule_limit < 1:
            request_schedule_limit = 30

        next_day_limit = self.env['ir.config_parameter'].sudo().get_param('next_day_limit', '7')

        try:
            next_day_limit = int(next_day_limit)
        except:
            next_day_limit = 10

        if next_day_limit < 1:
            next_day_limit = 10

        local_today = self.convert_datetime_utc_to_local(datetime.now())
        local_today = local_today.date()

        next_day = local_today + timedelta(days=next_day_limit)

        end_date_domain = [
            '|',
            ('end_date', '>=', local_today),
            ('end_date', '=', False),
        ]
        limit_domain = [
            '|',
            ('last_run_to', '=', False),
            ('last_run_to', '<', next_day.strftime(DEFAULT_SERVER_DATE_FORMAT))
        ]

        domain = expression.AND([end_date_domain, limit_domain])

        to_run_schedules = self.search(domain)

        if not to_run_schedules:
            return False

        for schedule in to_run_schedules:
            schedule.run_schedule(request_schedule_limit=request_schedule_limit)

    # run schedule to check and generate task
    def run_schedule(self, request_schedule_limit=30):
        self.ensure_one()

        local_today = self.convert_datetime_utc_to_local(datetime.now())
        local_today = local_today.date()

        if self.last_run_to:
            last_run_to = self.last_run_to

            last_run_to = last_run_to + timedelta(days=1)
            today_run = self.check_today_ran()
            if today_run:
                start_date = last_run_to
            else:
                start_date = min(last_run_to, local_today)
            start_date = max(self.start_date, start_date)
        else:
            start_date = local_today

        limit_day = local_today + timedelta(days=request_schedule_limit)

        uuid_list = []

        while start_date < limit_day and ((self.end_date and local_today <= self.end_date) or not self.end_date):
            uuid = self.run_schedule_one_date(start_date.strftime(DEFAULT_SERVER_DATE_FORMAT))
            uuid_list.append(uuid)
            start_date = start_date + timedelta(days=1)

        job_ids = self.env['queue.job'].search([('uuid', 'in', uuid_list)]).ids
        self.job_ids = [(4, job_id) for job_id in job_ids]
        self.last_run_to = start_date + timedelta(days=-1)

    # check date is <last working day month> or no
    def check_last_working_day_of_month(self, date):
        current_month = date.month
        current_year = date.year

        if current_month == 12:
            current_year += 1
            next_month = 1
        else:
            next_month = current_month + 1

        next_month_first_day = datetime.strptime(
            '{}-{}-01 00:00:00'.format(current_year, next_month), DEFAULT_SERVER_DATETIME_FORMAT).date()

        last_month_working_day = False
        while next_month_first_day.month >= current_month:
            next_month_first_day = next_month_first_day + timedelta(days=-1)

            if not self.check_weekend(next_month_first_day) and not self.check_public_holiday(next_month_first_day):
                last_month_working_day = next_month_first_day
                break

        if not last_month_working_day:
            return False

        return last_month_working_day == date

    # check date in <month day of schedule setup> or no
    def check_schedule_one_date_month_type(self, date):
        selected_month = self.selected_month.mapped('value')

        current_month = str(date.month)

        if current_month not in selected_month:
            return False

        selected_day_in_month = self.selected_day_in_month.mapped('value')

        if 'month_end_working_day' in selected_day_in_month:
            month_end_working_day = self.check_last_working_day_of_month(date)
            if month_end_working_day:
                return True

        day_in_month = str(date.day)

        if day_in_month not in selected_day_in_month:
            return False

        return True

    def get_last_day_of_month(self, date):
        current_month = date.month
        current_year = date.year

        if current_month == 12:
            current_month = 1
            current_year += 1
        else:
            current_month += 1

        first_day_next_month = date.replace(month=current_month, year=current_year, day=1)
        last_day_of_month = first_day_next_month + timedelta(days=-1)
        return last_day_of_month

    # check date is last month day or no
    def check_schedule_one_date_last_month_day(self, date):
        selected_month = self.selected_month.mapped('value')

        current_month = str(date.month)

        if current_month not in selected_month:
            return False

        if not self.last_month_day:
            return False

        last_day_of_month = self.get_last_day_of_month(date)

        if date == last_day_of_month:
            return True

        return False

    # check date in <week day of schedule setup> or no
    def check_schedule_one_date_week_type(self, date):
        selected_week_day = self.selected_week_day.mapped('value')

        current_week_day = str(date.weekday())
        current_week_day = week_day_dict.get(current_week_day, '')

        if current_week_day not in selected_week_day:
            return False

        return True

    def check_public_holiday(self, date):
        hr_holidays_public_lines = self.env['hr.holidays.public.line'].search([('date', '=', date)])

        return bool(hr_holidays_public_lines.ids)

    def check_weekend(self, date):
        calendar = self.env.ref('resource.resource_calendar_std_35h')

        dayofweeks = calendar.attendance_ids.mapped('dayofweek')

        weekday = str(date.weekday())

        return weekday not in dayofweeks

    # check this schedule on this day generate task or no by schedule setup + public holiday + working day calendar
    def check_schedule_one_date(self, date):
        date = datetime.strptime(date, DEFAULT_SERVER_DATE_FORMAT).date()

        start_date = self.start_date
        end_date = self.end_date

        # check start date, end date
        if date < start_date:
            return False

        if end_date:
            if date > end_date:
                return False

        # check selected week day
        if self.type == 'week':
            week_check = self.check_schedule_one_date_week_type(date)

            if not week_check:
                return False

        # check selected month
        elif self.type == 'month':
            last_month_day = self.check_schedule_one_date_last_month_day(date)
            if last_month_day:
                return True

            month_check = self.check_schedule_one_date_month_type(date)
            if not month_check:
                return False

        public_holiday_check = self.check_public_holiday(date)

        if public_holiday_check:
            return False

        weekend_check = self.check_weekend(date)

        if weekend_check:
            return False

        return True

    # create queue job for a day
    def create_queue_one_date(self, date):
        self.ensure_one()

        date = datetime.strptime(date, DEFAULT_SERVER_DATE_FORMAT).date()

        request_schedule_create_hour = self.env['ir.config_parameter'].sudo().get_param(
            'request_schedule_create_hour', '1')
        try:
            request_schedule_create_hour = int(request_schedule_create_hour)
        except:
            request_schedule_create_hour = 1

        eta = date

        eta = eta.strftime(DEFAULT_SERVER_DATE_FORMAT)
        eta = '{} 00:00:00'.format(eta)
        eta = datetime.strptime(eta, DEFAULT_SERVER_DATETIME_FORMAT)

        eta = eta + timedelta(hours=request_schedule_create_hour)

        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        eta = eta + timedelta(hours=-diff_hour)

        job_id = self.with_delay(eta=eta).generate_task()

        return job_id.uuid

    def run_schedule_one_date(self, date):
        self.ensure_one()

        working_day = self.check_schedule_one_date(date)
        if not working_day:
            return False

        return self.create_queue_one_date(date)

    @api.model
    def create(self, vals):
        res = super().create(vals)
        res.run_schedule()
        return res

    def write(self, vals):
        res = super().write(vals)
        self.re_calculate_queue_from_write(vals)
        return res

    # clear and re-generate queue job when write some schedule field
    def re_calculate_queue_from_write(self, vals):
        write_field_list = list(vals.keys())
        if not set(write_field_list).intersection(TRIGGER_RE_CALCULATE_FIELDS):
            return False

        self.clear_queue_job()

        for rec in self.filtered(lambda x:x.active):
            rec.run_schedule()
        return True

    # clear all not done queue job
    def clear_queue_job(self):
        state_list = [
            "pending",
            "failed",
            "enqueued"
        ]
        to_clear_queues = self.mapped('job_ids').filtered(lambda x: x.state in state_list)

        if not to_clear_queues:
            return False

        to_clear_queues.button_cancelled()

        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        today = datetime.now() + timedelta(hours=diff_hour)
        yesterday = today + timedelta(days=-1)

        for rec in self:
            today_ran = rec.check_today_ran()
            if not today_ran:
                rec.last_run_to = yesterday.date()
                continue

            rec.last_run_to = today.date()

        return True

    # check has any queue job done on today
    def check_today_ran(self):
        self.ensure_one()

        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        today = datetime.now() + timedelta(hours=diff_hour)
        today = today.replace(hour=0, minute=0, second=0)
        today_utc = today + timedelta(hours=-diff_hour)
        tomorrow_utc = today + timedelta(days=1)

        domain = [
            ('eta', '>=', today_utc),
            ('eta', '<', tomorrow_utc),
            ('id', 'in', self.job_ids.ids),
            ('state', '=', 'done'),
        ]
        today_jobs = self.env['queue.job'].search(domain)

        return today_jobs


class IrActions(models.Model):
    _inherit = 'ir.actions.actions'

    @api.model_create_multi
    def create(self, vals_list):

        res = super(IrActions, self.with_context(default_activity_user_type='specific')).create(vals_list)
        return res