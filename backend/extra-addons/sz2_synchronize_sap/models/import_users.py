from odoo import fields, models, api, _
import logging
from odoo.exceptions import ValidationError
_logger = logging.getLogger(__name__ + ' [UPDATE DEPARTMENT] ')

class ImportUsers(models.TransientModel):
    _name = "import.users"
    _description = 'Import Users'

    name = fields.Char(default='Import  Users')
    state = fields.Selection(selection=[('draft', 'Nháp'), ('done', 'Hoàn thành')], default='draft')

    def action_run(self):
        self._cr.execute(""" select * from data_import_users""")
        datas = self._cr.dictfetchall()
        for i in datas:
            check_user = self.env['res.users'].search([('login', '=', i['email'])])
            department = self.env['hr.department'].search([('code', '=', i['department_code'])])

            if not check_user and department:
                user = self.env['res.users'].create({
                    'name': 'Admin [' + str(department.code or '') + '] ' + str(department.name or ''),
                    'login': i['email'],
                })
                user.action_create_employee()
                user.employee_id.write({
                    'department_id': department.id or False,
                    'work_email': i['email']
                })
                # gắn quyền
                bas_group = self.env['bas.group.department'].search(
                    [('user_id', '=', user.id), ('department_id', '=', department.id)])
                if not bas_group:
                    self.env['bas.group.department'].create({
                        'user_id': user.id,
                        'department_id': department.id,
                        'group_id': 102
                    })
                else:
                    bas_group.write({
                        'group_id': 102
                    })
                # tạo assignment_rule_code
                rule_code = self.env['assignment.rule.code'].create({
                    'code': department.code + '_0',
                    'department_id': department.id,
                    'employee_id': user.employee_id.id,
                    'active_from': fields.Date.today()
                })

                # tạo generic.assign.policy.rule
                self.env['generic.assign.policy.rule'].create({
                    'name': rule_code.code,
                    'policy_id': 1352,
                    'active': True,
                    'department_id': department.id,
                    'assignment_code_id': rule_code.id,
                    'sla_normal': 8,
                    'sla_emergency': 4,
                    'admin': True

                })
        self.state = 'done'

    def test(self):
        self._fix_data_department()
        _logger.info('-----ROLLBACK------')
        self.env.cr.rollback()

    def fix_data_department(self):
        err_department_ids = self._fix_data_department()
        self.env.cr.commit()
        # delete department err
        _logger.info('-----department_error------' + str(len(err_department_ids)) + '----------' + str(err_department_ids))
        self._cr.execute(
            """delete from hr_department where id in %s""", (tuple(err_department_ids),))
        _logger.info('DONE')

        self.state = 'done'

    def _fix_data_department(self):
        raise PermissionError('Chức năng không còn sử dụng!')
        #query phòng ban đang trùng
        self._cr.execute("""select code  from (select code, count(1) a from hr_department where code is not null group by code) x where a > 1""")
        datas = self._cr.dictfetchall()
        i = 0

        total_department = 0
        total_employee = 0
        total_bas_groups_departments = 0
        total_users = 0
        total_request_kind_line_tags = 0
        total_generic_assign_policy_rules = 0
        total_sla_rule_tag_lines = 0
        total_request_kind_lines = 0
        total_request_requests_assign_department = 0
        total_request_requests_submission_department_id = 0
        total_request_requests_author_department_id = 0
        total_request_schedules_department_id = 0
        total_request_schedules_presiding_department_id = 0
        total_bas_project_managements = 0
        total_request_ratings = 0
        total_hr_roles_employee_details = 0
        total_fund_centers = 0
        total_rule_codes = 0
        total_hr_employee_positions = 0
        err_department_ids = []
        for d in datas:
            _logger.info('[UPDATE DEPARTMENT ----------------]' + str(d['code']))
            department_true = self.env['hr.department'].search([('code', '=', d['code'])], order='create_date DESC', limit=1) or \
                                 self.env['hr.department'].search(['|', ('active', '=', True), ('active', '=', False), ('code', '=', d['code'])], order='create_date DESC', limit=1)
            dep_err = self.env['hr.department'].search(['|', ('active', '=', True), ('active', '=', False), ('code', '=', d['code']), ('id', '!=', department_true.id)])
            dep_err_ids = dep_err.ids
            err_department_ids.extend(dep_err_ids)
            #deactive các phòng ban còn lại bị trùng
            for d in dep_err:
                d.active = False
            _logger.info('department: ----------' + str(len(dep_err_ids)) + '-----' + str(dep_err.ids))
            total_department += len(dep_err_ids)

            # xử lý dữ liệu từng table ảnh hưởng
            #hr.employee
            # update = sql
            employee_ids = self.env['hr.employee'].search([('department_id', 'in', dep_err_ids)]).ids
            _logger.info('employee: --------' + str(len(employee_ids)) + '-----' + str(employee_ids))
            total_employee += len(employee_ids)
            self._cr.execute(
                """update hr_employee set department_id = %s where department_id in %s""", (department_true.id, tuple(dep_err_ids)))
            # employees = self.env['hr.employee'].search(['|', ('active', '=', True), ('active', '=', False), ('department_id', 'in', dep_err_ids)])
            # for e in employees:
            #     e.department_id = department_true.id

            #bas_group
            bas_groups_departments = self.env['bas.group.department'].search([('department_id', 'in', dep_err_ids)])
            for bas_group_dep in bas_groups_departments:
                bas_group_dep.department_id = department_true.id
            _logger.info('bas_groups_departments: --------' + str(len(bas_groups_departments.ids)) + '-------' + str(bas_groups_departments.ids))
            total_bas_groups_departments += len(bas_groups_departments.ids)

            #users
            users = self.env['res.users'].search([('user_department_id', 'in', dep_err_ids)])
            for user in users:
                user.user_department_id = department_true.id
            _logger.info('users: --------' + str(len(users.ids)) + '-------' + str(users.ids))
            total_users += len(users.ids)

            #request_kind_line_tag
            request_kind_line_tags = self.env['request.kind.line.tag'].search([('department_id', 'in', dep_err_ids)])
            for request_kind_line_tag in request_kind_line_tags:
                request_kind_line_tag.department_id = department_true.id
            _logger.info('request_kind_line_tags: --------' + str(len(request_kind_line_tags.ids)) + '-------' + str(request_kind_line_tags.ids))
            total_request_kind_line_tags += len(request_kind_line_tags.ids)

            #generic_assign_policy_rule
            generic_assign_policy_rules = self.env['generic.assign.policy.rule'].search([('department_id', 'in', dep_err_ids)])
            for generic_assign_policy_rule in generic_assign_policy_rules:
                generic_assign_policy_rule.department_id = department_true.id
            _logger.info('generic_assign_policy_rules: --------' + str(len(generic_assign_policy_rules.ids)) + '-------' + str(generic_assign_policy_rules.ids))
            total_generic_assign_policy_rules += len(generic_assign_policy_rules.ids)

            #sla_rule_tag_line
            sla_rule_tag_lines = self.env['sla.rule.tag.line'].search([('department_id', 'in', dep_err_ids)])
            for sla_rule_tag_line in sla_rule_tag_lines:
                sla_rule_tag_line.department_id = department_true.id
            _logger.info('sla_rule_tag_lines: --------' + str(len(sla_rule_tag_lines.ids)) + '-------' + str(sla_rule_tag_lines.ids))
            total_sla_rule_tag_lines += len(sla_rule_tag_lines.ids)

            #request_kind_line
            request_kind_lines = self.env['request.kind.line'].search([('department_id', 'in', dep_err_ids)])
            for request_kind_line in request_kind_lines:
                request_kind_line.department_id = department_true.id
            _logger.info('request_kind_lines: --------' + str(len(request_kind_lines.ids)) + '-------' + str(request_kind_lines.ids))
            total_request_kind_lines += len(request_kind_lines.ids)

            #request_request field assign_department
            request_requests = self.env['request.request'].search([('assign_department', 'in', dep_err_ids)])
            for request_request in request_requests:
                request_request.assign_department = department_true.id
            _logger.info('request_requests: --------' + str(len(request_requests.ids)) + '-------' + str(request_requests.ids))
            total_request_requests_assign_department += len(request_requests.ids)

            #request_request field submission_department_id
            request_requests = self.env['request.request'].search([('submission_department_id', 'in', dep_err_ids)])
            for request_request in request_requests:
                request_request.submission_department_id = department_true.id
            _logger.info('request_requests_submission_department_id: --------' + str(len(request_requests.ids)) + '-------' + str(request_requests.ids))
            total_request_requests_submission_department_id += len(request_requests.ids)

            #request_request field author_department_id
            request_requests = self.env['request.request'].search([('author_department_id', 'in', dep_err_ids)])
            for request_request in request_requests:
                request_request.author_department_id = department_true.id
            _logger.info('request_requests_author_department_id: --------' + str(len(request_requests.ids)) + '-------' + str(request_requests.ids))
            total_request_requests_author_department_id += len(request_requests.ids)

            #generic_service_department_rel
            self._cr.execute(
                """update generic_service_department_rel set department_id = %s where department_id in %s""",(department_true.id, tuple(dep_err_ids)))

            #request_schedule.department_id (Công việc định kỳ cho phòng ban)
            request_schedules = self.env['request.schedule'].search([('department_id', 'in', dep_err_ids)])
            for request_schedule in request_schedules:
                request_schedule.department_id = department_true.id
            _logger.info('request_schedules_department_id: --------' + str(len(generic_assign_policy_rules.ids)) + '-------' + str(request_schedules.ids))
            total_request_schedules_department_id += len(request_schedules.ids)

            #request_schedule.presiding_department_id
            request_schedules = self.env['request.schedule'].search([('presiding_department_id', 'in', dep_err_ids)])
            for request_schedule in request_schedules:
                request_schedule.presiding_department_id = department_true.id
            _logger.info('total_request_schedules_presiding_department_id: --------' + str(len(request_schedules.ids)) + '-------' + str(request_schedules.ids))
            total_request_schedules_presiding_department_id += len(request_schedules.ids)

            #bas_project_management.department_id
            bas_project_managements = self.env['bas.project.management'].search([('department_id', 'in', dep_err_ids)])
            for bas_project_management in bas_project_managements:
                bas_project_management.department_id = department_true.id
            _logger.info('bas_project_managements: --------' + str(len(bas_project_managements.ids)) + '-------' + str(bas_project_managements.ids))
            total_bas_project_managements += len(bas_project_managements.ids)

            #request_rating.reviewee_department_id
            request_ratings = self.env['request.rating'].search([('reviewee_department_id', 'in', dep_err_ids)])
            for request_rating in request_ratings:
                request_rating.reviewee_department_id = department_true.id
            _logger.info('request_ratings: --------' + str(len(request_ratings.ids)) + '-------' + str(request_ratings.ids))
            total_request_ratings += len(request_ratings.ids)

            #hr_roles_employee_detail.department_id
            hr_roles_employee_details = self.env['hr.roles.employee.detail'].search([('department_id', 'in', dep_err_ids)])
            for hr_roles_employee_detail in hr_roles_employee_details:
                hr_roles_employee_detail.department_id = department_true.id
            _logger.info('hr_roles_employee_details: --------' + str(len(hr_roles_employee_details.ids)) + '-------' + str(hr_roles_employee_details.ids))
            total_hr_roles_employee_details += len(hr_roles_employee_details.ids)

            #fund_center.department_id
            fund_centers = self.env['fund.center'].search([('department_id', 'in', dep_err_ids)])
            for fund_center in fund_centers:
                fund_center.department_id = department_true.id
            _logger.info('fund_centers: --------' + str(len(fund_centers.ids)) + '-------' + str(fund_centers.ids))
            total_fund_centers += len(fund_centers.ids)

            #hr.employee.position
            hr_employee_positions = self.env['hr.employee.position'].search([('department_id', 'in', dep_err_ids)])
            for hr_employee_position in hr_employee_positions:
                hr_employee_position.department_id = department_true.id
            _logger.info('hr_employee_positions: --------' + str(len(hr_employee_positions.ids)) + '-------' + str(hr_employee_positions.ids))
            total_hr_employee_positions += len(hr_employee_positions.ids)

            #assignment_rule_code
            rule_codes = self.env['assignment.rule.code'].search([('department_id', 'in', dep_err_ids)])

            for rule_code in rule_codes:
                try:
                    rule_code.department_id = department_true.id
                except:
                    self._correct_assignment_code_for_assignment_rule(rule_code, department_true)
            _logger.info('rule_codes: --------' + str(len(rule_codes.ids)) + '-------' + str(rule_codes.ids))
            total_rule_codes += len(rule_codes.ids)
            i += 1
            _logger.info('STT: --------' + str(i))

        _logger.info('------total_department-------' + str(total_department))
        _logger.info('------total_employee-------' + str(total_employee))
        _logger.info('------total_bas_groups_departments-------' + str(total_bas_groups_departments))
        _logger.info('------total_users-------' + str(total_users))
        _logger.info('------total_request_kind_line_tags-------' + str(total_request_kind_line_tags))
        _logger.info('------total_generic_assign_policy_rules-------' + str(total_generic_assign_policy_rules))
        _logger.info('------total_sla_rule_tag_lines-------' + str(total_sla_rule_tag_lines))
        _logger.info('------total_request_kind_lines-------' + str(total_request_kind_lines))
        _logger.info('------total_request_requests_assign_department-------' + str(total_request_requests_assign_department))
        _logger.info('------total_request_requests_submission_department_id-------' + str(total_request_requests_submission_department_id))
        _logger.info('------total_request_requests_author_department_id-------' + str(total_request_requests_author_department_id))
        _logger.info('------total_request_schedules_department_id-------' + str(total_request_schedules_department_id))
        _logger.info('------total_request_schedules_presiding_department_id-------' + str(total_request_schedules_presiding_department_id))
        _logger.info('------total_bas_project_managements-------' + str(total_bas_project_managements))
        _logger.info('------total_request_ratings-------' + str(total_request_ratings))
        _logger.info('------total_hr_roles_employee_details-------' + str(total_hr_roles_employee_details))
        _logger.info('------total_fund_centers-------' + str(total_fund_centers))
        _logger.info('------total_rule_codes-------' + str(total_rule_codes))
        _logger.info('------total_hr_employee_positions-------' + str(total_hr_employee_positions))
        return err_department_ids


    def _correct_assignment_code_for_assignment_rule(self, fail_code, department_true):
        _logger.info('[CORRECT ASSIGNMENT CODE] start for correcting assignment code %s' % fail_code.code)
        true_assignment_code = self.env['assignment.rule.code'].search([('prefix_code', '=', fail_code.prefix_code),
                                                                        ('department_id', '=', department_true.id),
                                                                        ('employee_id', '=', fail_code.employee_id.id),
                                                                        ('active', '=', True),
                                                                        ('id', '!=', fail_code.id)])

        if len(true_assignment_code) > 1:
            raise ValidationError(_('Something went wrong for true assignment code. Please check assignment code: %s' % fail_code.code))
        assignment_rule_fails = self.env['generic.assign.policy.rule'].search([
            ('assignment_code_id', '=', fail_code.id)
        ])
        for fail in assignment_rule_fails:
            fail.assignment_code_id = true_assignment_code.id
        self._cr.execute(
            """delete from assignment_rule_code where id = %s""", (fail_code.id,))