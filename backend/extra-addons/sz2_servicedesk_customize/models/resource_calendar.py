from odoo import models, fields, _
from odoo.tools import DEFAULT_SERVER_DATETIME_FORMAT
from datetime import datetime, timedelta


def next_date(d):
    """
    Jump to next date
    @param d: datetime
    @return: datetime
    """
    d = d + timedelta(days=1)
    d = d.replace(hour=0, minute=0, second=0, microsecond=0)
    return d


def previous_date(d):
    """
    Jump to next date
    @param d: datetime
    @return: datetime
    """
    d = d - timedelta(days=1)
    d = d.replace(hour=23, minute=59, second=59, microsecond=0)
    return d


class ResourceCalendar(models.Model):
    _inherit = "resource.calendar"

    def _get_attendances(self, reverse=False):
        """
        Function will get all working shifts of each dayofweek

        @return: dict
        """
        work_lines = {}
        for wl in self.attendance_ids.sorted(lambda l: (int(l.dayofweek), l.hour_from), reverse=reverse):
            if wl.dayofweek in work_lines:
                work_lines[wl.dayofweek].append(wl)
            else:
                work_lines[wl.dayofweek] = [wl]
        return work_lines

    def compute_working_day(self, from_datetime, delta, compute_time='calendar', tz_offset_hours=False):
        """

        @param from_datetime: datetime or datetime string in standard format
        @param delta: time delta in minutes
        @param compute_time: string - 'absolute' | 'calendar'
        @return: datetime
        """
        self.ensure_one()
        # Convert to datetime if string is given
        if isinstance(from_datetime, str):
            from_datetime = fields.datetime.strptime(from_datetime, DEFAULT_SERVER_DATETIME_FORMAT)

        if tz_offset_hours:
            from_datetime += timedelta(hours=tz_offset_hours)

        # For checking public holiday
        public_holiday_model = self.env['hr.holidays.public']

        from_datetime = from_datetime.replace(microsecond=0)
        delta = timedelta(minutes=delta)
        negative_delta = delta.total_seconds() < 0

        if compute_time == 'absolute':
            return from_datetime + delta - timedelta(hours=tz_offset_hours if tz_offset_hours else 0)
        attendance_lines = self._get_attendances(reverse=negative_delta)
        current_datetime = from_datetime
        first = True
        while delta.total_seconds() or first:
            dayofweek = str(current_datetime.weekday())
            if dayofweek not in attendance_lines or public_holiday_model.check_holiday_by_date(current_datetime):
                # Jump to next date if current date is not working day or date is public holiday
                current_datetime = next_date(current_datetime) if not negative_delta else previous_date(current_datetime)
                continue

            first = False
            for wl in attendance_lines[dayofweek]:
                # Get beginning time in working shift
                hour_from = int(wl.hour_from)
                minute_from = int((wl.hour_from % 1) * 60)
                start_time = current_datetime.replace(hour=hour_from, minute=minute_from, second=0)

                # Get end in working shift
                hour_to = int(wl.hour_to)
                minute_to = int((wl.hour_to % 1) * 60)
                end_time = current_datetime.replace(hour=hour_to, minute=minute_to, second=0)

                if negative_delta:
                    if current_datetime < start_time:
                        continue
                    current_datetime = min(current_datetime, end_time)
                    target_datetime = current_datetime + delta
                    if target_datetime >= start_time:
                        if tz_offset_hours:
                            target_datetime -= timedelta(hours=tz_offset_hours)
                        return target_datetime
                    if target_datetime < start_time:
                        delta += (current_datetime - start_time)
                        current_datetime = start_time
                else:
                    if current_datetime > end_time:
                        continue
                    current_datetime = max(current_datetime, start_time)
                    target_datetime = current_datetime + delta
                    if target_datetime <= end_time:
                        if tz_offset_hours:
                            target_datetime -= timedelta(hours=tz_offset_hours)
                        return target_datetime
                    if target_datetime > end_time:
                        delta -= (end_time - current_datetime)
                        current_datetime = end_time

            # Jump to next date after all work_lines is processed
            current_datetime = next_date(current_datetime) if not negative_delta else previous_date(current_datetime)

        if tz_offset_hours:
            current_datetime -= timedelta(hours=tz_offset_hours)

        return current_datetime

    def compute_working_time(self, from_datetime, to_datetime, compute_time='calendar', tz_offset_hours=None):
        """
        Compute total time for working with given period
        Please add more test case in ../tests/test_calendar.py if you find any issue for this

        * Note:
          - In case from_date > to_date then you want to get overdue time,
            please manually swap from_datetime & to_datetime.
          - Due to old logic make us cannot fix the old function `_get_bas_limit_time` to running smoothly,
            so I decide to replace it.
            Origin function at: sz2_servicedesk_customize/model/request_kind_line.py

        @param from_datetime: datetime or string of datetime in '%Y-%d-%m %H:%M:%S'
        @param to_datetime: datetime or string of datetime in '%Y-%d-%m %H:%M:%S'
        @param compute_time: string - 'absolute' | 'calendar'
        @return: int - total time in minutes
        """
        self.ensure_one()

        # Convert to datetime if string is given
        if isinstance(from_datetime, str):
            from_datetime = fields.datetime.strptime(from_datetime, DEFAULT_SERVER_DATETIME_FORMAT)
        if isinstance(to_datetime, str):
            to_datetime = fields.datetime.strptime(to_datetime, DEFAULT_SERVER_DATETIME_FORMAT)

        if tz_offset_hours:
            from_datetime += timedelta(hours=tz_offset_hours)
            to_datetime += timedelta(hours=tz_offset_hours)

        # For checking public holiday
        public_holiday_model = self.env['hr.holidays.public']

        from_datetime = from_datetime.replace(microsecond=0)
        to_datetime = to_datetime.replace(microsecond=0)

        if compute_time == 'absolute':
            return (from_datetime - to_datetime).total_seconds() / 60

        attendance_lines = self._get_attendances()

        total_working_time = 0  # Total working time in seconds

        current_datetime = from_datetime
        while current_datetime <= to_datetime:
            dayofweek = str(current_datetime.weekday())

            if dayofweek not in attendance_lines or public_holiday_model.check_holiday_by_date(current_datetime):
                # Jump to next date if current date is not working day or date is public holiday
                current_datetime = next_date(current_datetime)
                continue

            for wl in attendance_lines[dayofweek]:
                # Get beginning time in working shift
                hour_from = int(wl.hour_from)
                minute_from = int((wl.hour_from % 1) * 60)
                start_time = current_datetime.replace(hour=hour_from, minute=minute_from, second=0)
                current_datetime = max(current_datetime, start_time)

                # Get end in working shift
                hour_to = int(wl.hour_to)
                minute_to = int((wl.hour_to % 1) * 60)
                end_time = current_datetime.replace(hour=hour_to, minute=minute_to, second=0)
                end_time = max(current_datetime, min(end_time, to_datetime))

                # Total time in working shift in seconds
                total_working_time += (end_time - current_datetime).total_seconds()

                current_datetime = end_time
                if current_datetime == to_datetime:
                    # Stop compute time if the current time reached to_datetime
                    break

            # Jump to next date after all work_lines is processed
            current_datetime = next_date(current_datetime)
            continue

        return int(total_working_time / 60)
