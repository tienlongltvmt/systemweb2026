from odoo import fields, models, api, _
from odoo import tools
from odoo.exceptions import ValidationError
from datetime import datetime, timedelta, date
from odoo.osv import expression
from collections import OrderedDict
from dateutil.relativedelta import relativedelta
from odoo.tools.float_utils import float_round
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT


CONFIG_VIEW_ELEMENT_VISIBLE = {
    'my_request_tab': {
        'label': 'Công Việc Của Tôi',
        'key': 'my_request_tab',
        'required': []
    },
    'general_request_tab': {
        'label': 'Công việc chung',
        'key': 'general_request_tab',
        'required': []
    },
    'department_request_tab': {
        'label': 'Công việc phòng ban',
        'key': 'department_request_tab',
        'required': ['self.check_department_permission()']
    },
    'approve_sla_tab': {
        'label': 'Phê duyệt SLA',
        'key': 'approve_sla_tab',
        'required': []
    },
    'wait_rating_tab': {
        'label': 'Chờ đánh giá',
        'key': 'wait_rating_tab',
        'required': []
    },
}

TIME_CYCLE_DICT = [
    {'key': 'last_week', 'label': 'Tuần trước'},
    {'key': 'this_week', 'label': 'Tuần này'},
    {'key': 'next_week', 'label': 'Tuần sau'},
    {'key': 'last_month', 'label': 'Tháng trước'},
    {'key': 'this_month', 'label': 'Tháng này'},
    {'key': 'next_month', 'label': 'Tháng sau'},
    {'key': 'last_quarter', 'label': 'Quý trước'},
    {'key': 'this_quarter', 'label': 'Quý này'},
    {'key': 'next_quarter', 'label': 'Quý sau'},
    {'key': 'all', 'label': 'Tất cả'}
]

COUNT_BY_STATE_DICT = {
    'started_count': 'started_ids',
    'started_urgency_count': 'started_urgency_ids',
    'started_normal_count': 'started_normal_ids',
    'started_over_deadline_count': 'started_over_deadline_ids',
    'started_in_deadline_count': 'started_in_deadline_ids',
    'doing_count': 'doing_ids',
    'doing_urgency_count': 'doing_urgency_ids',
    'doing_normal_count': 'doing_normal_ids',
    'doing_over_deadline_count': 'doing_over_deadline_ids',
    'doing_in_deadline_count': 'doing_in_deadline_ids',
    'waiting_done_count': 'waiting_done_ids',
    'waiting_over_deadline_count': 'waiting_over_deadline_ids',
    'waiting_in_deadline_count': 'waiting_in_deadline_ids',
    'closed_count': 'closed_ids',
    'closed_over_deadline_count': 'closed_over_deadline_ids',
    'closed_in_deadline_count': 'closed_in_deadline_ids',
    'refuse_done_count': 'refuse_done_ids',
    'refuse_done_over_deadline_count': 'refuse_done_over_deadline_ids',
    'refuse_done_in_deadline_count': 'refuse_done_in_deadline_ids',
    'refuse_done_urgency_count': 'refuse_done_urgency_ids',
    'refuse_done_normal_count': 'refuse_done_normal_ids',
    'flag_cancel_count': 'flag_cancel_ids',
    'flag_cancel_over_deadline_count': 'flag_cancel_over_deadline_ids',
    'flag_cancel_in_deadline_count': 'flag_cancel_in_deadline_ids',
    'flag_reject_count': 'flag_reject_ids',
    'flag_reject_over_deadline_count': 'flag_reject_over_deadline_ids',
    'flag_reject_in_deadline_count': 'flag_reject_in_deadline_ids',
}

ROMAN_NUMERAL_DICT = {
    "1": "I",
    "2": "II",
    "3": "III",
    "4": "IV"
}


class RequestDashboard(models.AbstractModel):
    _name = 'request.dashboard'
    _description = 'Request Dashboard'

    def _get_published_model_action(self):
        published_model_action = super(RequestDashboard, self)._get_published_model_action()
        published_model_action.extend([
            'get_my_request_data',
            'get_my_request_data_by_period',
            'get_data_for_request_by_department',
            'get_sla_list',
            'get_time_cycle',
            'view_permission_dashboard'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestDashboard, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_my_request_data': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_my_request_data_by_period': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_data_for_request_by_department': ['sz2_servicedesk_customize.res_permissions_request_access_department_request'],
            'get_sla_list': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'get_time_cycle': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'view_permission_dashboard': ['sz2_servicedesk_customize.res_permissions_request_general']
        })
        return published_action_permissions

    def get_time_cycle(self):
        return TIME_CYCLE_DICT

    def check_department_permission(self):
        if self.env.user.has_permission(
                'sz2_servicedesk_customize.res_permissions_request_access_child_department_request') or self.env.user.has_permission(
                'sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            return True
        return False

    def get_dashboard_detail_view_elements(self, view_type='web'):
        # current_department_id = self.env.user.current_department_id
        #
        # groups = self.env.user.department_role_ids.filtered(lambda g: g.department_id == current_department_id)
        # group = groups and groups[0] or False
        #
        # if not group:
        #     return ValidationError('User is not assigned to any group!')
        permissions = self.env.user.get_user_permissions()
        element_configs = self.env['access.info.screen'].sudo().get_fields(
            permissions, 'request.dashboard', 'request_dashboard')
        elements = element_configs[view_type]
        elements = dict((element['key'], element) for element in elements).values()

        filter_elements = []
        for element in elements:
            element_key = element['key']

            element_config = CONFIG_VIEW_ELEMENT_VISIBLE.get(element_key)

            if not element_config:
                filter_elements.append(element)
                continue

            required = element_config.get('required', [])

            if not required:
                filter_elements.append(element)
                continue

            check = True
            for condition in required:
                check = eval(condition)
                if not check:
                    break

            if not check:
                continue

            filter_elements.append(element)

        elements = list(elements)
        for element in elements:
            if element not in filter_elements:
                element['invisible'] = True

        return elements

    def get_data_for_general_dashboard(self):
        fields = self.get_dashboard_detail_view_elements()

        return {
            'fields': fields
        }

    # common convert time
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
            end_date = datetime.combine(end_date, datetime.max.time()).strftime('%Y-%m-%d %H:%M:%S')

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
                end_date = datetime.combine(date_converted, datetime.max.time()).strftime('%Y-%m-%d %H:%M:%S')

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

    def build_date_domain_by_cycle(self, keyword):
        today = date.today()
        current_quarter = (today.month - 1) // 3 + 1

        if keyword == 'current_week':
            start_date = today - timedelta(days=today.weekday())
            end_date = start_date + timedelta(days=6)
        elif keyword == 'last_week':
            start_date = today - timedelta(days=today.weekday() + 7)
            end_date = start_date + timedelta(days=6)
        elif keyword == 'next_week':
            start_date = today + timedelta(days=-today.weekday(), weeks=1)
            end_date = start_date + timedelta(days=6)
        elif keyword == 'last_month':
            end_date = today.replace(day=1) - timedelta(days=1)
            start_date = today.replace(day=1) - timedelta(days=end_date.day)
        elif keyword == 'next_month':
            start_date = today.replace(day=1) + relativedelta(months=1)
            end_date = start_date + relativedelta(months=1, days=-1)
        elif keyword == 'current_quarter':
            start_date = date(today.year, 3 * current_quarter - 2, 1)
            end_date = start_date + relativedelta(months=3, days=-1)
        elif keyword == 'last_quarter':
            if current_quarter == 1:
                start_date = date(today.year - 1, 9, 1)
                end_date = date(today.year - 1, 12, 31)
            else:
                last_quarter = current_quarter - 1
                start_date = date(today.year, 3 * last_quarter - 2, 1)
                end_date = start_date + relativedelta(months=3, days=-1)
        elif keyword == 'next_quarter':
            next_quarter = current_quarter + 1
            start_date = date(today.year, 3 * next_quarter - 2, 1)
            end_date = start_date + relativedelta(months=3, days=-1)
        else:
            start_date = today.replace(day=1)
            end_date = start_date + relativedelta(months=1, days=-1)

        start_date = str(datetime.combine(start_date, datetime.min.time()))
        end_date = str(datetime.combine(end_date, datetime.max.time()).strftime(DEFAULT_SERVER_DATETIME_FORMAT))

        start_date = self.env['request.utils'].change_local_datetime_to_utc(start_date)
        end_date = self.env['request.utils'].change_local_datetime_to_utc(end_date)

        domain = [('deadline_date', '>=', start_date), ('deadline_date', '<=', end_date)]
        return domain

    #for tab sla
    def _prepare_domain_for_sla_from_filter_conditions(self, filter_conditions):
        """
        @param filter_conditions:

        @return: domain to filter offer change deadline list
        """

        domain = ['|', ('request_id.created_by_id', '=', self.env.user.id),
                  ('request_id.s_user_id', '=', self.env.user.id)]

        request_type = filter_conditions.get('type', False)
        keyword = filter_conditions.get('keyword', False)
        user_ids = filter_conditions.get('user_ids', [])
        state = filter_conditions.get('state', 'all')

        #mặc định lấy những cái có request_id
        domain.extend([('request_id', '!=', False)])

        if request_type:
            domain.extend([('request_type', '=', request_type)])
        if keyword:
            domain.extend(
                ['|', ('request_name', 'ilike', keyword.strip()), ('request_number', 'ilike', keyword.strip())])
        if user_ids:
            domain.extend([('user_id', 'in', user_ids)])
        if not state == 'all':
            domain.extend([('state', '=', state)])

        return domain

    def get_sla_list(self, filter_conditions, limit=20, page=1):
        """
        @param filter_conditions:
        @param limit:
        @param page:

        @return: sla list of general request
        """
        domain = self._prepare_domain_for_sla_from_filter_conditions(filter_conditions)

        offset = limit * (page - 1)

        sla_list = self.env['deadline.log'].search(domain, limit=limit, offset=offset, order="recommend_date desc")
        total_record = self.env['deadline.log'].search(domain, count=True)

        data = []
        for rec in sla_list:
            res = rec.get_data_for_sla_list()
            data.append(res)

        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page
        }

    # for general: my request, department request
    def get_all_request_by_domain(self, domain):
        requests = self.env['request.request'].search(domain, order='deadline_date')
        return requests

    def get_percent(self, numerator, denominator):
        if not denominator:
            return 0.00
        return float_round(numerator * 100 / denominator, precision_digits=2)

    def get_rating_point(self, rating_progress_score, rating_attitude_score, rating_quality_score, turns_num):
        if not turns_num:
            return 0, 0, 0
        aver_rating_progress_score = float_round(rating_progress_score / turns_num, precision_digits=1)
        aver_rating_attitude_score = float_round(rating_attitude_score / turns_num, precision_digits=1)
        aver_rating_quality_score = float_round(rating_quality_score / turns_num, precision_digits=1)
        return {
            'aver_rating_progress_score': aver_rating_progress_score,
            'aver_rating_attitude_score': aver_rating_attitude_score,
            'aver_rating_quality_score': aver_rating_quality_score,
        }

    def get_rate_point_request(self, request):
        """
        :param request:
        :return:
        """
        rating_progress_score = 0.0
        rating_attitude_score = 0.0
        rating_quality_score = 0.0
        turns_num = 0
        if not request.done_rating_ids:
            return 0, 0, 0, 0
        for rating in request.done_rating_ids:
            rating_progress_score += rating.rating_progress_id.scores
            rating_attitude_score += rating.rating_attitude_id.scores
            rating_quality_score += rating.rating_quality_id.scores
            turns_num += 1
        return rating_progress_score, rating_attitude_score, rating_quality_score, turns_num

    def get_status_val(self):
        return {
            'started_ids': [],
            'started_urgency_ids': [],
            'started_normal_ids': [],
            'started_over_deadline_ids': [],
            'started_in_deadline_ids': [],
            'doing_ids': [],
            'doing_urgency_ids': [],
            'doing_normal_ids': [],
            'doing_over_deadline_ids': [],
            'doing_in_deadline_ids': [],
            'waiting_done_ids': [],
            'waiting_done_over_deadline_ids': [],
            'waiting_done_in_deadline_ids': [],
            'closed_ids': [],
            'closed_over_deadline_ids': [],
            'closed_in_deadline_ids': [],
            'refuse_done_ids': [],
            'refuse_done_urgency_ids': [],
            'refuse_done_normal_ids': [],
            'refuse_done_over_deadline_ids': [],
            'refuse_done_in_deadline_ids': [],
            'flag_cancel_ids': [],
            'flag_cancel_over_deadline_ids': [],
            'flag_cancel_in_deadline_ids': [],
            'flag_reject_ids': [],
            'flag_reject_over_deadline_ids': [],
            'flag_reject_in_deadline_ids': []
        }

    def add_request_to_status_dict(self, request, status_val):
        status = request.status
        if status == 'started' and not (request.type == 'cms' and not request.parent_id.id):
            status_val['started_ids'].append(request.id)
            if request.default_urgency == '2':
                status_val['started_urgency_ids'].append(request.id)
            else:
                status_val['started_normal_ids'].append(request.id)
            if request.deadline_date <= fields.datetime.now():
                status_val['started_over_deadline_ids'].append(request.id)
            elif request.deadline_date > fields.datetime.now():
                status_val['started_in_deadline_ids'].append(request.id)
        elif status == 'doing':
            status_val['doing_ids'].append(request.id)
            if request.default_urgency == '2':
                status_val['doing_urgency_ids'].append(request.id)
            else:
                status_val['doing_normal_ids'].append(request.id)
            if request.deadline_date <= fields.datetime.now():
                status_val['doing_over_deadline_ids'].append(request.id)
            elif request.deadline_date > fields.datetime.now():
                status_val['doing_in_deadline_ids'].append(request.id)
        elif status == 'waiting_done':
            status_val['waiting_done_ids'].append(request.id)
            if request.wait_done_datetime and request.deadline_date <= request.wait_done_datetime:
                status_val['waiting_done_over_deadline_ids'].append(request.id)
            elif not request.wait_done_datetime or request.deadline_date > request.wait_done_datetime:
                status_val['waiting_done_in_deadline_ids'].append(request.id)
        elif status == 'closed':
            status_val['closed_ids'].append(request.id)
            if request.wkf_request:
                if request.deadline_date <= request.actual_completion_date:
                    status_val['closed_over_deadline_ids'].append(request.id)
                elif request.deadline_date > request.actual_completion_date:
                    status_val['closed_in_deadline_ids'].append(request.id)
            else:
                if request.wait_done_datetime and request.deadline_date <= request.wait_done_datetime:
                    status_val['closed_over_deadline_ids'].append(request.id)
                elif not request.wait_done_datetime or request.deadline_date > request.wait_done_datetime:
                    status_val['closed_in_deadline_ids'].append(request.id)
        elif status == 'refuse_done':
            status_val['refuse_done_ids'].append(request.id)
            if request.default_urgency == '2':
                status_val['refuse_done_urgency_ids'].append(request.id)
            else:
                status_val['refuse_done_normal_ids'].append(request.id)
            if request.deadline_date <= fields.datetime.now():
                status_val['refuse_done_over_deadline_ids'].append(request.id)
            elif request.deadline_date > fields.datetime.now():
                status_val['refuse_done_in_deadline_ids'].append(request.id)
        elif status == 'flag_reject':
            status_val['flag_reject_ids'].append(request.id)
            if request.datetime_reject:
                if request.deadline_date <= request.datetime_reject:
                    status_val['flag_reject_over_deadline_ids'].append(request.id)
                else:
                    status_val['flag_reject_in_deadline_ids'].append(request.id)
            else:
                if request.date_moved:
                    if request.deadline_date <= request.date_moved:
                        status_val['flag_reject_over_deadline_ids'].append(request.id)
                    else:
                        status_val['flag_reject_in_deadline_ids'].append(request.id)
        elif status == 'flag_cancel':
            status_val['flag_cancel_ids'].append(request.id)
            if request.date_moved:
                if request.deadline_date <= request.date_moved:
                    status_val['flag_cancel_over_deadline_ids'].append(request.id)
                elif request.deadline_date > request.date_moved:
                    status_val['flag_cancel_in_deadline_ids'].append(request.id)

    def get_percent_by_state_dict(self, count_dict, total_request):
        started_count = count_dict.get('started_count', 0.0)
        doing_count = count_dict.get('doing_count', 0.0)
        waiting_done_count = count_dict.get('waiting_done_count', 0.0)
        closed_count = count_dict.get('closed_count', 0.0)
        refuse_done_count = count_dict.get('refuse_done_count', 0.0)
        cancel_count = count_dict.get('flag_cancel_count', 0.0)
        reject_count = count_dict.get('flag_reject_count', 0.0)

        started_percent = self.get_percent(started_count, total_request)
        doing_percent = self.get_percent(doing_count, total_request)
        waiting_done_percent = self.get_percent(waiting_done_count, total_request)
        refuse_done_percent = self.get_percent(refuse_done_count, total_request)
        cancel_percent = self.get_percent(cancel_count, total_request)
        reject_percent = self.get_percent(reject_count, total_request)
        closed_percent = self.get_percent(closed_count, total_request)
        if tools.float_compare(started_percent, 0, precision_digits=2) > 0 or \
                tools.float_compare(doing_percent, 0, precision_digits=2) > 0 or \
                tools.float_compare(waiting_done_percent, 0, precision_digits=2) > 0 or \
                tools.float_compare(refuse_done_percent, 0, precision_digits=2) > 0 or \
                tools.float_compare(cancel_percent, 0, precision_digits=2) > 0 or \
                tools.float_compare(reject_percent, 0, precision_digits=2) > 0:
            closed_percent = float_round(100 - (started_percent + doing_percent + waiting_done_percent + refuse_done_percent + cancel_percent + reject_percent), precision_digits=2)

        return {
            'started_percent': started_percent,
            'doing_percent': doing_percent,
            'waiting_done_percent': waiting_done_percent,
            'closed_percent': closed_percent,
            'refuse_done_percent': refuse_done_percent,
            'flag_cancel_percent': cancel_percent,
            'flag_reject_percent': reject_percent,
        }

    def get_style_by_status(self, state):
        state_style_list = self.env['access.info.screen'].get_states('request.request', 'detail_request')
        state_style_dict = dict((s['code'], s) for s in state_style_list)

        return state_style_dict.get(state, {})

    def build_request_count_data(self, requests):
        total_request = len(requests)
        status_val = self.get_status_val()
        total_rating_progress_score = 0.0
        total_rating_attitude_score = 0.0
        total_rating_quality_score = 0.0
        total_turns_num = 0
        all_rating_progress_config = self.env['request.rating.progress.config'].search([], order='scores desc')
        all_rating_attitude_config = self.env['request.rating.attitude.option'].search([], order='scores desc')
        all_rating_quality_config = self.env['request.rating.quality.option'].search([], order='scores desc')
        rating_detail = {'progress': [], 'attitude': [], 'quality': []}
        for rating in all_rating_progress_config:
            rating_detail['progress'].append({
                'name': rating.name,
                'code': rating.code,
                'scores': rating.scores,
                'count': len(requests.done_rating_ids.filtered(lambda r: r.rating_progress_id == rating)),
            })
        for rating in all_rating_attitude_config:
            rating_detail['attitude'].append({
                'name': rating.name,
                'code': rating.code,
                'scores': rating.scores,
                'icon': rating._get_icon_url(),
                'count': len(requests.done_rating_ids.filtered(lambda r: r.rating_attitude_id == rating)),
            })
        for rating in all_rating_quality_config:
            rating_detail['quality'].append({
                'name': rating.name,
                'code': rating.code,
                'scores': rating.scores,
                'count': len(requests.done_rating_ids.filtered(lambda r: r.rating_quality_id == rating)),
            })

        for request in requests:
            #   Tam thoi comment de danh gia xem xet lai yeu cau
            # if request.user_id.id != self.env.uid:
            #     continue
            rating_progress_score, rating_attitude_score, rating_quality_score, turns_num = \
                self.get_rate_point_request(request)
            total_rating_progress_score += rating_progress_score
            total_rating_attitude_score += rating_attitude_score
            total_rating_quality_score += rating_quality_score
            total_turns_num += turns_num
            self.add_request_to_status_dict(request, status_val)

        count_dict = {}
        for count_key in COUNT_BY_STATE_DICT.keys():
            count_dict[count_key] = len(status_val.get(COUNT_BY_STATE_DICT[count_key], []))

        percent_by_state_dict = self.get_percent_by_state_dict(count_dict, total_request)
        rating_point_dict = \
            self.get_rating_point(total_rating_progress_score, total_rating_attitude_score, total_rating_quality_score, total_turns_num)
        state_dict = {
            'started': u'Cần tiếp nhận',
            'doing': u'Đang thực hiện',
            'waiting_done': u'Chờ xác nhận',
            'closed': u'Hoàn thành',
            'refuse_done': u'Thực hiện lại',
            'flag_cancel': u'Hủy',
            'flag_reject': u'Từ chối',
        }
        res = {
            'rating': rating_point_dict,
            'rating_detail': rating_detail,
            'total_records': {
                'total_records': total_request,
                'ids': requests.ids
            },
            'state': {}
        }
        for state in state_dict.keys():
            res['state'][state] = {
                'name': state_dict[state],
                'total_records': count_dict.get('{}_count'.format(state), 0.0),
                'ids': status_val.get('{}_ids'.format(state)),
                'percent': percent_by_state_dict.get('{}_percent'.format(state), 0.0),
                'style': self.get_style_by_status(state),
            }
            res['state'][state]['line'] = {}
            if state in ('started', 'doing', 'refuse_done'):
                urgent = {
                    'string': 'Khẩn cấp',
                    'total_records': count_dict.get('{}_urgency_count'.format(state), 0.0),
                    'ids': status_val.get('{}_urgency_ids'.format(state)),
                    'style': {},
                },
                normal = {
                    'string': 'Bình thường',
                    'total_records': count_dict.get('{}_normal_count'.format(state), 0.0),
                    'ids': status_val.get('{}_normal_ids'.format(state)),
                    'style': {},
                }
                res['state'][state]['line'].update(urgent=urgent, normal=normal)
            if state in ('started', 'doing', 'refuse_done', 'waiting_done', 'closed', 'flag_reject', 'flag_cancel'):
                over_deadline = {
                        'string': 'Quá hạn',
                        'total_records': count_dict.get('{}_over_deadline_count'.format(state), 0.0),
                        'ids': status_val.get('{}_over_deadline_ids'.format(state)),
                        'style': {}
                    }
                in_deadline = {
                    'string': 'Chưa quá hạn',
                    'total_records': count_dict.get('{}_in_deadline_count'.format(state), 0.0),
                    'ids': status_val.get('{}_in_deadline_ids'.format(state)),
                    'style': {}
                }
                res['state'][state]['line'].update(over_deadline=over_deadline, in_deadline=in_deadline)
        return res

    def get_start_end_from_filter_date(self, filter_date):
        if not isinstance(filter_date, list) or not filter_date or len(filter_date) > 2:
            raise ValidationError("Định dạng thời gian không đúng")
        if len(filter_date) == 1:
            date = filter_date[0]
            start_local = date + ' 00:00:00'
            end_local = date + ' 23:59:59'
        else:
            start_local = filter_date[0] + ' 00:00:00'
            end_local = filter_date[1] + ' 23:59:59'
        start = self.env['request.utils'].change_local_datetime_to_utc(start_local)
        end = self.env['request.utils'].change_local_datetime_to_utc(end_local)
        return start, end

    # for my request
    def get_domain_my_request_from_filter_conditions(self, filter_conditions={}):
        """
        ex:
            filter_conditions: {
                "user_id": int #Người thực hiện,
                "time_range": str, thời gian muốn lọc công việc theo deadline_date,
                "project_id": int #Dự án,
                "period": str,
                "default_impact": string #Mức độ quan trọng/ Phân loại thông tin,
            }

        """
        # Check type params
        int_params = ['user_id', 'project_id']
        str_params = ['time_range', 'type', 'task_type', 'default_impact']
        array_params = ['deadline_date']
        for a in int_params:
            if a in filter_conditions:
                if not isinstance(filter_conditions[a], int):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu int!")% (a))
        for b in str_params:
            if b in filter_conditions:
                if not isinstance(filter_conditions[b], str):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu str!")% (b))
        for c in array_params:
            if c in filter_conditions:
                if not isinstance(filter_conditions[c], list):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu Array!")% (c))

        domain = ['&', ('is_leaf', '=', True), ('deadline_date', '!=', False)]
        # Ignore case draft cms
        domain = expression.AND([domain, ['|', ('type', '!=', 'cms'), ('parent_id', '!=', False)]])
        domain = expression.AND([domain, self.env['request.request']._get_domain_for_private_request()])

        # 9893 comment
        # if self.env.user.current_department_id:
        #     domain = expression.AND([domain, [('assign_department', '=', self.env.user.current_department_id.id)]])

        # user_id = filter_conditions.get('user_id', False)
        # if user_id and user_id != 0:
        #     domain = expression.AND([domain, [('user_id', '=', user_id)]])

        filter_date = filter_conditions.get('deadline_date', False)
        if filter_date:
            start_time, end_time = self.get_start_end_from_filter_date(filter_date)
            domain = expression.AND([domain, [('deadline_date', '>=', start_time), ('deadline_date', '<=', end_time)]])

        project_id = filter_conditions.get('project_id', False)
        if project_id and project_id != 0:
            domain = expression.AND([domain, [('project_management_id', '=', project_id)]])

        r_type = filter_conditions.get('type', False)
        if r_type:
            domain = expression.AND([domain, [('type', '=', r_type)]])

        default_impact = filter_conditions.get('default_impact', False)
        if default_impact and default_impact.strip() != '':
            domain = expression.AND([domain, [('default_impact', '=', default_impact.strip())]])

        task_type = filter_conditions.get('task_type', False)
        if task_type:
            if task_type == 'created':
                domain = expression.AND([domain, ['|',
                                                  '&', ('s_user_id', '=', self.env.user.id), ('s_user_id', '!=', False),
                                                  '&', ('create_uid', '=', self.env.user.id),
                                                  ('s_user_id', '=', False)]])
            elif task_type == 'received':
                domain = expression.AND([domain, [('user_id', '=', self.env.user.id), ('active_to_noti', '=', True)]])

        else:
            domain = expression.AND(
                [domain, ['|', '|', '&', ('user_id', '=', self.env.user.id), ('active_to_noti', '=', True),
                          '&', ('s_user_id', '=', self.env.user.id), ('s_user_id', '!=', False),
                          '&', ('create_uid', '=', self.env.user.id), ('s_user_id', '=', False)]])

        # domain = self.env["request.request"].add_department_rule(domain)
        domain = expression.AND([domain, [('status', 'in', (
        'started', 'doing', 'waiting_done', 'closed', 'refuse_done', 'flag_reject', 'flag_cancel'))]])
        return domain

    def get_start_end_by_request(self, requests):
        """
            cover for time_range = 'all'
            :param requests:
            :return:
        """
        if not requests:
            return False, False
        if not requests[0].deadline_date or not requests[-1].deadline_date:
            return False, False
        start = datetime.strftime(requests[0].deadline_date, DEFAULT_SERVER_DATETIME_FORMAT)
        end = datetime.strftime(requests[-1].deadline_date, DEFAULT_SERVER_DATETIME_FORMAT)
        return start, end

    def prepare_request_group_data_by_period(self, period_dict):
        """
        :param period_dict:
        :return:
        """
        pre_period_dict = {}
        for key in period_dict.keys():
            pre_period_dict[key] = {
                'started_count': len(period_dict[key]['started_ids']),
                'doing_count': len(period_dict[key]['doing_ids']),
                'waiting_done_count': len(period_dict[key]['waiting_done_ids']),
                'closed_count': len(period_dict[key]['closed_ids']),
                'refuse_done_count': len(period_dict[key]['refuse_done_ids']),
                'flag_cancel_count': len(period_dict[key]['flag_cancel_ids']),
                'flag_reject_count': len(period_dict[key]['flag_reject_ids'])
            }
        return pre_period_dict

    def build_my_request_group_data_by_period(self, requests, period_dict):
        result = {}
        for time in period_dict.keys():
            if not result.get(time, False):
                result[time] = self.get_status_val()
            for request in requests:
                deadline = datetime.strftime(request.deadline_date, DEFAULT_SERVER_DATETIME_FORMAT)
                if period_dict[time][0] <= deadline <= period_dict[time][1]:
                    self.add_request_to_status_dict(request, result[time])
                    # break #comment to show all period empty data
        result = self.prepare_request_group_data_by_period(result)
        return result

    def get_my_request_data(self, filter_conditions=None):
        """

        :param filter_conditions:
        :return:
        """
        if filter_conditions is None:
            filter_conditions = {}
        domain = self.get_domain_my_request_from_filter_conditions(filter_conditions=filter_conditions)
        requests = self.get_all_request_by_domain(domain)
        result = self.build_request_count_data(requests)
        return result

    def get_my_request_data_by_period(self, filter_conditions=None):
        """

        :param filter_conditions:
        :return:
        """
        if filter_conditions is None:
            filter_conditions = {}
        domain = self.get_domain_my_request_from_filter_conditions(filter_conditions=filter_conditions)
        requests = self.get_all_request_by_domain(domain)
        filter_date = filter_conditions.get('deadline_date', False)
        start_time = False
        end_time = False
        if filter_date:
            start_time, end_time = self.get_start_end_from_filter_date(filter_date)
        if not start_time or not end_time:
            return {}
        period = filter_conditions.get('period', False) or 'days'
        period_dict = self.get_data_from_time_period(start_time, end_time, period)
        result = self.build_my_request_group_data_by_period(requests, period_dict)
        return result

    # for department request
    def apply_department_rule(self):
        """

        @param domain:
        @return:
        """
        department_ids = []

        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            department_ids = [self.env.user.current_department_id.id] + self.env.user.current_department_id.child_ids.ids
            return department_ids

        elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            department_ids = self.env.user.current_department_id.ids
            return department_ids

        return department_ids

    def _prepare_domain_for_department_request_from_filter_conditions(self, filter_conditions):
        """
        @param filter_conditions:

        @return: domain to filter request by department
        """
        domain = [('is_leaf', '=', True), ('active_to_noti', '=', True)]

        department_ids = filter_conditions.get('department_ids', [])
        project_id = filter_conditions.get('project_id', False)

        if project_id:
            domain = expression.AND([domain, [('project_management_id', '=', project_id)]])
        if not department_ids:
            department_ids = self.apply_department_rule()
        # domain = expression.AND([domain, [('assign_department', 'in', department_ids)]])

        r_type = filter_conditions.get('type', False)
        if r_type:
            domain = expression.AND([domain, [('type', '=', r_type)]])

        default_impact = filter_conditions.get('default_impact', False)
        if default_impact and default_impact.strip() != '':
            domain = expression.AND([domain, [('default_impact', '=', default_impact.strip())]])

        task_type = filter_conditions.get('task_type', False)
        if task_type:
            if task_type == 'created':
                domain = expression.AND([domain, ['|',
                                                  '&', ('partner_department_id', 'in', department_ids),
                                                  ('partner_department_id', '!=', False),
                                                  '&', ('author_department_id', 'in', department_ids),
                                                  ('partner_department_id', '=', False)]])
            elif task_type == 'received':
                domain = expression.AND([domain, [('assign_department', 'in', department_ids)]])
        else:
            domain = expression.AND([domain, ['|', '|', ('assign_department', 'in', department_ids),
                                              '&', ('partner_department_id', 'in', department_ids),
                                              ('partner_department_id', '!=', False),
                                              '&', ('author_department_id', 'in', department_ids),
                                              ('partner_department_id', '=', False)]])

        filter_date = filter_conditions.get('deadline_date', False)
        if filter_date:
            start_time, end_time = self.get_start_end_from_filter_date(filter_date)
            domain = expression.AND([domain, [('deadline_date', '>=', start_time), ('deadline_date', '<=', end_time)]])
        return domain

    def get_user_group_by_department(self, department_list=False):
        """

        @param department_list:
        @return:
        """
        if not department_list:
            department_ids = self.apply_department_rule()
        else:
            if isinstance(department_list, int):
                department_ids = [department_list]
            else:
                department_ids = department_list
        allow_users = self.env['bas.group.department'].search([('department_id', 'in', department_ids)]).mapped('user_id').ids
        user_department_list = self.env['res.users'].search([('id', 'in', allow_users)]).ids

        return user_department_list

    # def filter_chart_data_by_request_count(self, data):
    #     """
    #
    #     @param data:
    #     @return:
    #     """
    #     list_record_count = []
    #     data_group_by_request_count = {}
    #     for record in data:
    #         request_count = sum(rec for rec in record['data'].values()) if record['data'].values() else 0
    #
    #         list_record_count.append(request_count)
    #
    #         if request_count not in data_group_by_request_count.keys():
    #             data_group_by_request_count[request_count] = []
    #         data_group_by_request_count[request_count].append(record)
    #
    #     list_record_count.sort(reverse=True)
    #
    #     list_record_sort = []
    #     for value in list_record_count:
    #         data_sort = data_group_by_request_count[value]
    #         for item in data_sort:
    #             list_record_sort.append(item)
    #
    #     return list_record_sort

    def get_data_for_filter_request_by_user(self, requests, department_ids):
        """

        @param requests:
        @param department_ids:
        @return:
        """
        request_dict = {}

        user_department_list = self.get_user_group_by_department(department_ids)
        for request in requests:
            user_id = request.user_id
            # if not user_id:
            #     continue
            # if not department_ids:
            # if user_id.id not in user_department_list:
            #     continue

            if not request_dict.get(user_id, False):
                request_dict[user_id] = self.get_status_val()

            self.add_request_to_status_dict(request, request_dict[user_id])

        user_department_list_object = self.env['res.users'].browse(user_department_list)
        for user in user_department_list_object:
            if request_dict.get(user, False):
                continue
            request_dict[user] = self.get_status_val()

        res_no_asign = []
        res = []
        for key in request_dict.keys():
            data = {}
            data['id'] = key.id or 0
            data['name'] = key.name or 'Chưa giao'
            val = {
                'started_count': len(request_dict[key]['started_ids']),
                'doing_count': len(request_dict[key]['doing_ids']),
                'waiting_done_count': len(request_dict[key]['waiting_done_ids']),
                'closed_count': len(request_dict[key]['closed_ids']),
                'refuse_done_count': len(request_dict[key]['refuse_done_ids']),
                'flag_cancel_count': len(request_dict[key]['flag_cancel_ids']),
                'flag_reject_count': len(request_dict[key]['flag_reject_ids'])
            }
            data['data'] = val
            data['total_records'] = sum([value for value in val.values()])
            if data['id'] == 0:
                res_no_asign.append(data)
            else:
                res.append(data)
        res_sort = sorted(res, key=lambda x: x['total_records'], reverse=True)
        res_no_asign.extend(res_sort)
        # res = self.filter_chart_data_by_request_count(res)
        return res_no_asign

    def get_data_for_request_by_department(self, filter_conditions):
        """
        @param filter_conditions:

        @return: return data for request department tab in general statistic screen
        """
        domain = self._prepare_domain_for_department_request_from_filter_conditions(filter_conditions)
        requests = self.env['request.request'].search(domain)
        res = self.build_request_count_data(requests)

        department_ids = filter_conditions.get('department_ids', [])
        if not department_ids:
            department_ids = self.apply_department_rule()

        chart_data = self.get_data_for_filter_request_by_user(requests, department_ids)

        res.update(request_by_user_data=chart_data)

        return res

# tạo 1 API phân quyền tab_menu lấy theo cấu hình
    def view_permission_dashboard(self, ):
        fields = self.get_dashboard_detail_view_elements(view_type='web')
        return {
            'fields': fields
        }