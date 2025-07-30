# Created by trananhdung on 28/04/2022
# -*- coding: utf-8 -*-

from odoo import _
from odoo.tests import TransactionCase, tagged
from odoo.tools import DEFAULT_SERVER_DATETIME_FORMAT
from datetime import datetime
import logging

_logger = logging.getLogger(__name__)


def check_performance(f):
    """
    The decorator for showing performance of computing

    @param f: func
    @return:
    """

    def wrapper(*args, **kwargs):
        """

        @param args:
        @param kwargs:
        @return:
        """
        t = datetime.now()
        result = f(*args, **kwargs)
        _logger.info('[PERFORMANCE] Time to compute: %s' % (datetime.now() - t))
        return result

    return wrapper


@tagged('calendar_computing')
class TestCalendar(TransactionCase):
    """
    Testing class to make sure the new function for compute SLA always correct in any case
    If you want to run this class for testing, you can add these params below for enable testing

    $ odoo-bin -c <you_config_file> --test-enable --test-tags calendar_computing

    """

    def setUp(self):
        super(TestCalendar, self).setUp()
        self.calendar = self.env['resource.calendar'].create({
            'name': 'Testing Calendar',
            'company_id': self.env.user.company_id.id,
            'tz': 'Asia/Ho_Chi_Minh',
            'attendance_ids': [
                (0, 0, {'name': 'Monday Morning', 'dayofweek': '0', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Monday Afternoon', 'dayofweek': '0', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Tuesday  Morning', 'dayofweek': '1', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Tuesday  Afternoon', 'dayofweek': '1', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Wednesday Morning', 'dayofweek': '2', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Wednesday Afternoon', 'dayofweek': '2', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Thursday Morning', 'dayofweek': '3', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Thursday Afternoon', 'dayofweek': '3', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Friday Morning', 'dayofweek': '4', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Friday Afternoon', 'dayofweek': '4', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
            ]
        })

    def _compute(self, from_date, to_date):
        """
        Show performance for computing
        @param from_date:
        @param to_date:
        @return:
        """
        t = datetime.now()
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[PERFORMANCE] Time for computing: %s' % (datetime.now() - t))
        _logger.info('[CASE 01] Get result: %s' % result)

    @check_performance
    def test_compute_working_time_01(self):
        """
        Case 01:
        Test case from_date and to_date in working time
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-04-28 10:30:34'
        expected_result = 90
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 01] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 01")

    @check_performance
    def test_compute_working_time_02(self):
        """
        Case 02:
        Test case from_date and to_date in working time but different shift
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-04-28 14:30:34'
        expected_result = int((3 + 1.5) * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 02] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 02")

    @check_performance
    def test_compute_working_time_02_01(self):
        """
        Case 02.01:
        Test case from_date and to_date in working time but different shift
        @return:
        """
        from_date = '2022-04-28 15:00:00'
        to_date = '2022-04-28 16:30:34'
        expected_result = int(1.5 * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 02.01] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 02.01")

    @check_performance
    def test_compute_working_time_03(self):
        """
        Case 03:
        Test case from_date in working time and to_date in lunchtime on same date
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-04-28 12:30:34'
        expected_result = 3 * 60
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 03] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 03")

    @check_performance
    def test_compute_working_time_04(self):
        """
        Case 04:
        Test case from_date in working time and to_date in home time on same date
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-04-28 18:30:34'
        expected_result = int(7.5 * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 04] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 04")

    @check_performance
    def test_compute_working_time_05(self):
        """
        Case 05:
        Test case from_date in working time and to_date in home time on next date
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-04-29 20:30:34'
        expected_result = int((7.5 + 8) * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 05] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 05")

    @check_performance
    def test_compute_working_time_06(self):
        """
        Case 06:
        Test case from_date in working time and to_date in weekend
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-04-30 10:30:34'
        expected_result = int((7.5 + 8) * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 06] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 06")

    @check_performance
    def test_compute_working_time_07(self):
        """
        Case 07:
        Test case from_date in working time and to_date in weekend
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-05-01 10:30:34'
        expected_result = int((7.5 + 8) * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 07] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 07")

    @check_performance
    def test_compute_working_time_08(self):
        """
        Case 09:
        Test case from_date in working time and to_date in next week
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-05-04 10:30:34'
        expected_result = int((7.5 + 8 + 8 + 8 + 2) * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 08] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 08")

    @check_performance
    def test_compute_working_time_09(self):
        """
        Case 09:
        Test case from_date in home-time and to_date in working time, both are same date
        @return:
        """
        from_date = '2022-04-28 07:00:00'
        to_date = '2022-04-28 10:52:34'
        expected_result = 2 * 60 + 22
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 09] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 09")

    @check_performance
    def test_compute_working_time_10(self):
        """
        Case 10:
        Test case from_date in home-time and to_date in lunchtime, both are same date
        @return:
        """
        from_date = '2022-04-28 05:14:45'
        to_date = '2022-04-28 12:59:59'
        expected_result = int(3.5 * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 10] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 10")

    @check_performance
    def test_compute_working_time_11(self):
        """
        Case 11:
        Test case from_date in home-time and to_date in working time, times 2
        @return:
        """
        from_date = '2022-04-28 04:23:22'
        to_date = '2022-04-28 14:35:59'
        expected_result = int(5 * 60 + 5)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 11] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 11")

    @check_performance
    def test_compute_working_time_12(self):
        """
        Case 12:
        Test case from_date in home-time and to_date in next home-time same date
        @return:
        """
        from_date = '2022-04-28 3:00:00'
        to_date = '2022-04-28 19:30:34'
        expected_result = int(8 * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 12] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 12")

    @check_performance
    def test_compute_working_time_13(self):
        """
        Case 13:
        Test case from_date in home time and to_date in working on next date
        @return:
        """
        from_date = '2022-04-28 7:34:00'
        to_date = '2022-04-29 10:45:02'
        expected_result = int((8 + 2) * 60 + 15)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 13] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 13")

    @check_performance
    def test_compute_working_time_14(self):
        """
        Case 14:
        Test case from_date and to_date in same night
        @return:
        """
        from_date = '2022-04-28 19:33:00'
        to_date = '2022-04-28 05:30:34'
        expected_result = 0
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 14] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 14")

    @check_performance
    def test_compute_working_time_15(self):
        """
        Case 15:
        Test case from_date and to_date in different night
        @return:
        """
        from_date = '2022-04-27 22:45:00'
        to_date = '2022-04-29 20:30:34'
        expected_result = int((8 + 8) * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 15] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 15")

    @check_performance
    def test_compute_working_time_16(self):
        """
        Case 16:
        Test case from_date in lunchtime and to_date in home-time
        @return:
        """
        from_date = '2022-04-28 12:15:33'
        to_date = '2022-04-29 17:30:34'
        expected_result = int((8 + 4.5) * 60)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 16] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 16")

    @check_performance
    def test_compute_working_time_17(self):
        """
        Case 17:
        Test case from_date in weekend and to_date in working time
        @return:
        """
        from_date = '2022-04-30 09:00:00'
        to_date = '2022-05-04 10:56:34'
        expected_result = int((8 + 8 + 2) * 60 + 26)
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 17] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 17")

    @check_performance
    def test_compute_working_time_18(self):
        """
        Case 18:
        Test case from_date and to_date in working time with long period
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        to_date = '2022-06-23 10:35:34'
        expected_result = int((40 * 8 + 1) * 60 + 35)  # 40 days, 1 hour, 35 mins
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 18] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 18")

    @check_performance
    def test_compute_working_time_19(self):
        """
        Case 18:
        Test case from_date and to_date in working time with long period
        @return:
        """
        from_date = '2022-04-28 15:00:00'
        to_date = '2022-04-29 09:15:00'
        expected_result = int((2.5 + 0.5) * 60 + 15)  # 4 hours, 15 mins
        result = self.calendar.compute_working_time(from_date, to_date)
        _logger.info('[CASE 19] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 19")


@tagged('calendar_compute_working_day')
class TestCalendarComputeWorkingDay(TransactionCase):

    def setUp(self):
        super(TestCalendarComputeWorkingDay, self).setUp()
        self.calendar = self.env['resource.calendar'].create({
            'name': 'Testing Calendar',
            'company_id': self.env.user.company_id.id,
            'tz': 'Asia/Ho_Chi_Minh',
            'attendance_ids': [
                (0, 0, {'name': 'Monday Morning', 'dayofweek': '0', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Monday Afternoon', 'dayofweek': '0', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Tuesday  Morning', 'dayofweek': '1', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Tuesday  Afternoon', 'dayofweek': '1', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Wednesday Morning', 'dayofweek': '2', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Wednesday Afternoon', 'dayofweek': '2', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Thursday Morning', 'dayofweek': '3', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Thursday Afternoon', 'dayofweek': '3', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
                (0, 0, {'name': 'Friday Morning', 'dayofweek': '4', 'day_period': 'morning', 'hour_from': 8.5, 'hour_to': 12.0}),
                (0, 0, {'name': 'Friday Afternoon', 'dayofweek': '4', 'day_period': 'afternoon', 'hour_from': 13.0, 'hour_to': 17.5}),
            ]
        })

    @check_performance
    def test_compute_working_day_01(self):
        """
        Case 01:
        Test case from_date and to_date in working time
        @return:
        """
        from_date = '2022-04-28 15:00:00'
        delta = 60 * 1 + 30
        expected_result = datetime.strptime('2022-04-28 16:30:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 01] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 01")

    @check_performance
    def test_compute_working_day_01_01(self):
        """
        Case 01.01:
        Test case from_date and to_date in working time
        @return:
        """
        from_date = '2022-04-28 9:00:00'
        delta = 60 * 1 + 30
        expected_result = datetime.strptime('2022-04-28 10:30:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 01.01] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 01.01")

    @check_performance
    def test_compute_working_day_02(self):
        """
        Case 02:
        Test case from_date and to_date in another working time
        @return:
        """
        from_date = '2022-04-28 09:00:00'
        delta = 60 * 20 + 30
        expected_result = datetime.strptime('2022-05-02 14:30:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 02] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 02")

    @check_performance
    def test_compute_working_day_02_01(self):
        """
        Case 02:
        Test case from_date and to_date in another working time
        @return:
        """
        from_date = '2022-04-28 16:00:00'
        delta = 60 * 4 + 15
        expected_result = datetime.strptime('2022-04-29 11:15:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 02] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 02")

    @check_performance
    def test_compute_working_day_03(self):
        """
        Case 03:
        Test case from_date home time and to_date in working time
        @return:
        """
        from_date = '2022-04-28 06:00:00'
        delta = 60 * 2 + 30
        expected_result = datetime.strptime('2022-04-28 11:00:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 03] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 03")

    @check_performance
    def test_compute_working_day_04(self):
        """
        Case 04:
        Test case from_date and negative delta
        @return:
        """
        from_date = '2022-04-28 11:00:00'
        delta = -(60 * 1 + 30)
        expected_result = datetime.strptime('2022-04-28 09:30:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 04] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 04")

    @check_performance
    def test_compute_working_day_05(self):
        """
        Case 05:
        Test case from_date in home time and to date in another date
        @return:
        """
        from_date = '2022-04-28 21:00:00'
        delta = 60 * 6 + 38
        expected_result = datetime.strptime('2022-04-29 16:08:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 05] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 05")

    @check_performance
    def test_compute_working_day_06(self):
        """
        Case 06:
        Test case from_date in home time and to date in another date
        @return:
        """
        from_date = '2022-04-28 12:30:00'
        delta = -(60 * 12 + 38)
        expected_result = datetime.strptime('2022-04-26 16:22:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 06] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 06")

    @check_performance
    def test_compute_working_day_07(self):
        """
        Case 07:
        Test case from_date in home time and to date in another date
        @return:
        """
        from_date = '2022-05-03 12:30:00'
        delta = -(60 * 24 + 30)
        expected_result = datetime.strptime('2022-04-28 11:30:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 07] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 07")

    @check_performance
    def test_compute_working_day_08(self):
        """
        Case 07:
        Test case from_date in home time and to date in another date
        @return:
        """
        from_date = '2022-11-21 04:30:00'
        delta = 0
        expected_result = datetime.strptime('2022-11-21 08:30:00', DEFAULT_SERVER_DATETIME_FORMAT)
        result = self.calendar.compute_working_day(from_date, delta)
        _logger.info('[CASE 08] Get result: %s' % result)
        assert result == expected_result, _("Fail in case 08")
