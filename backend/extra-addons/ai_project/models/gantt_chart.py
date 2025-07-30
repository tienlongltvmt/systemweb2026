from datetime import datetime, date, timedelta

import pytz
from odoo import models, fields, api, _
from odoo.osv import expression
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from odoo.exceptions import ValidationError, UserError, AccessError


class Project(models.Model):
    _inherit = "bas.project.management"

    def _get_published_model_action(self):
        published_model_action = super(Project, self)._get_published_model_action()
        published_model_action.extend([
            'get_general_dashboard',
            'get_statistical_table',
            'get_dashboard_and_gantt_chart'
        ])
        return published_model_action

    def get_milestone_date_range(self):
        # TODO: process with case project start > milestone deadline
        self.ensure_one()
        project_start = self.actual_start_date or self.estimate_start_date

        res = {}

        start = project_start
        for milestone in self.milestone_ids.sorted(lambda m: m.deadline, reverse=False):
            milestone_start = start
            milestone_end = milestone.deadline

            res[milestone.id] = {
                'id': milestone.id,
                'index': milestone.index,
                'target': milestone.target or '',
                'name': milestone.name,
                'start': milestone_start and milestone_start.strftime(DEFAULT_SERVER_DATE_FORMAT) or False,
                'end': milestone_end.strftime(DEFAULT_SERVER_DATE_FORMAT),
            }

            start = milestone_end
        return res

    @api.model
    def get_dashboard_and_gantt_chart(self, filter_conditions):
        gantt_chart_data = self.get_gantt_chart_data(filter_conditions)
        pie_chart_by_type_data = self.get_pie_chart_by_type_data(filter_conditions)
        pie_chart_by_status_data = self.get_pie_chart_by_status_data(filter_conditions)
        
        data = {
            'gantt_chart_data': gantt_chart_data,
            'pie_chart_by_type_data': pie_chart_by_type_data,
            'pie_chart_by_status_data': pie_chart_by_status_data,
        }

        return data

    @api.model
    def get_request_domain_for_gantt_chart(self, filter_conditions):
        project_ids = filter_conditions.get('project_ids', [])

        if not project_ids:
            return {}

        request_domain = [
            ('project_management_id', 'in', project_ids)
        ]

        milestone_ids = filter_conditions.get('milestone_ids', [])
        if milestone_ids:
            request_domain.append(('milestone_id', 'in', milestone_ids))

        return request_domain

    def get_project_domain_for_general_dashboard(self, filter_conditions):
        """
        :param filter_conditions:
        :return: dashboard domain

        cycle: ["current_week", "last_week", "current_month", "last_month", "current_quarter", "last_quarter",
                "first_six_month_of_year", "last_six_month_of_year", "in_year"] // time period
        department_ids: array // list id department
        """
        project_domain = [('parent_id', '=', False), ('state', 'not in', ['draft'])]

        cycle = filter_conditions.get('cycle', False)
        if cycle:
            project_domain = self.get_request_domain_for_cycle(project_domain, cycle)

        department_ids = filter_conditions.get('department_ids', [])

        if department_ids:
            project_domain.append(('department_id', 'in', department_ids))

        return project_domain

    @api.model
    def get_gantt_chart_data(self, filter_conditions):
        """
        :param filter_conditions:
        :return: gantt chart data
        """

        def get_milestone_info(milestone_id, milestone_dict):
            if not milestone_id:
                return {
                    'id': False,
                    'name': '',
                }
            milestone_info = milestone_dict.get(milestone_id.id, {})

            if milestone_info:
                return milestone_info

            milestone_dict.update(milestone_id.project_id.get_milestone_date_range())

            milestone_info = milestone_dict.get(milestone_id.id, {})

            return milestone_info

        res = {}

        milestone_dict = {}

        request_domain = self.get_request_domain_for_gantt_chart(filter_conditions)
        requests = self.env['request.request'].search(request_domain)

        for request in requests:
            project_id = request.project_management_id
            milestone_id = request.milestone_id

            milestone_info = get_milestone_info(milestone_id, milestone_dict)

            if not res.get(project_id.id, False):
                project_start = project_id.actual_start_date or project_id.estimate_start_date
                project_end = project_id.actual_end_date or project_id.estimate_end_date

                res[project_id.id] = {
                    'project_info': {
                        'id': project_id.id,
                        'name': project_id.name,
                        'code': project_id.code,
                        'start': project_start and project_start.strftime(DEFAULT_SERVER_DATETIME_FORMAT) or False,
                        'end': project_end and project_end.strftime(DEFAULT_SERVER_DATETIME_FORMAT) or False,
                    },
                    'milestones': {}
                }

            if not res[project_id.id]['milestones'].get(milestone_id.id, False):
                res[project_id.id]['milestones'][milestone_id.id] = {
                    'milestone_info': milestone_info,
                    'requests': []
                }

            start = request.bas_from_date and request.bas_from_date or request.create_date
            end = request.deadline_date

            res[project_id.id]['milestones'][milestone_id.id]['requests'].append({
                'id': request.id,
                'name': request.name,
                'start': start.strftime(DEFAULT_SERVER_DATETIME_FORMAT),
                'end': end and end.strftime(DEFAULT_SERVER_DATETIME_FORMAT) or False,
            })

        return res

    @api.model
    def get_pie_chart_by_type_data(self, filter_conditions):
        request_domain = self.get_request_domain_for_gantt_chart(filter_conditions)
        group_by_request = self.env['request.request'].read_group(request_domain, fields=['type'], groupby='type')

        type_dict = dict((group_by_item['type'], group_by_item['type_count']) for group_by_item in group_by_request)

        res = {
            'cms': type_dict.get('cms', 0),
            'service_desk': type_dict.get('service_desk', 0),
            'project_task': type_dict.get('project', 0) + type_dict.get('task', 0),
        }

        return res

    @api.model
    def get_pie_chart_by_status_data(self, filter_conditions):
        """
        :param filter_conditions:
        :return: count request group by state:
        Chờ tiếp nhận: waiting_to_receive
        Đang thực hiện: doing
        Hoàn thành: closed
        Quá hạn: expiration
        Hủy: cancel
        """
        def get_state(request):
            if request.status in ('flag_active', 'flag_cancel', 'flag_reject'):
                return 'cancel'

            if request.status in ('closed', 'refuse_done'):
                return 'closed'

            deadline_date = request.deadline_date
            if deadline_date:
                if deadline_date > datetime.now():
                    return 'expiration'

            if request.status == 'started' and request.user_id != self.env.user:
                return 'waiting_to_receive'

            return 'doing'
        request_domain = self.get_request_domain_for_gantt_chart(filter_conditions)
        requests = self.env['request.request'].search(request_domain)

        res = {
            'cancel': 0,
            'closed': 0,
            'expiration': 0,
            'waiting_to_receive': 0,
            'doing': 0,
        }

        for request in requests:
            state = get_state(request)
            res[state] += 1

        return res

    def get_request_domain_for_cycle(self, domain, cycle):
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        current_date = datetime.now(pytz.UTC) + timedelta(hours=diff_hour)
        current_date = current_date.date()

        if cycle == 'current_week':
            start_date = current_date - timedelta(days=current_date.weekday())
            end_date = current_date
        elif cycle == 'last_week':
            start_date = current_date - timedelta(days=current_date.weekday(), weeks=1)
            end_date = start_date + timedelta(days=6)
        elif cycle == 'current_month':
            start_date = date.today().replace(day=1)
            end_date = current_date
        elif cycle == 'last_month':
            end_date = date.today().replace(day=1) - timedelta(days=1)
            start_date = date.today().replace(day=1) - timedelta(days=end_date.day)
        elif cycle == 'current_quarter':
            current_quarter = (current_date.month - 1) // 3 + 1
            start_date = date(current_date.year, 3 * current_quarter - 2, 1)
            end_date = current_date
        elif cycle == 'last_quarter':
            current_quarter = (current_date.month - 1) // 3
            if current_quarter == 0:
                start_date = date(current_date.year - 1, 9, 1)
                end_date = date(current_date.year - 1, 12, 31)
            else:
                start_date = date(current_date.year, 3 * current_quarter - 2, 1)
                end_date = date(current_date.year, 3 * current_quarter + 1, 1) + timedelta(days=-1)
        elif cycle == 'first_six_month_of_year':
            start_date = date(current_date.year, 1, 1)
            end_date = date(current_date.year, 5, 31)
        elif cycle == 'last_six_month_of_year':
            start_date = date(current_date.year, 6, 1)
            end_date = date(current_date.year, 12, 31)
        elif cycle == 'in_year':
            start_date = date(current_date.year, 1, 1)
            end_date = current_date
        else:
            start_date = False
            end_date = current_date

        if not start_date:
            return domain

        not_end_date_domain = [
            ('actual_start_date', '>=', start_date),
            ('actual_start_date', '<=', end_date),
            ('actual_end_date', '=', False)
        ]
        have_end_date_domain = [
            ('actual_start_date', '>=', start_date),
            ('actual_end_date', '<=', end_date)
        ]
        date_domain = expression.OR([not_end_date_domain, have_end_date_domain])
        domain.extend(date_domain)
        return domain

    @api.model
    def get_pie_chart_by_project_status(self, projects):
        """
        :param projects:
        :return: count request group by state:
        Dự thảo: draft
        Tạm dừng: hold
        Đang thực hiện: doing
        Hoàn thành: completed
        Hủy: cancel
        Đã đóng: closed
        """

        res = {
            'draft': 0,
            'completed': 0,
            'cancel': 0,
            'hold': 0,
            'doing': 0,
            'closed': 0
        }

        for project in projects:
            state = project.state

            if state in res:
                res[state] += 1

        return res

    def check_security_rule(self):
        if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request') or self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            return True
        return False

    @api.model
    def get_general_dashboard(self, filter_conditions):
        domain = self.check_access_rule_dashboard(filter_conditions)

        projects, last_page = self.get_period_project(domain, all_data=True)
        requests = projects.get_request()
        departments = projects.mapped('department_id')

        project_count = len(projects)
        request_count = len(requests.filtered(lambda rec: rec.project_management_id.id in projects.ids))
        fund_amount_total = self.get_fund_amount_total(projects, type='fund_amount_total')
        actual_fund_amount_total = self.get_fund_amount_total(projects, type='actual_fund_amount_total')
        employee_count = self.get_employee_count(projects)

        bar_chart_data_by_project = self.get_bar_chart_data_by_project(projects)
        bar_chart_data_by_department = self.get_bar_chart_data_by_department(projects, departments)
        pie_chart_by_status_data = self.get_pie_chart_by_project_status(projects)
        column_chart_by_budget_and_value = self.get_column_chart_by_budget_and_value(projects)

        data = {
            'project_count': project_count,
            'request_count': request_count,
            'fund_amount_total': fund_amount_total,
            'actual_fund_amount_total': actual_fund_amount_total,
            'employee_count': employee_count,
            'bar_chart_data_by_project': bar_chart_data_by_project,
            'bar_chart_data_by_department': bar_chart_data_by_department,
            'pie_chart_by_status_data': pie_chart_by_status_data,
            'column_chart_by_budget_and_value': column_chart_by_budget_and_value
        }

        return data

    def get_period_project(self, domain, all_data=True, page=False, limit=False):
        if all_data:
            projects = self.with_context(from_dashboard='from_dashboard').search(domain)
            last_page = False
        else:
            offset = limit * (page - 1)
            projects = self.with_context(from_dashboard='from_dashboard').search(domain, offset=offset, limit=limit)
            total_record = self.with_context(from_dashboard='from_dashboard').search(domain, count=True)
            last_page = total_record <= offset + limit

        return projects, last_page

    def get_request(self):
        project_ids = self.ids + self.child_ids.ids
        requests = self.env['request.request'].search([('project_management_id', 'in', project_ids), ('parent_id', '=', False)])
        return requests

    def get_fund_amount_total(self, projects, type):
        if type == 'fund_amount_total':
            amount_total = sum(project.fund_amount_total for project in projects) if projects else 0
        elif type == 'actual_fund_amount_total':
            amount_total = sum(project.actual_fund_amount_total for project in projects) if projects else 0
        else:
            amount_total = 0

        return amount_total

    def get_employee_count(self, projects):
        employee_count = len(projects.project_employee_ids.mapped('user_id'))
        return employee_count

    def get_bar_chart_data_by_project(self, projects):
        res = []
        for project in projects:
            data = {}
            data['id'] = project.id
            data['name'] = project.name
            data['value'] = project.project_count_request
            data['department_id'] = project.department_id.id

            res.append(data)

        return res

    def get_bar_chart_data_by_department(self, projects, departments):
        res = []
        for department in departments:
            data = {}
            filter_projects = projects.filtered(lambda rec: rec.department_id.id == department.id)

            data['id'] = department.id
            data['name'] = department.name
            data['value'] = len(filter_projects)

            res.append(data)

        return res

    def get_column_chart_by_budget_and_value(self, projects):
        res = []
        for project in projects:
            data = {
                'id': project.id,
                'name': project.name,
                'budget': project.fund_amount_total,
                'value': project.actual_fund_amount_total,
                'department_id': project.department_id.id
            }
            res.append(data)

        return res

    def check_access_rule_dashboard(self, filter_conditions):
        domain = self.get_project_domain_for_general_dashboard(filter_conditions)

        valid_rule = self.check_security_rule()
        if not valid_rule:
            raise AccessError("Bạn không có quyền xem dashboard của dự án!")

        domain = self.apply_security_rule(domain)

        return domain

    @api.model
    def get_statistical_table(self, filter_conditions, page=1, limit=10):
        domain = self.check_access_rule_dashboard(filter_conditions)

        projects, last_page = self.get_period_project(domain, all_data=False, page=page, limit=limit)
        requests = projects.get_request()

        project_child_dict = {}
        project_value_list = []
        for project in projects:
            res = project.get_subproject()
            project_child_dict[project] = res

        for key in project_child_dict.keys():
            parent_data = self.get_request_count_from_project(False, key, requests)
            child_data = self.get_request_count_from_project(parent_data, project_child_dict[key], requests)

            parent_data['children_projects'] = child_data

            project_value_list.append(parent_data)

        return {
            'data': project_value_list,
            'last_page': last_page
        }

    def get_request_count_from_project(self, parent_project, projects, requests):
        if not projects:
            return []

        result = []
        for project in projects:
            project_requests = requests.filtered(lambda rec: rec.project_management_id.id == project.id and not rec.parent_id)
            count = len(project_requests)
            done_count = len(project_requests.filtered(lambda rec: rec.closed))
            unfinished_count = len(project_requests.filtered(lambda rec: not rec.closed))
            parent_overdue_count = len(project_requests.filtered(
                lambda rec: not rec.closed and rec.deadline_date and rec.deadline_date > datetime.now(pytz.UTC).replace(tzinfo=None)))
            cancel_count = len(project_requests.filtered(lambda rec: rec.stage_id.code == 'Cancel'))
            reject_count = len(project_requests.filtered(lambda rec: rec.stage_id.flag_reject))

            data = {
                'project_name': project.name,
                'department_id': project.department_id.id,
                'department_name': project.department_id.name,
                "project_status": project.state,
                'request_count': count,
                'done_request_count': done_count,
                'unfinished_request_count': unfinished_count,
                'overdue_request_count': parent_overdue_count,
                'cancel_request_count': cancel_count,
                'reject_request_count': reject_count
            }

            if not parent_project:
                return data

            result.append(data)

        return result

    def get_subproject(self):
        child_project = []
        child_ids = self.with_context(from_dashboard='from_dashboard').search([('parent_id', '=', self.id)])

        if not child_ids:
            return child_project

        for rec in child_ids:
            child_project.append(rec)

        return child_project
