# -*- encoding: utf-8 -*-

from odoo import api, fields, models, _
import pytz
from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from collections import OrderedDict
import secrets

ROMAN_NUMERAL_DICT = {
    "1": "I",
    "2": "II",
    "3": "III",
    "4": "IV"
}

DEFAULT_CLIENT_DATETIME_FORMAT = '%d/%m/%Y %H:%M'
DEFAULT_CLIENT_DATE_FORMAT = '%d/%m/%Y'


class ChangeDateTime(models.AbstractModel):
    _name = 'request.utils'
    _description = 'Request utils'

    def get_random_hex_string(self, length=16):
        return secrets.token_hex(length)

    def convert_client_datetime(self, source_date, option=DEFAULT_CLIENT_DATETIME_FORMAT):
        return self.change_utc_to_local_datetime(source_date, option)

    def change_utc_to_local_datetime(self, source_date, option=DEFAULT_SERVER_DATETIME_FORMAT):
        user_tz = self.env.user.tz or False
        if user_tz:
            tz_now = datetime.now(pytz.timezone(user_tz))
            difference = tz_now.utcoffset().total_seconds() / 60 / 60
        else:
            difference = self.env['kind.line.tag.line']._get_tz_hours_diff()
        difference = int(difference)
        if isinstance(source_date, str):
            source_date = datetime.strptime(source_date, '%Y-%m-%d %H:%M:%S')
        utc_date = source_date
        local_date = utc_date + timedelta(hours=difference)
        return local_date.strftime(option)

    def change_local_datetime_to_utc(self, source_date, option=DEFAULT_SERVER_DATETIME_FORMAT):
        user_tz = self.env.user.tz or False
        if user_tz:
            tz_now = datetime.now(pytz.timezone(user_tz))
            difference = tz_now.utcoffset().total_seconds() / 60 / 60
        else:
            difference = self.env['kind.line.tag.line']._get_tz_hours_diff()
        difference = int(difference)
        local_date = datetime.strptime(source_date, '%Y-%m-%d %H:%M:%S')
        utc_date = local_date + timedelta(hours=-difference)
        return utc_date.strftime(option)

    def get_to_day_range(self):
        now = datetime.now().strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        now = self.change_utc_to_local_datetime(now)
        now = datetime.strptime(now, DEFAULT_SERVER_DATETIME_FORMAT)
        start = now.strftime(DEFAULT_SERVER_DATE_FORMAT) + ' 00:00:00'
        end = now.strftime(DEFAULT_SERVER_DATE_FORMAT) + ' 23:59:59'
        start = self.change_local_datetime_to_utc(start)
        end = self.change_local_datetime_to_utc(end)
        return start, end

    def get_yesterday_range(self):
        today_start, today_end = self.get_to_day_range()
        start = datetime.strptime(today_start, DEFAULT_SERVER_DATETIME_FORMAT)
        end = datetime.strptime(today_start, DEFAULT_SERVER_DATETIME_FORMAT) + timedelta(seconds=-1)
        start = start + timedelta(days=-1)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        return start, end

    def get_this_week_range(self):
        today_start, today_end = self.get_to_day_range()
        start = self.change_utc_to_local_datetime(today_start)
        start = datetime.strptime(start, DEFAULT_SERVER_DATETIME_FORMAT)

        delta_day = start.weekday()
        start = start + timedelta(-delta_day)
        end = start + timedelta(days=7)
        end = end + timedelta(seconds=-1)
        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = self.change_local_datetime_to_utc(start)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        end = self.change_local_datetime_to_utc(end)
        return start, end

    def get_last_week_range(self):
        this_week_start, this_week_end = self.get_this_week_range()
        end = datetime.strptime(this_week_start, DEFAULT_SERVER_DATETIME_FORMAT)
        start = end + timedelta(days=-7)
        end = end + timedelta(seconds=-1)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        return start, end

    def get_next_week_range(self):
        this_week_start, this_week_end = self.get_this_week_range()
        start = datetime.strptime(this_week_start, DEFAULT_SERVER_DATETIME_FORMAT)
        start = start + timedelta(days=7)
        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        end = datetime.strptime(this_week_end, DEFAULT_SERVER_DATETIME_FORMAT)
        end = end + timedelta(days=7)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        return start, end

    def get_this_month_range(self):
        today_start, today_end = self.get_to_day_range()
        start = self.change_utc_to_local_datetime(today_start)
        start = datetime.strptime(start, DEFAULT_SERVER_DATETIME_FORMAT)
        delta_day = start.day - 1
        start = start + timedelta(-delta_day)
        start_next_months = start + relativedelta(months=1)
        end = start_next_months + timedelta(seconds=-1)
        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = self.change_local_datetime_to_utc(start)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        end = self.change_local_datetime_to_utc(end)
        return start, end

    def get_last_month_range(self):
        this_month_start, this_month_end = self.get_this_month_range()
        end = this_month_start
        end = datetime.strptime(end, DEFAULT_SERVER_DATETIME_FORMAT)
        end = end + timedelta(seconds=-1)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)

        start = self.change_utc_to_local_datetime(end)
        start = datetime.strptime(start, DEFAULT_SERVER_DATETIME_FORMAT)
        delta_day = start.day
        start = start + timedelta(days=-delta_day)
        start = start + timedelta(seconds=1)

        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = self.change_local_datetime_to_utc(start)
        return start, end

    def get_next_month_range(self):
        this_month_start, this_month_end = self.get_this_month_range()
        start_local = self.change_utc_to_local_datetime(this_month_start)
        start_local_obj = datetime.strptime(start_local, DEFAULT_SERVER_DATETIME_FORMAT) + relativedelta(months=1)
        start = start_local_obj.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        end = start_local_obj + relativedelta(months=1)
        end = end + timedelta(seconds=-1)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = self.change_local_datetime_to_utc(start)
        end = self.change_local_datetime_to_utc(end)
        return start, end

    def subtract_month(self, source_datetime):
        res_datetime = '{}-{}-{} {}:{}:{}'.format(
            source_datetime.year, source_datetime.month-1,
            source_datetime.day, source_datetime.hour,
            source_datetime.minute, source_datetime.second)
        res_datetime = datetime.strptime(res_datetime, DEFAULT_SERVER_DATETIME_FORMAT)
        return res_datetime

    def get_this_quarter_range(self):
        this_month_start, this_month_end = self.get_this_month_range()

        this_month_end_obj = datetime.strptime(this_month_end, DEFAULT_SERVER_DATETIME_FORMAT)
        this_quarter_start = '{}-{}-01 00:00:00'.format(this_month_end_obj.year, this_month_end_obj.month)
        this_quarter_start = datetime.strptime(this_quarter_start, DEFAULT_SERVER_DATETIME_FORMAT)

        for index in range(0, 3):
            if this_quarter_start.month in (1, 4, 7, 10):
                break
            this_quarter_start = self.subtract_month(this_quarter_start)

        next_quater_start = this_quarter_start + relativedelta(months=3)
        this_quater_end = next_quater_start + timedelta(seconds=-1)
        this_quarter_start = this_quarter_start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        this_quarter_start = self.change_local_datetime_to_utc(this_quarter_start)
        this_quater_end = this_quater_end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        this_quater_end = self.change_local_datetime_to_utc(this_quater_end)
        return this_quarter_start, this_quater_end

    def get_last_quarter_range(self):
        this_quarter_start, this_quarter_end = self.get_this_quarter_range()
        end = this_quarter_start
        end = datetime.strptime(end, DEFAULT_SERVER_DATETIME_FORMAT)
        end_obj = end = end + timedelta(seconds=-1)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = '{}-{}-01 00:00:00'.format(end_obj.year, end_obj.month)
        start = datetime.strptime(start, DEFAULT_SERVER_DATETIME_FORMAT)

        for index in range(0, 3):
            if start.month in (1, 4, 7, 10):
                break
            start = self.subtract_month(start)

        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start = self.change_local_datetime_to_utc(start)
        return start, end

    def get_next_quarter_range(self):
        this_quarter_start, this_quarter_end = self.get_this_quarter_range()
        start = datetime.strptime(this_quarter_end, DEFAULT_SERVER_DATETIME_FORMAT)
        start = start + timedelta(seconds=1)
        start = start.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        start_local = self.change_utc_to_local_datetime(start, DEFAULT_SERVER_DATETIME_FORMAT)
        start_local_obj = datetime.strptime(start_local, DEFAULT_SERVER_DATETIME_FORMAT)
        end = start_local_obj + relativedelta(months=3)
        end = end + timedelta(seconds=-1)
        end = end.strftime(DEFAULT_SERVER_DATETIME_FORMAT)
        end = self.change_local_datetime_to_utc(end, DEFAULT_SERVER_DATETIME_FORMAT)
        return start, end

    def get_all_range(self):
        return False, False

    def get_start_end_time_range(self, value):
        function_dict = {
            'to_day': 'get_to_day_range',
            'yesterday': 'get_yesterday_range',
            'this_week': 'get_this_week_range',
            'last_week': 'get_last_week_range',
            'next_week': 'get_next_week_range',
            'this_month': 'get_this_month_range',
            'last_month': 'get_last_month_range',
            'next_month': 'get_next_month_range',
            'this_quarter': 'get_this_quarter_range',
            'last_quarter': 'get_last_quarter_range',
            'next_quarter': 'get_next_quarter_range',
            'all': 'get_all_range',
        }

        function = function_dict.get(value, False)
        return getattr(self, function)()

    def convert_data_to_range_time(self, data, period):
        """
        @param data: list time in period
        @param period: timeline

        @return: list of dict with the corresponding timestamp
        """

        def convert_time_to_utc(start_date, end_date):
            """
            @param start_date: start date
            @param end_date: end date

            @return: date list with utc time
            """
            start_date = datetime.combine(start_date, datetime.min.time())
            end_date = datetime.combine(end_date, datetime.max.time()).strftime(DEFAULT_SERVER_DATETIME_FORMAT)

            start_date = self.env['request.utils'].change_local_datetime_to_utc(str(start_date))
            end_date = self.env['request.utils'].change_local_datetime_to_utc(str(end_date))

            return start_date, end_date

        def convert_year(records):
            date_dict = {}
            for record in records:
                start_date_converted = '01/01/{}'.format(record)

                start_date = datetime.strptime(start_date_converted, '%d/%m/%Y').date()
                end_date = start_date + relativedelta(years=1) - relativedelta(days=1)

                start_date, end_date = convert_time_to_utc(start_date, end_date)

                key = "Năm {}".format(record)

                date_dict[key] = [start_date, end_date]

            return date_dict

        def convert_month(records):
            date_dict = {}
            for record in records:
                start_date_converted = '01/{}'.format(record)

                start_date = datetime.strptime(start_date_converted, '%d/%m/%Y').date()
                end_date = start_date + relativedelta(months=1) - relativedelta(days=1)

                start_date, end_date = convert_time_to_utc(start_date, end_date)

                key = "Tháng {}".format(record)

                date_dict[key] = [start_date, end_date]

            return date_dict

        def convert_quarter(records):
            date_dict = {}
            for record in records:
                start_date_converted = '01/{}'.format(record)
                start_date_converted = datetime.strptime(start_date_converted, '%d/%m/%Y').date()

                current_quarter = (start_date_converted.month - 1) // 3 + 1
                start_date = date(start_date_converted.year, 3 * current_quarter - 2, 1)
                end_date = start_date + relativedelta(months=3) - relativedelta(days=1)

                start_date, end_date = convert_time_to_utc(start_date, end_date)

                current_quarter = ROMAN_NUMERAL_DICT.get(str(current_quarter), False)

                key = "Quý {}/{}".format(current_quarter, start_date_converted.year)

                date_dict[key] = [start_date, end_date]

            return date_dict

        def convert_day(records):
            date_dict = {}
            for record in records:
                date_converted = datetime.strptime(record, '%d/%m/%Y')

                start_date = datetime.combine(date_converted, datetime.min.time())
                end_date = datetime.combine(date_converted, datetime.max.time()).strftime(DEFAULT_SERVER_DATETIME_FORMAT)

                start_date = self.env['request.utils'].change_local_datetime_to_utc(str(start_date))
                end_date = self.env['request.utils'].change_local_datetime_to_utc(str(end_date))

                date_dict[record] = [start_date, end_date]

            return date_dict

        if period == 'years':
            return convert_year(data)
        elif period == 'months':
            return convert_month(data)
        elif period == 'quarters':
            return convert_quarter(data)
        else:
            return convert_day(data)

    def get_data_from_time_period(self, start_date, end_date, period="days"):
        """
        @param start_date: start date of period
        @param end_date: end date of period
        @param period: timeline

        @return: list of dict with the corresponding timestamp
        """
        start_date = self.env['request.utils'].change_utc_to_local_datetime(start_date)
        end_date = self.env['request.utils'].change_utc_to_local_datetime(end_date)

        start_date = datetime.strptime(start_date, DEFAULT_SERVER_DATETIME_FORMAT)
        end_date = datetime.strptime(end_date, DEFAULT_SERVER_DATETIME_FORMAT)

        if period == 'months':
            data_format = '%m/%Y'
        elif period == 'years':
            data_format = '%Y'
        elif period == 'days':
            data_format = '%d/%m/%Y'
        else:
            data_format = False

        if not data_format:
            quarter_of_start_date = (start_date.month - 1) // 3 + 1
            quarter_of_end_date = (end_date.month - 1) // 3 + 1
            if quarter_of_start_date == quarter_of_end_date and start_date.year == end_date.year:
                data = [datetime.strftime(date(start_date.year, 3 * quarter_of_start_date - 2, 1), '%m/%Y')]
            else:
                delta = relativedelta(end_date, start_date)
                data = [datetime.strftime(start_date + relativedelta(months=i), '%m/%Y')
                        for i in range(0, delta.years * 12 + delta.months + 1, 3)]

                start_date_of_next_quarter = datetime(end_date.year, 3 * quarter_of_end_date - 2, 1)
                if end_date >= start_date_of_next_quarter:
                    data.append(datetime.strftime(start_date_of_next_quarter + relativedelta(months=2), '%m/%Y'))

        else:
            data = list(OrderedDict(((start_date + timedelta(date)).strftime(data_format), None) for date in
                                    range((end_date - start_date).days + 1)).keys())

        data = self.convert_data_to_range_time(data, period)

        return data

    def to_roman(self, number):
        num = [1, 4, 5, 9, 10, 40, 50, 90,
               100, 400, 500, 900, 1000]
        sym = ["I", "IV", "V", "IX", "X", "XL",
               "L", "XC", "C", "CD", "D", "CM", "M"]
        i = 12
        roman = ''
        while number:
            div = number // num[i]
            number %= num[i]

            while div:
                roman += sym[i]
                div -= 1
            i -= 1
        return roman

    def get_cell_format(self, workbook, font_name='Times New Roman', normal_font_size=11):
        """
            for cell format when build report excel by xlsxwriter.
            EX:
                sheet.merge_range(1, 4, 1, 10, u'DANH SÁCH QUY TẮC GIAO VIỆC', format_dict['eighteen_normal_header_left'])
        :param workbook:
        :return:
        """
        format_dict = {}
        bg_color = '#b4c6e7'
        float_round = '#,0'

        # normal
        format_dict['eighteen_normal_header_left'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 0,
            'font_name': font_name,
            'font_size': 18,
            'text_wrap': True,
            'bold': True,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['eighteen_normal_header_center'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 0,
            'font_name': font_name,
            'font_size': 18,
            'text_wrap': True,
            'bold': True,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['normal_header_left'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': True,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['normal_left'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 0,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['normal_center'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 0,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['normal_italic_center'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 0,
            'italic': 1,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['normal_right'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'right',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 0,
            'num_format': float_round
        })

        format_dict['normal_bold_left'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 1,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['normal_bold_center'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 1,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['normal_bold_right'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'right',
            'border': 0,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 1,
            'num_format': float_round
        })

        # table
        format_dict['table_header_center'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 1,
            'bg_color': bg_color,
            'num_format': float_round
        })

        format_dict['table_normal_left'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 1,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 0,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['table_normal_center'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 0,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['table_normal_right'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'right',
            'border': 1,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 0,
            'num_format': float_round
        })

        format_dict['table_bold_left'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 1,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 1,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['table_bold_center'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 1,
            'num_format': 'dd-mm-yyyy'
        })

        format_dict['table_bold_right'] = workbook.add_format({
            'valign': 'vcenter',
            'align': 'right',
            'border': 1,
            'font_name': font_name,
            'font_size': normal_font_size,
            'text_wrap': True,
            'bold': 1,
            'num_format': float_round
        })

        return format_dict

