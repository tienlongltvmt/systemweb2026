# -*- coding: utf-8 -*-
from odoo import fields, models, api, _
from odoo.exceptions import AccessDenied, ValidationError
import passlib.context
from datetime import datetime, timedelta, date
import calendar
import random
import array
from langcodes import *

DEFAULT_CRYPT_CONTEXT = passlib.context.CryptContext(
    # kdf which can be verified by the context. The default encryption kdf is
    # the first of the list
    ['pbkdf2_sha512', 'plaintext'],
    # deprecated algorithms are still verified as usual, but ``needs_update``
    # will indicate that the stored hash should be replaced by a more recent
    # algorithm. Passlib 1.6 supports an `auto` value which deprecates any
    # algorithm but the default, but Ubuntu LTS only provides 1.5 so far.
    deprecated=['plaintext'],
)


class ResUsers(models.Model):
    _inherit = "res.users"

    current_language = fields.Char(string="Ngôn ngữ hiện tại", default="vi")
    token_ids = fields.One2many('bas.token', 'user_id', string='Token', copy=False)

    def _get_published_model_action(self):
        published_model_action = super(ResUsers, self)._get_published_model_action()
        published_model_action.extend([
            'get_users',
            'list',  # TODO: Deprecated - Need to remove
            'get_users_chat',
            'change_user_language'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ResUsers, self)._get_model_action_permissions()
        published_action_permissions.update({
            'statistical_progress_rating_detail': ['sz_user_roles.res_permissions_general_general'],  # TODO: Deprecated - Need to remove
            'statistical_all_request': ['sz_user_roles.res_permissions_general_general'],  # TODO: Deprecated - Need to remove
            'get_common_info': ['sz_user_roles.res_permissions_general_general'],
            'change_user_language': ['sz_user_roles.res_permissions_general_general'],
            'update_user_avatar': ['sz_user_roles.res_permissions_general_general'],
        })
        return published_action_permissions

    def api_change_password(self, old_password, new_password):
        """
            doi mat khau tu api
        """
        self.ensure_one()
        res = {}
        query = """
            select password from res_users where id = {user_id}
        """.format(user_id=self.id)
        self._cr.execute(query)
        data = self._cr.dictfetchone()
        verify = DEFAULT_CRYPT_CONTEXT.verify(old_password, data['password'])
        if not verify:
            res['RESULT'] = "ERROR"
            res['MESSAGE'] = "Sai mật khẩu cũ!"
            return res
        else:
            try:
                wizard_id = self.env['change.password.wizard'].create({
                    'user_ids': [(0, 0, {'user_id': self.id,
                                         'user_login': self.login,
                                         'new_passwd': new_password
                                         })]
                })
                wizard_id.change_password_button()
            except Exception as e:
                res['RESULT'] = "ERROR"
                res['MESSAGE'] = " %s" % e
                return res
            res['RESULT'] = "SUCCESS"
            res['MESSAGE'] = 'Đổi mật khẩu thành công!'
            return res

    @staticmethod
    def get_strong_pass(max_length=None):
        # maximum length of password needed
        # this can be changed to suit your password length
        MAX_LEN = max_length or 12

        # declare arrays of the character that we need in out password
        # Represented as chars to enable easy string concatenation
        DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
        LOCASE_CHARACTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h',
                             'i', 'j', 'k', 'm', 'n', 'o', 'p', 'q',
                             'r', 's', 't', 'u', 'v', 'w', 'x', 'y',
                             'z']

        UPCASE_CHARACTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H',
                             'I', 'J', 'K', 'M', 'N', 'O', 'p', 'Q',
                             'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y',
                             'Z']

        SYMBOLS = ['@', '#', '$', '%', '=', ':', '?', '.', '/', '|', '~', '>',
                   '*', '(', ')', '<']

        # combines all the character arrays above to form one array
        COMBINED_LIST = DIGITS + UPCASE_CHARACTERS + LOCASE_CHARACTERS + SYMBOLS

        # randomly select at least one character from each character set above
        rand_digit = random.choice(DIGITS)
        rand_upper = random.choice(UPCASE_CHARACTERS)
        rand_lower = random.choice(LOCASE_CHARACTERS)
        rand_symbol = random.choice(SYMBOLS)

        # combine the character randomly selected above
        # at this stage, the password contains only 4 characters but
        # we want a 12-character password
        temp_pass = rand_digit + rand_upper + rand_lower + rand_symbol

        # now that we are sure we have at least one character from each
        # set of characters, we fill the rest of
        # the password length by selecting randomly from the combined
        # list of character above.
        for x in range(MAX_LEN - 4):
            temp_pass = temp_pass + random.choice(COMBINED_LIST)

            # convert temporary password into array and shuffle to
            # prevent it from having a consistent pattern
            # where the beginning of the password is predictable
            temp_pass_list = array.array('u', temp_pass)
            random.shuffle(temp_pass_list)

        # traverse the temporary password array and append the chars
        # to form the password
        password = ""
        for x in temp_pass_list:
            password = password + x
        return password

    def create_user_from_azure_ad_login(self, login, name):
        """

        @param login:
        @param name:
        @return:
        """
        existed_employee = self.env['hr.employee'].with_context(active_test=False).search([('work_email', '=', login)])
        if existed_employee.id and not existed_employee.active:
            raise AccessDenied(_('Email người dùng đã tồn tại trên hệ thống nhưng chưa được kích hoạt. '
                                 'Vui lòng liên hệ quản trị hệ thống để được hỗ trợ kích hoạt'))
        password = self.get_strong_pass()
        user = self.create({
            'login': login,
            'email': login,
            'name': name,
            'active': True,
            'groups_id': [(6, 0, [self.env.ref('base.group_user').id,
                                  self.env.ref('sz2_servicedesk_customize.bas_group_expert').id])],
            'company_ids': [(6, 0, [1])],
            'company_id': 1,
            'employee_ids': [(6, 0, existed_employee.ids)],
            'password': password
        })

        return user

    def get_users(self, name=None, department_id=None, page=1, limit=80):
        """

        @param name: string - keyword for searching
        @param department_id:
        @param page:
        @param limit:
        @return:
        """
        # Always get internal users
        domain = [('active', '=', True), ('share', '=', False)]
        if name is not None:
            domain.extend(['|', ('partner_id.name', 'ilike', name), '|', ('login', 'ilike', name), ('partner_id.email', 'ilike', name)])
        if department_id is not None:
            group_department = self.env['bas.group.department'].search([('department_id', '=', department_id)])
            user_ids = group_department.mapped('user_id').ids
            domain.append(('id', 'in', user_ids))

        users = self.env['res.users'].search(domain, order='name ASC', offset=(page - 1) * limit, limit=limit)
        count_users = self.env['res.users'].search_count(domain)
        records = []
        for user in users:
            main_department = user.department_role_ids.filtered(lambda x: x.is_main_department)[:1].department_id
            records.append({
                'id': user.id,
                'name': user.partner_id.name,
                'login': user.login,
                'email': user.partner_id.email,
                'work_email': user.employee_id.work_email,
                'main_department_id': {
                    'id': main_department.id,
                    'name': main_department.name,
                    'code': main_department.code
                }
            })
        return {
            'records': records,
            'total_records': count_users
        }

    def get_users_chat(self, name=None, department_id=None, page=1, limit=80):
        """

        @param name: string - keyword for searching
        @param department_id:
        @param page:
        @param limit:
        @return:
        """
        # Always get internal users
        domain = [('active', '=', True), ('share', '=', False)]
        domain.extend(['|', ('employee_id.work_email', '=', False), ('employee_id.work_email', 'like', '@')])
        domain.append(('login', 'like', '@'))
        if name is not None:
            domain.extend(['|', ('partner_id.name', 'ilike', name), '|', ('login', 'ilike', name), ('partner_id.email', 'ilike', name)])
        if department_id is not None:
            group_department = self.env['bas.group.department'].search([('department_id', '=', department_id)])
            user_ids = group_department.mapped('user_id').ids
            domain.append(('id', 'in', user_ids))

        users = self.env['res.users'].search(domain, order='login', offset=(page - 1) * limit, limit=limit)
        count_users = self.env['res.users'].search_count(domain)
        records = []
        for user in users:
            main_department = user.department_role_ids.filtered(lambda x: x.is_main_department)[:1].department_id
            records.append({
                'id': user.id,
                'name': user.partner_id.name,
                'login': user.login,
                'email': user.partner_id.email,
                'work_email': user.employee_id.work_email or user.login,
                'main_department_id': {
                    'id': main_department.id,
                    'name': main_department.name,
                    'code': main_department.code
                }
            })
        return {
            'records': records,
            'total_records': count_users
        }

    def get_user_departments_for_assignment(self):
        """

        @return:
        """
        self.ensure_one()

        departments = self.env['hr.department'].browse([])
        for department_role in self.department_role_ids:
            if department_role.role_id.has_permission(
                    'sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
                departments |= department_role.department_id + department_role.department_id.child_ids
            if department_role.role_id.has_permission(
                    'sz2_servicedesk_customize.res_permissions_request_access_department_request') \
                    or department_role.role_id.has_permission(
                    'sz2_servicedesk_customize.res_permissions_request_general'):
                departments |= department_role.department_id
        return departments

    def get_main_department(self):
        """

        @return:
        """
        return self.department_role_ids.filtered(lambda x: x.is_main_department).department_id

    # Thống kê công việc cá nhân, phòng ban, dự án
    def statistical_all_request(self, date_type, type, param):

        date1 = False
        date2 = False
        if date_type == 'current_week':
            dt = datetime.strptime(str(date.today()), '%Y-%m-%d')
            date1 = dt - timedelta(days=dt.weekday())
            date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_week':
            dt = datetime.strptime(str(date.today()- timedelta(days=7)), '%Y-%m-%d')
            date1 = dt - timedelta(days=dt.weekday())
            date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'current_month':
            date1 = datetime.strptime(str(date.today().replace(day=1)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, date1.month)
            date2 = datetime(date1.year, date1.month, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_month':
            date2 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=1)), '%Y-%m-%d') + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)
            date1 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=date2.day)), '%Y-%m-%d')

        if date_type == 'current_quarter':
            current_date = datetime.now()
            currQuarter = (current_date.month - 1) / 3 + 1
            date1 = datetime(current_date.year, 3 * int(currQuarter) - 2, 1)
            date2 = datetime(current_date.year, 3 * int(currQuarter) + 1, 1) + timedelta(days=-1, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_quarter':
            current_date = datetime.now()
            currQuarter = (current_date.month - 1) / 3 + 1
            date1 = datetime(current_date.year, 3 * int(currQuarter-1) - 2, 1)
            date2 = datetime(current_date.year, 3 * int(currQuarter-1) + 1, 1) + timedelta(days=-1, hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'first_six_month':
            date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, 6)
            date2 = datetime(date1.year, 6, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'last_six_month':
            date1 = datetime.strptime(str(date.today().replace(day=1, month=7)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, 12)
            date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

        if date_type == 'year':
            date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
            rng = calendar.monthrange(date1.year, 12)
            date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)
        if not date1 or not date2:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không tìm thấy ngày tháng truyền vào!',
            }

        data = ['1', '2', '3', '4', '5']
        if type == 'user':
            user = self.sudo().search([('id', '=', param)])
            not_done = self.env['request.request'].search([('closed', '=', False), ('user_id', '=', user.id),
                                                          ('date_created', '>=', date1),
                                                          ('flag_cancel', '=', False)], order='id desc')
            done = self.env['request.request'].search([('closed', '=', True), ('user_id', '=', user.id),
                                                       ('actual_completion_date', '>=', date1),
                                                       ('actual_completion_date', '<=', date2)], order='id desc')

            over_due = self.env['request.request'].search(
                [('actual_completion_date', '>=', date1), ('closed', '=', True), ('user_id', '=', user.id),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ], order='id desc').filtered(
                lambda x: x.deadline_date < x.actual_completion_date)

            enough_due = self.env['request.request'].search(
                [('actual_completion_date', '>=', date1), ('closed', '=', True), ('user_id', '=', user.id),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ], order='id desc').filtered(
                lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_over_due_urgency = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1), ('default_urgency', '=', '2'),
                 ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date < x.actual_completion_date)

            count_rq_over_due_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1), ('default_impact', '=', '2'),
                 ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date < x.actual_completion_date)

            count_rq_over_due_extremely_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_impact', '=', '3'), ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date < x.actual_completion_date)

            count_rq_enough_due_urgency = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '2'), ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_enough_due_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_impact', '=', '2'), ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_enough_due_extremely_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_impact', '=', '3'), ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_normal_enough_due = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '1'), ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_normal_over_due = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '1'), ('closed', '=', True), ('user_id', '=', user.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date < x.actual_completion_date)

            # total_request = self.env['request.request'].search([('user_id', '=', user.id), ('date_created', '>=', date1), ('actual_completion_date', '<=', date2)], order='id desc')
            # total_request = (not_done | done).sorted(key='id', reverse=True)
            # thai doi trung binh
            total_request_attitude = self.env['request.request'].search([('closed', '=', True), ('user_id', '=', user.id),
                                                       ('actual_completion_date', '>=', date1),
                                                       ('actual_completion_date', '<=', date2),
                                                       ('deadline_date', '!=', False),
                                                       ('actual_completion_date', '!=', False),
                                                       ('personal_attitude', '!=', '0')])
            total_rate_attitude = 0
            personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
            for rq in total_request_attitude:
                total_rate_attitude += int(rq.personal_attitude)
                for i in data:
                    if rq.personal_attitude == i:
                        personal_attitude[i] += int(rq.personal_attitude)
            if total_request_attitude:
                average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
            else:
                average_attitude_rate = 0

            # chat luong trung binh
            total_request_quality = self.env['request.request'].search(
                [('closed', '=', True), ('user_id', '=', user.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('quality_of_work', '!=', '0')])
            total_rate_quality = 0
            quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

            for rq in total_request_quality:
                total_rate_quality += int(rq.quality_of_work)
                for i in data:
                    if rq.quality_of_work == i:
                        quality_of_work[i] += int(rq.quality_of_work)
            if total_request_quality:
                average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
            else:
                average_quality_rate = 0

            # tien do trung binh
            total_request_process = self.env['request.request'].search(
                [('closed', '=', True), ('user_id', '=', user.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('progress_rate', '!=', '0')])
            total_rate_process = 0
            progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

            for rq in total_request_process:
                total_rate_process += int(rq.progress_rate)
                for i in data:
                    if rq.progress_rate == i:
                        progress_rate[i] += int(rq.progress_rate)
            if total_request_process:
                average_progress_rate = round(total_rate_process / len(total_request_process), 1)
            else:
                average_progress_rate = 0

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy thông tin thống kê thành công!'),
                'count_rq_not_done': len(not_done),
                'count_rq_done': len(done),
                'count_rq_enough_due': len(enough_due),
                'count_rq_over_due': len(over_due),
                'average_attitude_rate': average_attitude_rate,
                'average_quality_rate': average_quality_rate,
                'average_progress_rate': average_progress_rate,
                'progress_rate': progress_rate,
                'personal_attitude': personal_attitude,
                'quality_of_work': quality_of_work,
                # 'average_progress_rate': 5,
                'count_rq_over_due_urgency': len(count_rq_over_due_urgency),
                'count_rq_over_due_important': len(count_rq_over_due_important),
                'count_rq_over_due_extremely_important': len(count_rq_over_due_extremely_important),
                'count_rq_enough_due_urgency': len(count_rq_enough_due_urgency),
                'count_rq_enough_due_important': len(count_rq_enough_due_important),
                'count_rq_enough_due_extremely_important': len(count_rq_enough_due_extremely_important),
                'count_rq_normal_enough_due': len(count_rq_normal_enough_due),
                'count_rq_normal_over_due': len(count_rq_normal_over_due),
            }
            return return_data
        if type == 'department':
            department = self.env['hr.department'].sudo().search([('id', '=', param)])

            not_done = self.env['request.request'].search([('closed', '=', False), ('flag_cancel', '=', False),
                                                           ('flag_active', '=', False), ('waiting_done', '=', False),
                                                           ('refuse_done', '=', False),
                                                           ('assign_department', '=', department.id)], order='id desc')

            done = self.env['request.request'].search([('closed', '=', True), ('assign_department', '=', department.id),
                                                      ('actual_completion_date', '>=', date1),
                                                      ('actual_completion_date', '<=', date2)], order='id desc')

            over_due = self.env['request.request'].search(
                [('actual_completion_date', '>=', date1), ('closed', '=', False), ('assign_department', '=', department.id),
                 ('actual_completion_date', '<=', date2), ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)], order='id desc').filtered(lambda x: x.deadline_date < x.actual_completion_date)

            enough_due = self.env['request.request'].search(
                [('actual_completion_date', '>=', date1), ('closed', '=', True), ('assign_department', '=', department.id),
                 ('actual_completion_date', '<=', date2), ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)], order='id desc').filtered(lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_over_due_urgency = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1), ('default_urgency', '=', '2'),
                 ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)]).filtered(lambda x: x.deadline_date < x.actual_completion_date)

            count_rq_over_due_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_impact', '=', '2'), ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date < x.actual_completion_date)

            count_rq_over_due_extremely_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_impact', '=', '3'),
                 ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date < x.actual_completion_date)

            count_rq_enough_due_urgency = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '2'),
                 ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_enough_due_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_impact', '=', '2'),
                 ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_enough_due_extremely_important = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_impact', '=', '3'),
                 ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(
                lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_not_done_urgency = self.env['request.request'].search(
                [('default_urgency', '=', '2'),
                 ('closed', '=', False), ('flag_cancel', '=', False), ('assign_department', '=', department.id),
                 ('flag_active', '=', False), ('waiting_done', '=', False), ('refuse_done', '=', False)])

            count_rq_not_done_important = self.env['request.request'].search(
                [('default_impact', '=', '2'),
                 ('closed', '=', False), ('flag_cancel', '=', False), ('assign_department', '=', department.id),
                 ('flag_active', '=', False), ('waiting_done', '=', False), ('refuse_done', '=', False)])

            count_rq_not_done_extremely_important = self.env['request.request'].search(
                [('default_impact', '=', '3'),
                 ('closed', '=', False), ('flag_cancel', '=', False), ('assign_department', '=', department.id),
                 ('flag_active', '=', False), ('waiting_done', '=', False), ('refuse_done', '=', False)])

            count_rq_not_done_over_due = self.env['request.request'].search(
                [('deadline_date', '<', datetime.now()),
                 ('closed', '=', False), ('flag_cancel', '=', False), ('assign_department', '=', department.id),
                 ('flag_active', '=', False), ('waiting_done', '=', False), ('refuse_done', '=', False)])

            count_rq_not_done_usually = self.env['request.request'].search(
                [('default_urgency', '=', '1'),
                 ('closed', '=', False), ('flag_cancel', '=', False), ('assign_department', '=', department.id),
                 ('flag_active', '=', False), ('waiting_done', '=', False), ('refuse_done', '=', False)])

            count_rq_normal_enough_due = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '1'),
                 ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(
                lambda x: x.deadline_date >= x.actual_completion_date)
            count_rq_normal_over_due = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '1'),
                 ('closed', '=', True), ('assign_department', '=', department.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(
                lambda x: x.deadline_date < x.actual_completion_date)

            count_rq_not_done_enough_due = self.env['request.request'].search(
                [('deadline_date', '>', datetime.now()),
                 ('closed', '=', False), ('flag_cancel', '=', False), ('assign_department', '=', department.id),
                 ('flag_active', '=', False), ('waiting_done', '=', False), ('refuse_done', '=', False)])

            # total_request = self.env['request.request'].search([('assign_department', '=', department.id), ('date_created', '>=', date1), ('actual_completion_date', '<=', date2)], order='id desc')
            # total_request = (not_done | done).sorted(key='id', reverse=True)
            # thai doi trung binh
            total_request_attitude = self.env['request.request'].search(
                [('closed', '=', True), ('assign_department', '=', department.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('personal_attitude', '!=', '0')])
            total_rate_attitude = 0
            personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
            for rq in total_request_attitude:
                total_rate_attitude += int(rq.personal_attitude)
                for i in data:
                    if rq.personal_attitude == i:
                        personal_attitude[i] += int(rq.personal_attitude)
            if total_request_attitude:
                average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
            else:
                average_attitude_rate = 0

            # chat luong trung binh
            total_request_quality = self.env['request.request'].search(
                [('closed', '=', True), ('assign_department', '=', department.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('quality_of_work', '!=', '0')])
            total_rate_quality = 0
            quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

            for rq in total_request_quality:
                total_rate_quality += int(rq.quality_of_work)
                for i in data:
                    if rq.quality_of_work == i:
                        quality_of_work[i] += int(rq.quality_of_work)
            if total_request_quality:
                average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
            else:
                average_quality_rate = 0

            # tien do trung binh
            total_request_process = self.env['request.request'].search(
                [('closed', '=', True), ('assign_department', '=', department.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('progress_rate', '!=', '0')])
            total_rate_process = 0
            progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

            for rq in total_request_process:
                total_rate_process += int(rq.progress_rate)
                for i in data:
                    if rq.progress_rate == i:
                        progress_rate[i] += int(rq.progress_rate)
            if total_request_process:
                average_progress_rate = round(total_rate_process / len(total_request_process), 1)
            else:
                average_progress_rate = 0

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy thông tin thống kê thành công!'),
                'count_rq_not_done': len(not_done),
                'count_rq_done': len(done),
                'count_rq_enough_due': len(enough_due),
                'count_rq_over_due': len(over_due),
                'average_attitude_rate': average_attitude_rate,
                'average_quality_rate': average_quality_rate,
                'personal_attitude': personal_attitude,
                'quality_of_work': quality_of_work,
                'average_progress_rate': average_progress_rate,
                'count_rq_over_due_urgency': len(count_rq_over_due_urgency),
                'count_rq_over_due_important': len(count_rq_over_due_important),
                'count_rq_over_due_extremely_important': len(count_rq_over_due_extremely_important),
                'count_rq_enough_due_urgency': len(count_rq_enough_due_urgency),
                'count_rq_enough_due_important': len(count_rq_enough_due_important),
                'count_rq_enough_due_extremely_important': len(count_rq_enough_due_extremely_important),
                'count_rq_not_done_urgency': len(count_rq_not_done_urgency),
                'count_rq_not_done_important': len(count_rq_not_done_important),
                'count_rq_not_done_extremely_important': len(count_rq_not_done_extremely_important),
                'count_rq_not_done_over_due': len(count_rq_not_done_over_due),
                'count_rq_not_done_usually': len(count_rq_not_done_usually),
                'count_rq_normal_enough_due': len(count_rq_normal_enough_due),
                'count_rq_normal_over_due': len(count_rq_normal_over_due),
                'count_rq_not_done_enough_due': len(count_rq_not_done_enough_due),
            }
            return return_data
        if type == 'project':
            project = self.env['bas.project.management'].search([('id', '=', param)])

            not_done = self.env['request.request'].search([('closed', '=', False), ('flag_cancel', '=', False),
                                                                  ('project_management_id', '=', project.id),
                                                                  ('date_created', '>=', date1)], order='id desc')

            done = self.env['request.request'].search([('closed', '=', True),
                                                              ('project_management_id', '=', project.id),
                                                              ('actual_completion_date', '>=', date1),
                                                              ('actual_completion_date', '<=', date2)], order='id desc')

            over_due = self.env['request.request'].search(
                [('actual_completion_date', '>=', date1), ('closed', '=', False),
                 ('project_management_id', '=', project.id), ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)], order='id desc').filtered(
                lambda x: x.deadline_date < x.actual_completion_date)

            enough_due = self.env['request.request'].search(
                [('actual_completion_date', '>=', date1), ('closed', '=', True),
                 ('project_management_id', '=', project.id), ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False), ('actual_completion_date', '!=', False)], order='id desc').filtered(
                lambda x: x.deadline_date >= x.actual_completion_date)

            count_rq_normal_enough_due = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '1'),
                 ('closed', '=', True), ('project_management_id', '=', project.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(
                lambda x: x.deadline_date >= x.actual_completion_date)
            count_rq_normal_over_due = self.env['request.request'].search(
                [('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 ('default_urgency', '=', '1'),
                 ('closed', '=', True), ('project_management_id', '=', project.id),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False)
                 ]).filtered(
                lambda x: x.deadline_date < x.actual_completion_date)

            # total_request = self.env['request.request'].search([('project_management_id', '=', project.id)], order='id desc')

            # total_request = (not_done | done).sorted(key='id', reverse=True)
            # thai doi trung binh
            total_request_attitude = self.env['request.request'].search(
                [('closed', '=', True), ('project_management_id', '=', project.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('personal_attitude', '!=', '0')])
            total_rate_attitude = 0
            personal_attitude = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}
            for rq in total_request_attitude:
                total_rate_attitude += int(rq.personal_attitude)
                for i in data:
                    if rq.personal_attitude == i:
                        personal_attitude[i] += int(rq.personal_attitude)
            if total_request_attitude:
                average_attitude_rate = round(total_rate_attitude / len(total_request_attitude), 1)
            else:
                average_attitude_rate = 0

            # chat luong trung binh
            total_request_quality = self.env['request.request'].search(
                [('closed', '=', True), ('project_management_id', '=', project.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('quality_of_work', '!=', '0')])
            total_rate_quality = 0
            quality_of_work = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

            for rq in total_request_quality:
                total_rate_quality += int(rq.quality_of_work)
                for i in data:
                    if rq.quality_of_work == i:
                        quality_of_work[i] += int(rq.quality_of_work)
            if total_request_quality:
                average_quality_rate = round(total_rate_quality / len(total_request_quality), 1)
            else:
                average_quality_rate = 0

            # tien do trung binh
            total_request_process = self.env['request.request'].search(
                [('closed', '=', True), ('project_management_id', '=', project.id),
                 ('actual_completion_date', '>=', date1),
                 ('actual_completion_date', '<=', date2),
                 ('deadline_date', '!=', False),
                 ('actual_completion_date', '!=', False),
                 ('progress_rate', '!=', '0')])
            total_rate_process = 0
            progress_rate = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0}

            for rq in total_request_process:
                total_rate_process += int(rq.progress_rate)
                for i in data:
                    if rq.progress_rate == i:
                        progress_rate[i] += int(rq.progress_rate)
            if total_request_process:
                average_progress_rate = round(total_rate_process / len(total_request_process), 1)
            else:
                average_progress_rate = 0

            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy thông tin thống kê thành công!'),
                'count_rq_not_done': len(not_done),
                'count_rq_done': len(done),
                'count_rq_enough_due': len(enough_due),
                'count_rq_over_due': len(over_due),
                'average_attitude_rate': average_attitude_rate,
                'average_quality_rate': average_quality_rate,
                'personal_attitude': personal_attitude,
                'quality_of_work': quality_of_work,
                'average_progress_rate': average_progress_rate,
                'count_rq_normal_enough_due': len(count_rq_normal_enough_due),
                'count_rq_normal_over_due': len(count_rq_normal_over_due)
            }
            return return_data

    # Thống kê Chi tiết tiến độ, đánh giá công việc
    def statistical_progress_rating_detail(self, date_type, type, rate, param, limit, page):
        if type == 'user':
            user = self.sudo().search([('id', '=', param)])
            arr_rate = ['1', '2', '3', '4', '5']
            if rate:
                arr_rate = [rate]

            date1 = False
            date2 = False
            if date_type == 'current_week':
                dt = datetime.strptime(str(date.today()), '%Y-%m-%d')
                date1 = dt - timedelta(days=dt.weekday())
                date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_week':
                dt = datetime.strptime(str(date.today() - timedelta(days=7)), '%Y-%m-%d')
                date1 = dt - timedelta(days=dt.weekday())
                date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'current_month':
                date1 = datetime.strptime(str(date.today().replace(day=1)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, date1.month)
                date2 = datetime(date1.year, date1.month, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_month':
                date2 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=1)), '%Y-%m-%d') + timedelta(
                    hours=23, minutes=59, seconds=59, microseconds=999999)
                date1 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=date2.day)), '%Y-%m-%d')

            if date_type == 'current_quarter':
                current_date = datetime.now()
                currQuarter = (current_date.month - 1) / 3 + 1
                date1 = datetime(current_date.year, 3 * int(currQuarter) - 2, 1)
                date2 = datetime(current_date.year, 3 * int(currQuarter) + 1, 1) + timedelta(days=-1, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_quarter':
                current_date = datetime.now()
                currQuarter = (current_date.month - 1) / 3 + 1
                date1 = datetime(current_date.year, 3 * int(currQuarter - 1) - 2, 1)
                date2 = datetime(current_date.year, 3 * int(currQuarter-1) + 1, 1) + timedelta(days=-1, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'first_six_month':
                date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, 6)
                date2 = datetime(date1.year, 6, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_six_month':
                date1 = datetime.strptime(str(date.today().replace(day=1, month=7)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, 12)
                date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'year':
                date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, 12)
                date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)
            if not date1 or not date2:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Không tìm thấy ngày tháng truyền vào!',
                }

            rate_star_rq = self.env['request.request'].search(
                [('user_id', '=', user.id), ('progress_rate', 'in', arr_rate),
                 ('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 '|', ('personal_attitude', '!=', '0'), ('quality_of_work', '!=', '0')], limit=limit, order='id desc')

            list_rate_rq = []
            for rq in rate_star_rq:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', rq.hr_rate_id.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')], limit=1)
                avatar_url = attachment.datas
                res = {
                    'id': rq.id,
                    'name_request': rq.name_request or '',
                    'progress_rate': rq.progress_rate,
                    'time_rate': rq.time_rate.strftime('%Y-%m-%d %H:%M:%S') if rq.time_rate else '',
                    'comment': rq.comment or '',
                    'hr_rate_id': rq.hr_rate_id.id or '',
                    'hr_rate_name': rq.hr_rate_id.name or '',
                    'avatar_url': avatar_url
                }
                list_rate_rq.append(res)

            list_rate_rq_order = []
            number_page = int(len(rate_star_rq) / limit)
            if len(rate_star_rq) % limit != 0:
                number_page += 1
            if page == 1 and len(rate_star_rq) == 1:
                list_rate_rq_order = list_rate_rq[:1]
            if page == 1 and len(rate_star_rq) >= limit and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq[:limit]
            if page == 1 and len(rate_star_rq) < limit and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq
            if page > 1 and page <= number_page and page * limit < len(rate_star_rq) and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq[(page - 1) * limit: page * limit]
            if page > 1 and page <= number_page and page * limit >= len(rate_star_rq) and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq[(page - 1) * limit:]
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy danh sách thông tin chi tiết đánh giá tiến độ thành công!'),
                'list_rate_rq': list_rate_rq_order,
                'total_record': len(list_rate_rq)
            }
            if not list_rate_rq:
                return_data['last_page'] = True
            if list_rate_rq_order and rate_star_rq:
                if list_rate_rq_order[-1]['id'] == rate_star_rq[-1].id:
                    return_data['last_page'] = True
            return return_data

        if type == 'department':
            department = self.env['hr.department'].sudo().search([('id', '=', param)])
            arr_rate = ['1', '2', '3', '4', '5']
            if rate:
                arr_rate = [rate]

            date1 = False
            date2 = False
            if date_type == 'current_week':
                dt = datetime.strptime(str(date.today()), '%Y-%m-%d')
                date1 = dt - timedelta(days=dt.weekday())
                date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_week':
                dt = datetime.strptime(str(date.today() - timedelta(days=7)), '%Y-%m-%d')
                date1 = dt - timedelta(days=dt.weekday())
                date2 = date1 + timedelta(days=6, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'current_month':
                date1 = datetime.strptime(str(date.today().replace(day=1)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, date1.month)
                date2 = datetime(date1.year, date1.month, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_month':
                date2 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=1)), '%Y-%m-%d') + timedelta(
                    hours=23, minutes=59, seconds=59, microseconds=999999)
                date1 = datetime.strptime(str(date.today().replace(day=1) - timedelta(days=date2.day)), '%Y-%m-%d')

            if date_type == 'current_quarter':
                current_date = datetime.now()
                currQuarter = (current_date.month - 1) / 3 + 1
                date1 = datetime(current_date.year, 3 * int(currQuarter) - 2, 1)
                date2 = datetime(current_date.year, 3 * int(currQuarter) + 1, 1) + timedelta(days=-1, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_quarter':
                current_date = datetime.now()
                currQuarter = (current_date.month - 1) / 3 + 1
                date1 = datetime(current_date.year, 3 * int(currQuarter - 1) - 2, 1)
                date2 = datetime(current_date.year, 3 * int(currQuarter-1) + 1, 1) + timedelta(days=-1, hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'first_six_month':
                date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, 6)
                date2 = datetime(date1.year, 6, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'last_six_month':
                date1 = datetime.strptime(str(date.today().replace(day=1, month=7)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, 12)
                date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)

            if date_type == 'year':
                date1 = datetime.strptime(str(date.today().replace(day=1, month=1)), '%Y-%m-%d')
                rng = calendar.monthrange(date1.year, 12)
                date2 = datetime(date1.year, 12, rng[1]) + timedelta(hours=23, minutes=59, seconds=59, microseconds=999999)
            if not date1 or not date2:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Không tìm thấy ngày tháng truyền vào!',
                }

            rate_star_rq = self.env['request.request'].search(
                [('assign_department', '=', department.id), ('progress_rate', 'in', arr_rate),
                 ('actual_completion_date', '<=', date2), ('actual_completion_date', '>=', date1),
                 '|', ('personal_attitude', '!=', '0'), ('quality_of_work', '!=', '0')], limit=limit, order='id desc')

            list_rate_rq = []
            for rq in rate_star_rq:
                attachment = self.env['ir.attachment'].sudo().search(
                    [('res_id', '=', rq.hr_rate_id.partner_id.id), ('res_field', '=', 'image_128'),
                     ('res_model', '=', 'res.partner')], limit=1)
                avatar_url = attachment.datas
                res = {
                    'id': rq.id,
                    'name_request': rq.name_request or '',
                    'progress_rate': rq.progress_rate,
                    'time_rate': rq.time_rate.strftime('%Y-%m-%d %H:%M:%S') if rq.time_rate else '',
                    'comment': rq.comment or '',
                    'hr_rate_id': rq.hr_rate_id.id or '',
                    'hr_rate_name': rq.hr_rate_id.name or '',
                    'avatar_url': avatar_url
                }
                list_rate_rq.append(res)

            list_rate_rq_order = []
            number_page = int(len(rate_star_rq) / limit)
            if len(rate_star_rq) % limit != 0:
                number_page += 1
            if page == 1 and len(rate_star_rq) == 1:
                list_rate_rq_order = list_rate_rq[:1]
            if page == 1 and len(rate_star_rq) >= limit and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq[:limit]
            if page == 1 and len(rate_star_rq) < limit and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq
            if page > 1 and page <= number_page and page * limit < len(rate_star_rq) and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq[(page - 1) * limit: page * limit]
            if page > 1 and page <= number_page and page * limit >= len(rate_star_rq) and len(rate_star_rq) != 1:
                list_rate_rq_order = list_rate_rq[(page - 1) * limit:]
            return_data = {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Lấy danh sách thông tin chi tiết đánh giá tiến độ thành công!'),
                'list_rate_rq': list_rate_rq_order,
                'total_record': len(list_rate_rq)
            }
            if not list_rate_rq:
                return_data['last_page'] = True
            if list_rate_rq_order and rate_star_rq:
                if list_rate_rq_order[-1]['id'] == rate_star_rq[-1].id:
                    return_data['last_page'] = True
            return return_data

    def change_user_language(self, language):
        if len(language) != 2:
            raise ValidationError(_("Language Code Is Wrong!"))

        if not tag_is_valid(language):
            raise ValidationError(_("Language Code Is Not Defined!"))

        if self.env.user.current_language == language:
            return _("Change Language Successful.")

        lang = 'vi_VN'
        if language == 'en':
            lang = 'en_US'

        self.env.user.write({
            "current_language": language,
            "lang": lang
        })

        return _("Change Language Successful.")
