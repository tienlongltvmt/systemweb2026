from datetime import datetime
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.osv import expression
from odoo.exceptions import ValidationError
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT

DEFAULT_DOMAIN = [('rate_type', '=', 'personal')]

ROMAN_NUMERAL_DICT = {
    "1": "I",
    "2": "II",
    "3": "III",
    "4": "IV"
}

REQUEST_TYPE_DICT = {
    'cms': 'Hồ sơ',
    'task': 'Giao việc',
    'service_desk': 'Dịch vụ hỗ trợ'
}


class RequestRatingReport(models.AbstractModel):
    _name = 'request.rating.report'
    _description = 'Rating Report'

    def _get_published_model_action(self):
        published_model_action = super(RequestRatingReport, self)._get_published_model_action()
        published_model_action.extend([
            'get_data_for_whole_groups', #1
            'get_data_for_org_level4_department', #2
            'get_data_for_login_department', #3
            'get_data_for_request_type_of_department', #4
            'get_data_for_chart_cycle_request_type_of_department', #4
            'get_detail_rating_report_by_user', #5
            'get_data_for_chart_cycle_rating_report_by_user', #5
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRatingReport, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_data_for_whole_groups': ['ai_request_rating_report.res_permissions_report_rating_group'],
            'get_data_for_org_level4_department': ['ai_request_rating_report.res_permissions_report_rating_region'],
            'get_data_for_request_type_of_department': ['ai_request_rating_report.res_permissions_report_rating_department'],
            'get_detail_rating_report_by_user': ['ai_request_rating_report.res_permissions_report_rating_personal'],
            'get_data_for_login_department': ['ai_request_rating_report.res_permissions_report_rating_department'],
            'get_data_for_chart_cycle_request_type_of_department': ['ai_request_rating_report.res_permissions_report_rating_department'],
            'get_data_for_chart_cycle_rating_report_by_user': ['ai_request_rating_report.res_permissions_report_rating_personal'],

        })
        return published_action_permissions

    # common function
    def convert_date(self, date):
        """

        @param date:
        @return:
        """
        date = self.env['request.utils'].change_local_datetime_to_utc(str(date))
        date = datetime.strptime(date, DEFAULT_SERVER_DATETIME_FORMAT)
        return date

    def get_start_end_date_from_filter_date(self, date):
        date_from = date[0] if date else False
        date_to = date[1] if len(date)>1 else False

        if date_from:
            date_from = datetime.strptime(date_from, DEFAULT_SERVER_DATE_FORMAT)
            date_from = self.convert_date(date_from)

        if date_to:
            date_to = datetime.strptime(date_to, DEFAULT_SERVER_DATE_FORMAT) + relativedelta(days=1, seconds=-1)
            date_to = self.convert_date(date_to)
        return date_from, date_to

    def convert_filter_date(self, date):
        """

        @param date:
        @return: a domain filter rating datetime from filter condition
        """

        domain = []

        date_from, date_to = self.get_start_end_date_from_filter_date(date)

        if date_from:
            domain.extend([('rating_datetime', '>=', date_from)])

        if date_to:
            domain.extend([('rating_datetime', '<=', date_to)])
        return domain

    def get_rating_average_point(self, records):
        """

        @param records:
        @return: rating average point dict from rating_ids
        """
        if not records:
            return {
                "request_count": 0.0,
                "rating_attitude_point": 0.0,
                "rating_progress_point": 0.0,
                "rating_quality_point": 0.0,
                "avg_total_point": 0.0
            }

        total_quality_point = 0.0
        total_attitude_point = 0.0
        total_progress_point = 0.0
        total_quality_record = 0.0
        request_count = 0
        list_request = []
        for record in records:
            total_attitude_point += record.rating_attitude_id.scores
            total_progress_point += record.rating_progress_id.scores

            score = record.rating_quality_id.scores
            if score != 0:
                total_quality_point += score
                total_quality_record += 1
            if record.request_id not in list_request:
                request_count += 1
                list_request.append(record.request_id)

        avg_quality_point = round((total_quality_point / total_quality_record), 1) if total_quality_record else 0.0
        avg_attitude_point = round((total_attitude_point / len(records)), 1) if records else 0.0
        avg_progress_point = round((total_progress_point / len(records)), 1) if records else 0.0
        request_type = records[0].request_id.type
        if request_type != 'cms':
            avg_total_point = round((avg_quality_point + avg_attitude_point + avg_progress_point) / 3, 1)
        else:
            avg_total_point = round((avg_quality_point + avg_attitude_point + avg_progress_point) / 2, 1)

        return {
            "request_count": request_count,
            "rating_attitude_point": avg_attitude_point,
            "rating_progress_point": avg_progress_point,
            "rating_quality_point": avg_quality_point,
            "avg_total_point": avg_total_point
        }

    def _check_user_access_permission(self, report_type, user_department):
        """

        @param report_type:
        @param user_department:
        @return:
        """
        user = self.env.user
        if not user_department:
            if report_type == 'whole_groups':
                return user.has_permission("ai_request_rating_report.res_permissions_report_rating_group")
            elif report_type == 'org_level_4_department':
                return user.has_permission("ai_request_rating_report.res_permissions_report_rating_region")
            return False
        else:
            permission_user = user.has_permission("ai_request_rating_report.res_permissions_report_rating_department")
            if report_type is not None:
                permission_user |= user.has_permission("sz_user_roles.res_permissions_general_general")

            return permission_user

    def check_user_permission(self, report_type=None, user_department=False):
        """
        Check permission of access user
        @param report_type:
        @param user_department:
        @return:
        """
        valid_user = self._check_user_access_permission(report_type, user_department)
        if not valid_user:
            raise ValidationError("Người dùng không có quyền xem báo cáo đánh giá!")

    # functions get data for general data
    def build_general_data(self, rating_ids):
        """

        @param rating_ids:
        @return: data of total requests and rating average point
        """
        general_data = self.get_rating_average_point(rating_ids)
        return general_data

    # whole corporation report
    def get_whole_corporation_all_org_level4(self):
        departments = self.env['hr.department'].search([('org_level', '=', 4)])
        return departments

    def _prepare_domain_whole_corporation_from_filter_condition(self, filter_conditions={}):
        """

        :param filter_conditions:
        :return:
        """
        # Check type params
        int_params = ['request_type_id']
        str_params = ['type']
        array_params = ['department_ids']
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

        domain = DEFAULT_DOMAIN
        request_type = filter_conditions.get('request_type', False)
        filter_date = filter_conditions.get('filter_date', False)
        department_ids = filter_conditions.get('department_ids', False)
        request_type_id = filter_conditions.get('request_type_id', False)

        if request_type:
            domain = expression.AND([domain, [('request_id.type', '=', request_type)]])

        if not department_ids:
            department_ids = self.get_whole_corporation_all_org_level4().ids
        department_ids = self.get_department_list_from_filter(department_ids)
        domain = expression.AND([domain, [('request_id.assign_department', 'in', department_ids)]])

        if request_type_id:
            domain = expression.AND([domain, [('request_id.type_id', '=', request_type_id)]])

        if filter_date:
            date_domain = self.convert_filter_date(filter_date)
            domain = expression.AND([domain, date_domain])

        return domain

    def _filter_rating_ids_for_whole_groups(self, filter_conditions):
        """

        @param filter_date:
        @param department_ids:
        @return:
        """
        self.check_user_permission(report_type='whole_groups')
        domain = self._prepare_domain_whole_corporation_from_filter_condition(filter_conditions)
        rating_ids = self._filter_records_for_whole_groups(domain)
        return rating_ids

    def get_data_for_whole_groups(self, filter_conditions):
        """
        @param department_ids:
        @param filter_date:

        @return: data for general report of the whole corporation
        """
        rating_ids = self._filter_rating_ids_for_whole_groups(filter_conditions)
        general_data = self.build_general_data(rating_ids)
        chart_data = self.build_data_for_chart_whole_groups(rating_ids)
        total_records = len(chart_data)

        return {
            'general_data': general_data,
            'chart_data': chart_data,
            'total_records': total_records
        }

    def _filter_records_for_whole_groups(self, domain):
        """

        @param domain:
        @param department_ids:
        @return:
        """
        rating_ids = self.env['request.rating'].search(domain)
        return rating_ids

    def get_department_list_from_filter(self, department_list):
        """

        @param department_list:
        @return:
        """
        domain = []

        domain.extend([('id', 'child_of', department_list)])
        department_ids = self.env['hr.department'].search(domain).ids

        return department_ids

    def build_data_for_chart_whole_groups(self, rating_ids):
        """

        @param rating_ids:
        @return: data for chart group by department
        """
        org_level_4_obj = self.env['hr.department']
        department_rating_dict = {}
        department_rating_list = []
        for rating in rating_ids:
            org_level_4 = rating.request_id.assign_department.org_level_4
            org_level_4_obj |= org_level_4
            if not department_rating_dict.get(org_level_4, False):
                department_rating_dict[org_level_4] = self.env['request.rating']
            department_rating_dict[org_level_4] |= rating

        for department in org_level_4_obj.sorted(key=lambda r: r.code):
            average_point = self.get_rating_average_point(department_rating_dict[department])
            item = {
                'department_id': department.id,
                'department_name': department.name,
                'department_code': department.code,
                'request_count': average_point['request_count'],
                'avg_attitude_point': average_point['rating_attitude_point'],
                'avg_progress_point': average_point['rating_progress_point'],
                'avg_quality_point': average_point['rating_quality_point']
            }
            department_rating_list.append(item)
        return department_rating_list

    # Tổng hợp ban/vùng/khối
    def _prepare_domain_for_org_level4_department_from_filter_condition(self, filter_conditions={}):
        """

        :param filter_conditions:
        :return:
        """
        # Check type params
        int_params = ['request_type_id', 'department_id']
        str_params = ['type']
        for a in int_params:
            if a in filter_conditions:
                if not isinstance(filter_conditions[a], int):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu int!") % (a))
        for b in str_params:
            if b in filter_conditions:
                if not isinstance(filter_conditions[b], str):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu str!") % (b))

        domain = DEFAULT_DOMAIN
        request_type = filter_conditions.get('request_type', False)
        filter_date = filter_conditions.get('filter_date', False)
        department_id = filter_conditions.get('department_id', False)
        request_type_id = filter_conditions.get('request_type_id', False)

        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        department = self.env['hr.department'].browse(department_id)
        if not department:
            raise ValidationError("Không tìm thấy phòng ban tương ứng!")

        if department.org_level != 4:
            raise ValidationError("Phòng ban chọn không phải là phòng ban cấp 4!")

        if request_type:
            domain = expression.AND([domain, [('request_id.type', '=', request_type)]])

        if department_id:
            department_ids = self.get_department_list_from_filter([department_id])
            domain = expression.AND([domain, [('request_id.assign_department', 'in', department_ids)]])

        if request_type_id:
            domain = expression.AND([domain, [('request_id.type_id', '=', request_type_id)]])

        if filter_date:
            date_domain = self.convert_filter_date(filter_date)
            domain = expression.AND([domain, date_domain])

        return domain

    def _filter_records_by_org_level4_department(self, domain):
        """

        @param domain:
        @param department_id:
        @return:
        """
        rating_ids = self.env['request.rating'].search(domain)
        return rating_ids

    # org level 4 department report
    def _filter_rating_ids_for_org_level4_department(self, filter_conditions):
        """

        @param filter_date:
        @param department_id:
        @return:
        """
        self.check_user_permission(report_type='org_level_4_department')
        domain = self._prepare_domain_for_org_level4_department_from_filter_condition(filter_conditions)
        rating_ids = self._filter_records_by_org_level4_department(domain)
        return rating_ids

    def build_data_for_chart_org_level4(self, rating_ids, department_id):
        """

        @param rating_ids:
        @return: data for chart group by department
        """
        department = self.env['hr.department'].browse(department_id)
        org_level_4_list = []
        org_level_5_list = []
        assign_department_org_level_4_obj = self.env['request.rating']
        org_level_5_departments = department.child_ids.sorted(key=lambda r: r.code)
        org_level_5_child_department_dict = dict((org_level_5_department, org_level_5_department._get_all_childs().ids) for org_level_5_department in org_level_5_departments)
        org_level_5_department_rating_dict = {}
        for rating in rating_ids:
            assign_department = rating.request_id.assign_department.id
            if assign_department == department_id:
                assign_department_org_level_4_obj |= rating
            else:
                for org_level_5_department in org_level_5_departments:
                    if not org_level_5_department_rating_dict.get(org_level_5_department, False):
                        org_level_5_department_rating_dict[org_level_5_department] = self.env['request.rating']
                    if assign_department in org_level_5_child_department_dict[org_level_5_department]:
                        org_level_5_department_rating_dict[org_level_5_department] |= rating

        # calculate for org_lever 4
        average_point = self.get_rating_average_point(assign_department_org_level_4_obj)
        item = {
            'org_level': 4,
            'department_id': department.id,
            'department_name': department.name,
            'department_code': department.code,
            'request_count': average_point['request_count'],
            'avg_attitude_point': average_point['rating_attitude_point'],
            'avg_progress_point': average_point['rating_progress_point'],
            'avg_quality_point': average_point['rating_quality_point']
        }
        org_level_4_list.append(item)

        # calculate for org_lever 5
        for department_org_5 in org_level_5_departments:
            if not org_level_5_department_rating_dict.get(department_org_5, False):
                continue
            average_point = self.get_rating_average_point(org_level_5_department_rating_dict[department_org_5])
            item = {
                'org_level': 5,
                'department_id': department_org_5.id,
                'department_name': department_org_5.name,
                'department_code': department_org_5.code,
                'request_count': average_point['request_count'],
                'avg_attitude_point': average_point['rating_attitude_point'],
                'avg_progress_point': average_point['rating_progress_point'],
                'avg_quality_point': average_point['rating_quality_point']
            }
            org_level_5_list.append(item)

        chart_list = org_level_4_list + org_level_5_list
        return chart_list

    def get_data_for_org_level4_department(self, filter_conditions):
        """
        @param department_id:
        @param filter_date:

        @return: data for general report of the org level 4 department
        """
        department_id = filter_conditions.get('department_id', False)
        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        rating_ids = self._filter_rating_ids_for_org_level4_department(filter_conditions)
        general_data = self.build_general_data(rating_ids)
        chart_data = self.build_data_for_chart_org_level4(rating_ids, department_id)
        total_records = len(chart_data)
        return {
            'general_data': general_data,
            'chart_data': chart_data,
            'total_records': total_records
        }

    #Báo cáo tổng hợp đơn vị
    def _prepare_domain_for_login_department_from_filter_condition(self, filter_conditions):
        # Check type params
        int_params = ['service_id', 'department_id']
        str_params = ['type']
        array_params = ['request_type_id']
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

        domain = DEFAULT_DOMAIN
        request_type = filter_conditions.get('request_type', False)
        filter_date = filter_conditions.get('filter_date', False)
        department_id = filter_conditions.get('department_id', False)

        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        department = self.env['hr.department'].browse(department_id)
        if not department:
            raise ValidationError("Không tìm thấy phòng ban tương ứng!")

        if request_type:
            domain = expression.AND([domain, [('request_id.type', '=', request_type)]])

        department_ids = self.get_department_list_from_filter([department_id])
        domain = expression.AND([domain, [('request_id.assign_department', 'in', department_ids)]])

        if filter_date:
            date_domain = self.convert_filter_date(filter_date)
            domain = expression.AND([domain, date_domain])

        return domain

    def _filter_rating_ids_for_login_department(self, filter_conditions):
        domain = self._prepare_domain_for_login_department_from_filter_condition(filter_conditions)
        rating_ids = self.env['request.rating'].search(domain)
        return rating_ids

    def build_data_for_login_department_chart(self, rating_ids, department_id):
        """

        @param rating_ids:
        @return: data for chart group by department
        """
        department = self.env['hr.department'].browse(department_id)
        selected_departments_list = []
        lower_level_departments_list = []
        selected_departments_obj = self.env['request.rating']
        lower_level_departments = department.child_ids.sorted(key=lambda r: r.code)
        lower_level_departments_dict = dict((lower_level_department, lower_level_department._get_all_childs().ids) for lower_level_department in lower_level_departments)
        lower_level_departments_rating_dict = {}
        for rating in rating_ids:
            assign_department = rating.request_id.assign_department.id
            if assign_department == department_id:
                selected_departments_obj |= rating
            else:
                for lower_level_department in lower_level_departments:
                    if not lower_level_departments_rating_dict.get(lower_level_department, False):
                        lower_level_departments_rating_dict[lower_level_department] = self.env['request.rating']
                    if assign_department in lower_level_departments_dict[lower_level_department]:
                        lower_level_departments_rating_dict[lower_level_department] |= rating

        # calculate for selected_departments
        average_point = self.get_rating_average_point(selected_departments_obj)
        item = {
            'org_level': department.org_level,
            'department_id': department.id,
            'department_name': department.name,
            'department_code': department.code,
            'request_count': average_point['request_count'],
            'avg_attitude_point': average_point['rating_attitude_point'],
            'avg_progress_point': average_point['rating_progress_point'],
            'avg_quality_point': average_point['rating_quality_point']
        }
        selected_departments_list.append(item)

        # calculate for lower level departments
        for lower_level_department in lower_level_departments:
            if not lower_level_departments_rating_dict.get(lower_level_department, False):
                continue
            average_point = self.get_rating_average_point(lower_level_departments_rating_dict[lower_level_department])
            item = {
                'org_level': lower_level_department.org_level,
                'department_id': lower_level_department.id,
                'department_name': lower_level_department.name,
                'department_code': lower_level_department.code,
                'request_count': average_point['request_count'],
                'avg_attitude_point': average_point['rating_attitude_point'],
                'avg_progress_point': average_point['rating_progress_point'],
                'avg_quality_point': average_point['rating_quality_point']
            }
            lower_level_departments_list.append(item)

        chart_list = selected_departments_list + lower_level_departments_list
        return chart_list

    def get_data_for_login_department(self, filter_conditions):
        """

        :param filter_conditions:
        :return:
        """
        department_id = filter_conditions.get('department_id', False)
        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        rating_ids = self._filter_rating_ids_for_login_department(filter_conditions)
        general_data = self.build_general_data(rating_ids)
        chart_data = self.build_data_for_login_department_chart(rating_ids, department_id)
        return {
            'general_data': general_data,
            'chart_data': chart_data
        }

    # BC theo chủ đề đơn vị
    def _prepare_domain_request_type_of_department_from_filter_condition(self, filter_conditions):
        # Check type params
        int_params = ['service_id', 'department_id']
        str_params = ['type']
        array_params = ['request_type_id']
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

        domain = DEFAULT_DOMAIN
        request_type = filter_conditions.get('request_type', False)
        filter_date = filter_conditions.get('filter_date', False)
        department_id = filter_conditions.get('department_id', False)
        service_id = filter_conditions.get('service_id', False)
        request_type_id = filter_conditions.get('request_type_id', False)
        key_topic = filter_conditions.get('key_topic', False)

        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        department = self.env['hr.department'].browse(department_id)
        if not department:
            raise ValidationError("Không tìm thấy phòng ban tương ứng!")

        if request_type:
            domain = expression.AND([domain, [('request_id.type', '=', request_type)]])

        department_ids = self.get_department_list_from_filter([department_id])
        domain = expression.AND([domain, [('request_id.assign_department', 'in', department_ids)]])

        if service_id:
            domain = expression.AND([domain, [('request_id.service_id', '=', service_id)]])

        # allow search in multi request type
        # change request_type_id to list request type
        if request_type_id:
            domain = expression.AND([domain, [('request_id.type_id', 'in', request_type_id)]])

        if key_topic:
            domain = expression.AND([domain, [('request_id.type_id.key_topic', '=', True)]])

        if filter_date:
            date_domain = self.convert_filter_date(filter_date)
            domain = expression.AND([domain, date_domain])

        return domain

    def _filter_rating_ids_request_type_of_department(self, filter_conditions):
        domain = self._prepare_domain_request_type_of_department_from_filter_condition(filter_conditions)
        rating_ids = self.env['request.rating'].search(domain)
        return rating_ids

    def build_data_for_chart_request_type(self, rating_ids):
        request_type_rating_data = []
        request_type_rating_dict = {}
        request_type_objs = self.env['request.type']
        for rating in rating_ids:
            request_type = rating.request_id.type_id
            request_type_objs |= request_type
            if not request_type_rating_dict.get(request_type, False):
                request_type_rating_dict[request_type] = self.env['request.rating']
            request_type_rating_dict[request_type] |= rating
        for request_type in request_type_objs.sorted(key=lambda r: r.name):
            if request_type_rating_dict.get(request_type):
                average_point = self.get_rating_average_point(request_type_rating_dict[request_type])
                item = {
                    'request_type_id': request_type.id,
                    'request_type_name': request_type.name,
                    'request_type_code': request_type.code,
                    'request_count': average_point['request_count'],
                    'avg_attitude_point': average_point['rating_attitude_point'],
                    'avg_progress_point': average_point['rating_progress_point'],
                    'avg_quality_point': average_point['rating_quality_point'],
                    'avg_total_point': average_point['avg_total_point'],
                }
                request_type_rating_data.append(item)
        return request_type_rating_data

    def build_data_for_chart_user(self, rating_ids):
        user_rating_data = []
        user_rating_dict = {}
        user_objs = self.env['res.users']
        for rating in rating_ids:
            user = rating.request_id.user_id
            user_objs |= user
            if not user_rating_dict.get(user, False):
                user_rating_dict[user] = self.env['request.rating']
            user_rating_dict[user] |= rating
        for user_id in user_objs.sorted(key=lambda r: r.name):
            if user_rating_dict.get(user_id):
                average_point = self.get_rating_average_point(user_rating_dict[user_id])
                item = {
                    'user_id': user_id.id,
                    'user_name': user_id.name,
                    'request_count': average_point['request_count'],
                    'avg_attitude_point': average_point['rating_attitude_point'],
                    'avg_progress_point': average_point['rating_progress_point'],
                    'avg_quality_point': average_point['rating_quality_point'],
                    'avg_total_point': average_point['avg_total_point'],
                }
                user_rating_data.append(item)
        return user_rating_data

    def get_data_for_request_type_of_department(self, filter_conditions):
        department_id = filter_conditions.get('department_id', False)
        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        rating_ids = self._filter_rating_ids_request_type_of_department(filter_conditions)
        general_data = self.build_general_data(rating_ids)
        chart_data_request_type = self.build_data_for_chart_request_type(rating_ids)
        chart_data_user = self.build_data_for_chart_user(rating_ids)
        total_records = len(chart_data_request_type)
        return {
            'general_data': general_data,
            'chart_data_request_type': chart_data_request_type,
            'chart_data_user': chart_data_user,
            'total_records': total_records
        }

    def get_start_end_range(self, start, end, rating_ids):
        if not rating_ids:
            return start, end
        rating_ids_sort = rating_ids.sorted(key=lambda r: r.rating_datetime)
        if not start:
            start = rating_ids_sort[0].rating_datetime
        if not end:
            end = rating_ids_sort[-1].rating_datetime
        return start, end

    def build_data_chart_cycle(self, rating_ids, date_from, date_to, period):
        cycle_rating_data = []
        if not rating_ids:
            return cycle_rating_data

        period_dict = self.env['request.utils'].get_data_from_time_period(date_from, date_to, period)
        cycle_rating_dict = {}
        for time in period_dict.keys():
            if not cycle_rating_dict.get(time, False):
                cycle_rating_dict[time] = self.env['request.rating']
            for rating in rating_ids:
                rating_datetime = datetime.strftime(rating.rating_datetime, DEFAULT_SERVER_DATETIME_FORMAT)
                if period_dict[time][0] <= rating_datetime <= period_dict[time][1]:
                    cycle_rating_dict[time] |= rating

        for time in cycle_rating_dict.keys():
            average_point = self.get_rating_average_point(cycle_rating_dict[time])
            item = {
                'range': time,
                'avg_attitude_point': average_point['rating_attitude_point'],
                'avg_progress_point': average_point['rating_progress_point'],
                'avg_quality_point': average_point['rating_quality_point']
            }
            cycle_rating_data.append(item)

        return cycle_rating_data

    def get_data_for_chart_cycle_request_type_of_department(self, filter_conditions):
        department_id = filter_conditions.get('department_id', False)
        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        filter_date = filter_conditions.get('filter_date', [])

        period = filter_conditions.get('period', False) or 'months'

        rating_ids = self._filter_rating_ids_request_type_of_department(filter_conditions)

        date_from, date_to = self.get_start_end_date_from_filter_date(filter_date)

        if not date_from or not date_to:
            date_from, date_to = self.get_start_end_range(date_from, date_to, rating_ids)

        if not date_from or not date_to:
            return {
                'data': []
            }
        date_from = datetime.strftime(date_from, DEFAULT_SERVER_DATETIME_FORMAT)
        date_to = datetime.strftime(date_to, DEFAULT_SERVER_DATETIME_FORMAT)
        chart_data_cycle = self.build_data_chart_cycle(rating_ids, date_from, date_to, period)

        return {
            'data': chart_data_cycle
        }

    # Chi tiết theo cá nhân
    def _prepare_domain_rating_ids_by_user_from_filter_condition(self, filter_conditions):
        # Check type params
        int_params = ['department_id', 'user_id']
        str_params = ['request_type']
        for a in int_params:
            if a in filter_conditions:
                if not isinstance(filter_conditions[a], int):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu int!") % (a))
        for b in str_params:
            if b in filter_conditions:
                if not isinstance(filter_conditions[b], str):
                    raise ValidationError(_("Tham số %s truyền vào phải là kiểu str!") % (b))

        domain = DEFAULT_DOMAIN
        request_type = filter_conditions.get('request_type', False)
        filter_date = filter_conditions.get('filter_date', False)
        department_id = filter_conditions.get('department_id', False)
        user_id = filter_conditions.get('user_id', False)
        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))
        if not user_id:
            raise ValidationError(_("Bạn chưa chọn nhân sự!"))

        department = self.env['hr.department'].browse(department_id)
        if not department:
            raise ValidationError("Không tìm thấy phòng ban tương ứng!")
        domain_dep_emp = department._get_data_domain_dep_emp()
        if department_id not in domain_dep_emp:
            raise ValidationError("Không được phép xem thông tin nhân viên của phòng ban này!")
        else:
            if user_id not in domain_dep_emp[department_id]:
                raise ValidationError("Không được phép xem thông tin của nhân viên này!")

        if request_type:
            domain = expression.AND([domain, [('request_id.type', '=', request_type)]])

        # department_ids = self.get_department_list_from_filter([department_id])
        department_ids = [department_id]
        domain = expression.AND([domain, [('request_id.assign_department', 'in', department_ids)]])

        if user_id:
            domain = expression.AND([domain, [('request_id.user_id', '=', user_id)]])

        if filter_date:
            date_domain = self.convert_filter_date(filter_date)
            domain = expression.AND([domain, date_domain])
        return domain

    def _filter_rating_ids_by_user(self, filter_conditions):
        self.check_user_permission(report_type='user_detail', user_department=True)
        domain = self._prepare_domain_rating_ids_by_user_from_filter_condition(filter_conditions)
        rating_ids = self.env['request.rating'].search(domain)
        return rating_ids

    def build_data_for_table_rating_ids_by_user(self, rating_ids):
        data = []
        for rating in rating_ids.sorted(key=lambda r: r.request_id):
            request_id = rating.request_id
            value = {
                'request_code': request_id.name,
                'request_name': request_id.name_request or '',
                'request_type': request_id.type_id.name,
                'assign_department': request_id.assign_department.name,
                'actual_completion_date': request_id.actual_completion_date,
                'rating_datetime': rating.rating_datetime,
                'reviewer_id': rating.reviewer_id.name,
                'rating_progress': rating.rating_progress_id.scores,
                'rating_attitude': rating.rating_attitude_id.scores,
                'rating_quality': rating.rating_quality_id.scores,
                'rating_attitude_comment': rating.rating_attitude_comment or '',
                'rating_quality_comment': rating.rating_quality_comment or '',
            }
            data.append(value)
        return data

    def get_detail_rating_report_by_user(self, filter_conditions):
        rating_ids = self._filter_rating_ids_by_user(filter_conditions)
        general_data = self.build_general_data(rating_ids)
        data_table = self.build_data_for_table_rating_ids_by_user(rating_ids)
        total_records = len(data_table)
        return {
            'general_data': general_data,
            'data_table': data_table,
            'total_records': total_records
        }

    def get_data_for_chart_cycle_rating_report_by_user(self, filter_conditions):
        department_id = filter_conditions.get('department_id', False)
        if not department_id:
            raise ValidationError(_("Bạn chưa chọn phòng ban!"))

        filter_date = filter_conditions.get('filter_date', [])

        period = filter_conditions.get('period', False) or 'months'

        rating_ids = self._filter_rating_ids_by_user(filter_conditions)

        date_from, date_to = self.get_start_end_date_from_filter_date(filter_date)

        if not date_from or not date_to:
            date_from, date_to = self.get_start_end_range(date_from, date_to, rating_ids)

        if not date_from or not date_to:
            return {
                'data': []
            }
        date_from = datetime.strftime(date_from, DEFAULT_SERVER_DATETIME_FORMAT)
        date_to = datetime.strftime(date_to, DEFAULT_SERVER_DATETIME_FORMAT)
        chart_data_cycle = self.build_data_chart_cycle(rating_ids, date_from, date_to, period)

        return {
            'data': chart_data_cycle
        }
