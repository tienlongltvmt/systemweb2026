# -*- coding:utf-8 -*-
from datetime import datetime
from odoo import fields, models, api
import logging
from odoo.exceptions import ValidationError, UserError
import pytz

_logger = logging.getLogger(__name__ + ' [SYNC EMPLOYEE]')
position_inactive = '99999999'

class HrPosition(models.Model):
    _name = "hr.position"
    _description = 'Chức danh công việc'
    # hr.job: Vị trí công việc

    code = fields.Char('Mã')
    name = fields.Char('Tên')
    name_short = fields.Char('Tên viết tắt')
    active = fields.Boolean('Active', default=True)
    job_id = fields.Many2one('hr.job', string="Vị trí công việc")

    @api.constrains('code', 'company_id')
    def _check_unique_code(self):
        for job in self:
            if job.code:
                domain = [
                    ('code', '=', job.code),
                    ('id', '!=', job.id),
                ]
                duplicate_jobs = self.with_context(active_test=False).search_count(domain)
                if duplicate_jobs > 0:
                    raise ValidationError(f"Trùng mã chức danh {job.code}!")

    def action_update_from_sap(self, record):
        job_obj = self.env['hr.job'] # Vị trí công việc
        hr_position_obj = self.env['hr.position'] # Chức danh

        job_code = record.get('JobCode', False)
        if not job_code:
            return False

        hr_position_domain = [
            ('code', '=', job_code)
        ]
        hr_position_id = hr_position_obj.with_context(active_test=False).search(hr_position_domain,
                                                                limit=1) or False

        position_code = record.get('describePos', False)
        hr_job_id = job_obj.with_context(active_test=False).search(
            [('code', '=', position_code)], limit=1).id or False
        active = self.__get_active(record)

        val = {
            'name': record.get('JobName', ''),
            'code': record.get('JobCode', ''),
            'name_short': record.get('JobAbb', ''),
            'job_id': hr_job_id,
            'active': active
        }

        if hr_position_id:
            hr_position_id.write(val)
        else:
            hr_position_id = hr_position_obj.create(val)
        return hr_position_id

    def __get_active(self, record):
        local = pytz.timezone('Asia/Ho_Chi_Minh')
        local_date = pytz.utc.localize(datetime.now()).astimezone(local)
        now_integer = int(local_date.strftime('%Y%m%d'))
        valid_to = record.get('ValidTo', False)
        valid_from = record.get('ValidFrom', False)
        if valid_from and now_integer < valid_from:
            return False
        elif valid_to and now_integer > valid_to:
            return False
        else:
            return True


class HrEmployeePosition(models.Model):
    _name = "hr.employee.position"
    _description = 'Hr Employee Position'

    employee_id = fields.Many2one('hr.employee', 'Employee', required=True)
    employee_code = fields.Char(required=True)
    name = fields.Char(required=True)
    job_title = fields.Char()
    work_email = fields.Char()
    image_1920 = fields.Image()
    job_id = fields.Many2one('hr.job', 'Job', required=True)
    department_id = fields.Many2one('hr.department', 'Department', required=True)
    employee_status = fields.Selection([('0', 'WithDrawn'), ('1', 'Inactive'), ('2', 'Retiree'), ('3', 'Active')],
                                       default='3', string='Trạng thái')
    rank = fields.Char(string='Rank')
    rankgroup = fields.Char(string='RankGroup')
    rank_id = fields.Many2one('hr.employee.rank')
    rank_group_id = fields.Many2one('hr.employee.rank.group')
    manager_id = fields.Many2one('hr.employee', string='Manager')
    manager_job_id = fields.Many2one('hr.job', 'Manager Job')
    manager_department_id = fields.Many2one('hr.department', 'Manager Department')
    manage_code = fields.Char(string='Manage code')

    # thêm mới 3 trường phục vụ PP
    pit_code = fields.Char(string='mã số thuế')
    social_insurance_no = fields.Char(string='số BHXH')
    address_office = fields.Char(string='Địa chỉ làm việc')
    personal_address = fields.Char(string='Địa chỉ')
    marital_status = fields.Char(string='Tình trạng hôn nhân')
    contract_type = fields.Char(string='Loại hợp đồng')
    hr_position_id = fields.Many2one('hr.position', 'Chức danh')

    #   Thêm mới 2 trường nhận dữ liệu từ SAP phục vụ HR Potal
    start_date = fields.Date(string="Ngày bắt đầu làm việc")
    end_date = fields.Date(string="Ngày kết thúc làm việc")

    def _prepare_user_group_department_vals(self):
        return {
            'position_employee_id': self.id,
            'department_id': self.department_id.id,
            'job_id': self.job_id.id,
            'is_main_department': self.department_id.id == self.employee_id.department_id.id
        }

    def _prepare_user_department_role_vals(self):
        return {
            'department_id': self.department_id.id,
            'user_id': self.employee_id.user_id.id,
        }

    def _create_or_link_user_group_department(self, update=False):
        """

        @return:
        """
        user_group_department = self.env['bas.group.department']
        current_group = user_group_department
        if update:
            user_group_department_domain = [
                ('user_id', '=', self.employee_id.user_id.id),
                ('position_employee_id', '=', self.id)
            ]
            current_group = user_group_department.search(user_group_department_domain)
        if not current_group:
            user_group_department_domain = [
                ('user_id', '=', self.employee_id.user_id.id),
                ('department_id', '=', self.department_id.id),
                ('position_employee_id', '=', False)
            ]
            current_group = user_group_department.search(user_group_department_domain)

        department_group_vals = self._prepare_user_group_department_vals()
        if current_group:
            if len(current_group.ids) > 1:
                # Remove unused user role for department
                # Because each department, user only have one role actually
                current_group[1:].unlink()
                current_group = current_group[0]
            current_group.write(department_group_vals)
            return current_group
        else:

            department_group_vals.update(department_id=self.department_id.id,
                                         user_id=self.employee_id.user_id.id,
                                         group_id=self.env.ref('sz2_servicedesk_customize.bas_group_expert').id)
            return user_group_department.create(department_group_vals)

    def _create_or_link_user_group_department_pp(self, update=False):
        """

        @return:
        """
        user_group_department_pp = self.env['bas.group.department.pp']
        current_group_pp = user_group_department_pp
        if update:
            user_group_department_domain = [
                ('user_id', '=', self.employee_id.user_id.id),
                ('position_employee_id', '=', self.id)
            ]
            current_group_pp = user_group_department_pp.search(user_group_department_domain)
        if not current_group_pp:
            user_group_department_domain = [
                ('user_id', '=', self.employee_id.user_id.id),
                ('department_id', '=', self.department_id.id),
                ('position_employee_id', '=', False)
            ]
            current_group_pp = user_group_department_pp.search(user_group_department_domain)

        department_group_pp_vals = self._prepare_user_group_department_vals()
        if current_group_pp:
            if len(current_group_pp.ids) > 1:
                # Remove unused user role for department
                # Because each department, user only have one role actually
                current_group_pp[1:].unlink()
                current_group = current_group_pp[0]
            current_group_pp.write(department_group_pp_vals)
            print('-----------------------update 1 pp--------------------------')
            return current_group_pp
        else:

            department_group_pp_vals.update(department_id=self.department_id.id,
                                            user_id=self.employee_id.user_id.id,
                                            group_id=self.env.ref('sz2_servicedesk_customize.bas_group_expert').id)
            print('-----------------------update 2 pp--------------------------')

            return user_group_department_pp.create(department_group_pp_vals)

    def _create_or_link_user_roles(self, update=False):
        """

        @return:
        """
        department_role_obj = self.env['res.user.department_roles']
        department_roles = False
        if update:
            department_role_domain = [
                ('user_id', '=', self.employee_id.user_id.id),
                ('department_id', '=', self.department_id.id),
                ('position_employee_id', '=', self.id)
            ]
            department_roles = department_role_obj.search(department_role_domain)

        department_role_vals = self._prepare_user_department_role_vals()
        if department_roles and len(department_roles) >= 1:
            for d_r in department_roles:
                d_r.write(department_role_vals)
            print('-----------------------update 1 department roles--------------------------')
            if not self.employee_id.user_id.current_department_id:
                self.employee_id.user_id.current_department_id = self.department_id.id
            return department_roles
        else:
            department_role_vals.update(department_id=self.department_id.id,
                                        user_id=self.employee_id.user_id.id,
                                        role_id=self.env.ref('sz_user_roles.res_roles_general_employee').id,
                                        position_employee_id=self.id)
            print('-----------------------update 2 department roles--------------------------')
            if not self.employee_id.user_id.current_department_id:
                self.employee_id.user_id.current_department_id = self.department_id.id
            return department_role_obj.create(department_role_vals)

    def _delete_user_group_department(self):
        """

        @return:
        """
        user_group_department = self.env['bas.group.department']
        current_group = user_group_department.search([
            ('user_id', '=', self.employee_id.user_id.id),
            ('position_employee_id', '=', self.id)
        ])
        if not current_group:
            # Not need to delete user group department
            return True
        current_user = self.employee_id.user_id
        if current_user.user_department_id.id == current_group.department_id.id:
            current_user.auto_change_department(deselected_department_id=current_group.department_id.id)
        return current_group.unlink()

    def _delete_user_group_department_pp(self):
        """

        @return:
        """
        user_group_department_pp = self.env['bas.group.department.pp']
        current_group_pp = user_group_department_pp.search([
            ('user_id', '=', self.employee_id.user_id.id),
            ('position_employee_id', '=', self.id)
        ])
        if not current_group_pp:
            # Not need to delete user group department
            return True
        current_user = self.employee_id.user_id
        if current_user.user_department_id.id == current_group_pp.department_id.id:
            current_user.auto_change_department(deselected_department_id=current_group_pp.department_id.id)
        print('-----------------------delete pp--------------------------')
        return current_group_pp.unlink()

    def _delete_user_roles(self):
        department_roles = self.env['res.user.department_roles']
        current_department_roles = department_roles.search([
            ('user_id', '=', self.employee_id.user_id.id),
            ('department_id', '=', self.department_id.id)
        ])
        if not current_department_roles:
            return True
        current_user = self.employee_id.user_id
        if current_user.current_department_id.id == self.department_id.id:
            current_user.auto_change_current_department_id(deselected_department_id=self.department_id.id)
        print('-----------------------delete permissions roles--------------------------')
        for i in department_roles:
            i.unlink()
    def _add_role_for_user_from_employee_position(self, role_id):
        department_role_obj = self.env['res.user.department_roles']

        add_role = department_role_obj.create(
            {
                'department_id': self.department_id.id,
                'user_id': self.employee_id.user_id.id,
                'role_id': role_id,
                'position_employee_id': self.id
            })
        if add_role:
            _logger.info(f"Add Role ID = {role_id} for Employee {self.employee_id.work_email} Successful.")
        else:
            _logger.warning(f"Add Role ID = {role_id} for Employee {self.employee_id.work_email} Failed!")

    @api.model
    def create(self, vals):
        res = super(HrEmployeePosition, self).create(vals)
        if res.employee_status == '3':
            res._create_or_link_user_group_department()
            res._create_or_link_user_group_department_pp()
            res._create_or_link_user_roles()
        return res

    def write(self, val):
        res = super(HrEmployeePosition, self).write(val)
        if self.employee_status == '3':
            self._create_or_link_user_group_department(update=True)
            self._create_or_link_user_group_department_pp(update=True)
            self._create_or_link_user_roles(update=True)
        else:
            self._delete_user_group_department()
            self._delete_user_group_department_pp()
            self._delete_user_roles()
        return res


class HrEmployee(models.Model):
    _inherit = "hr.employee"

    employee_position_ids = fields.One2many('hr.employee.position', 'employee_id', 'Positions')
    rank = fields.Char(string='Rank')
    rankgroup = fields.Char(string='Rank group')
    pit_code = fields.Char(string='mã số thuế')
    social_insurance_no = fields.Char(string='số BHXH')
    address_office = fields.Char(string='Địa chỉ làm việc')
    personal_address = fields.Char(string='Địa chỉ')
    marital_status = fields.Char(string='Tình trạng hôn nhân')
    contract_type = fields.Char(string='Loại hợp đồng')
    hr_position_id = fields.Many2one('hr.position', 'Chức danh')

    #   Thêm mới 2 trường nhận dữ liệu từ SAP phục vụ HR Potal
    start_date = fields.Date(string="Ngày bắt đầu làm việc")
    end_date = fields.Date(string="Ngày kết thúc làm việc")


class HrEmployeeBase(models.AbstractModel):
    _inherit = "hr.employee.base"

    employee_status = fields.Selection([('0', 'WithDrawn'), ('1', 'Inactive'), ('2', 'Retiree'), ('3', 'Active')],
                                       default='3', string='Trạng thái')
    job_ids = fields.Many2many('hr.job', 'hr_employee_hr_job_rel', 'employee_id', 'job_id', 'Jobs')
    rank = fields.Char(string='Rank')
    rankgroup = fields.Char(string='RankGroup')
    pit_code = fields.Char(string='mã số thuế')
    social_insurance_no = fields.Char(string='số BHXH')
    address_office = fields.Char(string='Địa chỉ làm việc')
    personal_address = fields.Char(string='Địa chỉ')
    marital_status = fields.Char(string='Tình trạng hôn nhân')
    contract_type = fields.Char(string='Loại hợp đồng')
    hr_position_id = fields.Many2one('hr.position', 'Chức danh')

    #   Thêm mới 2 trường nhận dữ liệu từ SAP phục vụ HR Potal
    start_date = fields.Date(string="Ngày bắt đầu làm việc")
    end_date = fields.Date(string="Ngày kết thúc làm việc")

    def init(self):
        translate_terms = self.env['ir.translation'].search([('src', '=', 'Badge ID')])
        if translate_terms:
            translate_terms.value = 'Mã nhân viên'

    @api.model
    def get_already_exist_employee(self, barcode, work_email):
        employee_obj = self.env['hr.employee']
        employee = employee_obj.search(
            [('barcode', '=', barcode), '|', ('active', '=', True), ('active', '=', False)],
            limit=1)
        # check thêm nếu có nhân viên với email trùng và barcode chưa có thì cập nhật vào thằng đó
        if not employee:
            if work_email and work_email != '':
                employee = employee_obj.search(
                    [('work_email', '=', work_email), '|', ('active', '=', True), ('active', '=', False)],
                    limit=1)
        return employee

    def get_employee_rank(self, keyword, model):
        domain = [('name', '=', keyword)]
        return self.env[model].search(domain).id

    def _get_gender(self, gender):
        if int(gender) == 1:
            gender = 'male'
        elif int(gender) == 2:
            gender = 'female'
        return gender

    def _get_main_department(self, x):
        return x.is_main_department is True

    def action_update_from_sap(self, i):
        start_time = datetime.now()
        work_email = False
        if i.get('WorkEmail', ''):
            work_email = str(i['WorkEmail']).lower()
        mainpernr = i.get('MainPernr', False)
        pernr = i.get('Pernr', False)
        barcode = mainpernr or pernr
        employee = self.get_already_exist_employee(barcode, work_email)
        user = self.env['res.users'].with_context(active_test=False).search([('login', '=', work_email)], limit=1)

        # Chưa có nhân viên thì tạo nhân viên
        if not employee:
            employee = self._create_employee(self._get_val_create(i), user)
        else:
            # Cập nhật thông tin nhân viên
            # Nếu mã nhân viên trùng với mã chính đồng bộ về thì mới cập nhật thông tin nhân viên
            # (or trường hợp barcode null thì mặc định đẩy mainper về)
            check_experiential = False
            if pernr[0:3] == '003':
                check_experiential = True
            employee_vals = self._get_val_write(i, employee, check_experiential)
            rank = i.get('StaffRank', False)
            rankgroup = i.get('StaffRankGroup', False)
            employee_vals.update({
                'rank': rank,
                'rankgroup': rankgroup,
                'rank_id': self.get_employee_rank(rank, 'hr.employee.rank'),
                'rank_group_id': self.get_employee_rank('Cấp ' + str(rankgroup), 'hr.employee.rank.group'),
            })
            # Thuyên chuyển 3 bên
            if not employee.barcode or employee.barcode == pernr or check_experiential:
                employee = self._update_employee(employee_vals, employee, user)

        # tạo, update position
        # thêm check theo phòng ban để tránh bị exception
        department_id = self.env['hr.department'].with_context(
            active_test=False
        ).search([('code', '=', i.get('DepartmentID', False))], limit=1).id or False
        job_id = self.env['hr.job'].with_context(
            active_test=False
        ).search([('code', '=', i.get('Position', False))], limit=1).id

        if department_id and job_id:
            position = self._create_employee_position(employee, self._get_val_position(i))
            try:
                self._sync_permission_mtn_val(position, employee)
            except:
                _logger.info("Sync MTN permissions error")

        else:
            _logger.warning("Don't have department or job to create position. "
                            "Please sync SAP Position & SAP Department first!")
            position = self.env['hr.employee.position']

        employee_user = employee.user_id
        if not employee_user.user_department_id.id and \
                employee.department_id.id in employee_user.group_department_ids.mapped('department_id').ids:
            employee.user_id.write({'user_department_id': employee.department_id.id})
        # nếu ko khớp thông tin thì cập nhật thông tin department trong danh sách vào
        # đoạn này vẫn để lại để sau này check lỗi
        if employee_user.user_department_id.id not in employee_user.group_department_ids.mapped('department_id').ids:
            employee.user_id.write({'user_department_id': employee_user.group_department_ids[0].mapped(
                'department_id').id if employee_user.group_department_ids else False})

        _logger.info(f'Successful for sync employee {employee.name} with position {position.employee_code} in '
                     f'{(datetime.now() - start_time).total_seconds()} seconds')

        if employee_user.current_department_id.id not in employee_user.department_role_ids.mapped('department_id').ids:
            main_department_roles = [x for x in employee_user.department_role_ids if self._get_main_department(x)]
            employee.user_id.write({'current_department_id': main_department_roles[0].mapped(
                'department_id').id if main_department_roles else employee_user.department_role_ids[0].mapped(
                 'department_id').id if employee_user.department_role_ids else False})

        # Cập nhật trạng thái nhân viên theo danh sách trọng thái position
        employee_status, active = self._get_status_employee(employee)
        if active != employee.active or employee_status != employee.employee_status or active != user.active:
            employee.write({
                'active': active,
                'employee_status': employee_status
            })
            employee.user_id.write({
                'active': active
            })

        #   Check end_date again
        search_employee_position = self.env['hr.employee.position'].search([('employee_id', '=', employee.id),
                                                                            ('end_date', '=', False)])
        if search_employee_position and employee.end_date:
            employee.write({
                'end_date': False
            })

        #   Check Email Res Partner Null
        if user.partner_id:
            if '@' in employee.work_email and not user.partner_id.email:
                user.partner_id.write({
                    'email': employee.work_email
                })
        else:
            if employee.user_id and employee.user_id.partner_id and employee.work_email and not employee.user_id.partner_id.email:
                employee.user_id.partner_id.write({'email': employee.work_email})


    def _get_val_create(self, i):
        work_email = False
        if i.get('WorkEmail', ''):
            work_email = str(i['WorkEmail']).lower()
        department_obj = self.env['hr.department']
        hr_obj = self.env['hr.job']
        department_id = None
        if i.get('DepartmentID', False):
            department_id = department_obj.with_context(active_test=False).search(
                [('code', '=', i.get('DepartmentID', False))], limit=1).id or False
        job_id = False
        if i.get('Position', False):
            job_id = hr_obj.with_context(active_test=False).search([('code', '=', i.get('Position', False))],
                                                                   limit=1).id or False
        mainpernr = i.get('MainPernr', False)
        pernr = i.get('Pernr', False)
        barcode = mainpernr or pernr
        employee_status = str(i.get('Active', ''))
        image_1920 = i.get('Image', False)
        rank = i.get('StaffRank', False)
        rankgroup = i.get('StaffRankGroup', False)
        manager_email = i.get('ManagerAdUser', False)
        private_email = i.get('PersonalEmail', False)
        date_join_company = i.get('JoinDate', False)
        birthday = i.get('Birthday', False)
        gender = i.get('Gender', False)
        work_phone = i.get('MobilePhone', False)
        mobile_phone = i.get('MobilePhone', False)
        pit_code = i.get('pitCode', False)
        social_insurance_no = i.get('socialInsuranceNo', False)
        start_date = i.get('start_date', False)
        end_date = i.get('end_date', False)
        address_office = i.get('addressOffice', False)
        personal_address = i.get('addressPersonal', '')
        marital_status = i.get('maritalStatus', '')
        contract_type = i.get('contractType', '')

        if date_join_company:
            date_join_company = self.convert_int_to_date(str(date_join_company))
        if birthday:
            birthday = self.convert_int_to_date(str(birthday))
        manager_employee = self.env['hr.employee']
        if manager_email:
            manager_employee = self.env['hr.employee'].sudo().with_context(active_test=False).search(
                [('work_email', 'ilike', manager_email)], order='id desc', limit=1)
        val = {
            'name': i.get('Name', ''),
            'work_email': work_email,
            'department_id': department_id,
            'job_id': job_id,
            'employee_status': employee_status,
            'image_1920': image_1920,
            'barcode': barcode,
            'rank_id': self.get_employee_rank(rank, 'hr.employee.rank'),
            'rank_group_id': self.get_employee_rank('Cấp ' + str(rankgroup), 'hr.employee.rank.group'),
            'private_email': private_email,
            'date_join_company': date_join_company,
            'gender': self._get_gender(gender),
            'birthday': birthday,
            'start_date': False,
            'end_date': False,
            'work_phone': work_phone,
            'mobile_phone': mobile_phone,
            'coach_id': manager_employee.id,
            'parent_id': manager_employee.id,
            'pit_code': pit_code,
            'social_insurance_no': social_insurance_no,
            'personal_address': personal_address,
            'marital_status': marital_status,
            'contract_type': contract_type,
            'address_office': address_office
        }

        if start_date:
            start_date = self.convert_int_to_date(str(start_date))
            val.update({
                'start_date': start_date,
            })
        if end_date:
            end_date = self.convert_int_to_date(str(end_date))
            val.update({
                'end_date': end_date,
            })

        return val

    def _get_val_write(self, i, employee, check_experiential):
        work_email = False
        if i.get('WorkEmail', ''):
            work_email = str(i['WorkEmail']).lower()
        department_obj = self.env['hr.department']
        hr_obj = self.env['hr.job']
        department_id = False
        if i.get('DepartmentID', False):
            department_id = department_obj.with_context(active_test=False).search(
                [('code', '=', i.get('DepartmentID', False))], limit=1).id or False
        job_id = False
        if i.get('Position', False):
            job_id = hr_obj.with_context(active_test=False).search([('code', '=', i.get('Position', False))],
                                                                   limit=1).id or False
        mainpernr = i.get('MainPernr', False)
        pernr = i.get('Pernr', False)
        need_update_department = False
        if mainpernr == pernr or mainpernr is False:
            need_update_department = True
        barcode = mainpernr or pernr
        employee_status = str(i.get('Active', ''))
        image_1920 = i.get('Image', False)
        rank = i.get('StaffRank', False)
        rankgroup = i.get('StaffRankGroup', False)
        manager_email = i.get('ManagerAdUser', False)
        private_email = i.get('PersonalEmail', False)
        date_join_company = i.get('JoinDate', False)
        birthday = i.get('Birthday', False)
        gender = i.get('Gender', False)
        work_phone = i.get('MobilePhone', False)
        mobile_phone = i.get('MobilePhone', False)
        pit_code = i.get('pitCode', False)
        social_insurance_no = i.get('socialInsuranceNo', False)
        start_date = i.get('start_date', False)
        end_date = i.get('end_date', False)
        address_office = i.get('addressOffice', False)
        personal_address = i.get('addressPersonal', '')
        marital_status = i.get('maritalStatus', '')
        contract_type = i.get('contractType', '')

        if date_join_company:
            date_join_company = self.convert_int_to_date(str(date_join_company))
        if birthday:
            birthday = self.convert_int_to_date(str(birthday))
        manager_user = False
        if manager_email:
            manager_user = self.env['hr.employee'].sudo().with_context(active_test=False).search(
                [('work_email', '=', manager_email.lower())], order='id desc', limit=1)
        val = {
            'name': i.get('Name', ''),
            'work_email': work_email,
            'job_id': job_id,
            'employee_status': employee_status,
            'image_1920': image_1920,
            'barcode': barcode,
            'rank_id': self.get_employee_rank(rank, 'hr.employee.rank'),
            'rank_group_id': self.get_employee_rank('Cấp ' + str(rankgroup), 'hr.employee.rank.group'),
            'private_email': private_email,
            'date_join_company': date_join_company,
            'gender': self._get_gender(gender),
            'birthday': birthday,
            'start_date': False,
            'end_date': False,
            'work_phone': work_phone,
            'mobile_phone': mobile_phone,
            'pit_code': pit_code,
            'social_insurance_no': social_insurance_no,
            'personal_address': personal_address,
            'marital_status': marital_status,
            'contract_type': contract_type,
            'address_office': address_office
        }

        if start_date:
            start_date = self.convert_int_to_date(str(start_date))
            val.update({
                'start_date': start_date,
            })
        if end_date:
            end_date = self.convert_int_to_date(str(end_date))
            val.update({
                'end_date': end_date,
            })

        if check_experiential:
            # if employee.employee_status != '3' and employee_status == '3':
            need_update_department = True
        if need_update_department:
            val.update(department_id=department_id)

        if manager_user and manager_user.id != employee.parent_id.id:
            val.update({
                'parent_id': manager_user.id,
                'coach_id': manager_user.id if manager_user else employee.coach_id.id
            })
        else:
            if barcode == employee.barcode and not manager_user:
                val.update({
                    'parent_id': False,
                    'coach_id': False
                })
        return val

    def _get_status_employee(self, employee):
        employee_status = '0'
        active = False
        for position in employee.employee_position_ids:
            if position.employee_status == '3':
                active = True
                employee_status = '3'
            elif position.employee_status == '1':
                employee_status = '1'
                break
        return employee_status, active

    def _get_val_position(self, i):
        work_email = False
        if i.get('WorkEmail', ''):
            work_email = str(i['WorkEmail']).lower()
        department_obj = self.env['hr.department']
        hr_obj = self.env['hr.job']
        department_id = False
        if i.get('DepartmentID', False):
            department_id = department_obj.with_context(active_test=False).search(
                [('code', '=', i.get('DepartmentID', False))], limit=1).id or False
        job_id = False
        if i.get('Position', False):
            job_id = hr_obj.with_context(active_test=False).search([('code', '=', i.get('Position', False))],
                                                                   limit=1).id or False
        employee_status = str(i.get('Active', ''))
        image_1920 = i.get('Image', False)
        rank = i.get('StaffRank', False)
        rankgroup = i.get('StaffRankGroup', False)
        manager_email = i.get('ManagerAdUser', False)
        pit_code = i.get('pitCode', False)
        social_insurance_no = i.get('socialInsuranceNo', False)
        start_date = i.get('start_date', False)
        end_date = i.get('end_date', False)
        address_office = i.get('addressOffice', False)
        personal_address = i.get('addressPersonal', '')
        marital_status = i.get('maritalStatus', '')
        contract_type = i.get('contractType', '')
        manage_code = i.get('Manager', '')
        manager_user = False

        if manager_email:
            manager_user = self.env['hr.employee'].sudo().with_context(active_test=False).search(
                [('work_email', '=', manager_email.lower())], order='id desc', limit=1)
        val = {
            'employee_status': employee_status,
            'name': i.get('Name', ''),
            'employee_code': i.get('Pernr', False) or i.get('MainPernr', False),
            'work_email': work_email,
            'department_id': department_id,
            'job_id': job_id,
            'rank': rank,
            'rankgroup': rankgroup,
            'rank_id': self.get_employee_rank(rank, 'hr.employee.rank'),
            'rank_group_id': self.get_employee_rank('Cấp ' + str(rankgroup), 'hr.employee.rank.group'),
            'image_1920': image_1920,
            'manager_id': manager_user.id if manager_user else False,
            'manage_code': manage_code,
            'pit_code': pit_code,
            'start_date': False,
            'end_date': False,
            'social_insurance_no': social_insurance_no,
            'personal_address': personal_address,
            'marital_status': marital_status,
            'contract_type': contract_type,
            'address_office': address_office
        }

        if start_date:
            start_date = self.convert_int_to_date(str(start_date))
            val.update({
                'start_date': start_date,
            })
        if end_date:
            end_date = self.convert_int_to_date(str(end_date))
            val.update({
                'end_date': end_date,
            })

        return val

    def _create_employee_position(self, employee, val):
        """

        @param employee:
        @param val:
        @return:
        """
        _logger.info('Getting position for employee...')
        domain = [('employee_id', '=', employee.id), ('employee_code', '=', val['employee_code'])]
        positions = self.env['hr.employee.position'].search(domain)

        if len(positions.ids) > 1:
            _logger.warning(f"Currently, employee's position of {employee.name} is wrong since it's have "
                            f"duplicated position with position code {val['employee_code']}")
            _logger.info("System will delete duplication position now")
            position = positions[0]
            # positions[1:].unlink()
        else:
            position = positions

        val.update({
            'employee_id': employee.id
        })
        if position:
            position.write(val)
            _logger.info(f'Success update position {position.employee_code} to employee {employee.name}')
        else:
            position = self.env['hr.employee.position'].create(val)
            _logger.info(f'Create new position {position.employee_code} for employee {employee.name}')

        # Cập nhật manage_code cho position
        if val.get('manage_code'):
            position.write({'manage_code': val['manage_code']})
            _logger.info(f'Updated manage_code for position {position.employee_code} of employee {employee.name}')
            
        # Cập nhật managerid cho position
        if val.get('manager_id'):
            position.write({'manager_id': val['manager_id']})
            _logger.info(f'Updated manage_id for position {position.employee_code} of employee {employee.name}')

        return position

    def _sync_permission_mtn_val(self, position, employee):
        """

        @return:
        """
        # xử lý au_permissions
        mtn_group_ids = self.env['au.permission'].search([('applicationid', 'in', ['MAINTENANCE','ASSET'])]).mapped('group_ids')
        if mtn_group_ids:
            user_group_department_pp = self.env['bas.group.department.pp']
            mtn_permissions = user_group_department_pp.search([('user_id', '=', employee.user_id.id),
                                                               ('group_id', 'in', mtn_group_ids.mapped(id)),
                                                               ('department_id', '!=', position.department_id.id)])
            mtn_permission_exists = user_group_department_pp.search([('user_id', '=', employee.user_id.id),
                                                               ('group_id', 'in', mtn_group_ids.mapped(id)),
                                                               ('department_id', '=', position.department_id.id)])
            if mtn_permissions:
                for group in mtn_group_ids:
                    mtn_permission = [x for x in mtn_permissions if x.group_id == group.id]
                    if mtn_permission and mtn_permission_exists is None:
                        new_val = {
                            "user_id": employee.user_id.id,
                            "group_id": group.id,
                            "department_id": position.department_id,
                            'is_main_department': position.department_id == employee.department_id.id
                        }
                        user_group_department_pp.create(new_val)
                    if mtn_permission and mtn_permission_exists:
                        mtn_permission_exist = [x for x in mtn_permission_exists if x.group_id == group.id]
                        if mtn_permission and mtn_permission_exist is None:
                            new_val = {
                                "user_id": employee.user_id.id,
                                "group_id": group.id,
                                "department_id": position.department_id,
                                'is_main_department': position.department_id == employee.department_id.id
                            }
                            user_group_department_pp.create(new_val)

        # xử lý res_permissions
        mtn_permissions_ids = self.env['res.permissions'].search(['|', ('code', 'like', 'MTN_%'), ('code', 'like','ASSET_%')]).mapped('id')
        if mtn_permissions_ids:
            self.env.cr.execute("Select role_id from res_role_permission_rel where permission_id in %s;", (tuple(mtn_permissions_ids),))
            department_role_obj = self.env['res.user.department_roles']
            for d in self.env.cr.dictfetchall():
                mtn_permission = department_role_obj.search([("user_id", "=", position.employee_id.user_id.id),
                                                            ("role_id", "=", d['role_id']),
                                                            ("department_id", "!=", position.department_id.id)])
                mtn_permission_exist = department_role_obj.search([("user_id", "=", position.employee_id.user_id.id),
                                                                ("role_id", "=", d['role_id']),
                                                                ("department_id", "=", position.department_id.id)])
                if mtn_permission and mtn_permission_exist is None:
                    department_role_obj.create(
                        {
                            'department_id': position.department_id.id,
                            'user_id': position.employee_id.user_id.id,
                            'role_id': d['role_id'],
                            'position_employee_id': position.id
                        })
        return False

    # tạo nhân viên và users
    @api.model
    def _create_employee(self, val, user):
        if not user:
            user = self.env['res.users'].create({
                'name': val.get('name', ''),
                'login': val.get('work_email', ''),
            })
        if not user.employee_id:
            user.action_create_employee()
        user.employee_id.write(val)
        _logger.info(f'Created new employee for user {user.name}')
        return user.employee_id

    # update nhân viên và users
    @api.model
    def _update_employee(self, val, employee, user):
        # check lại employee đã có user chưa,
        if not user:
            user = self.env['res.users'].create({
                'name': val.get('name', ''),
                'login': val.get('work_email', ''),
            })
            _logger.info(f"Created new user for employee {employee.name}")

        if employee.user_id.id != user.id:
            if employee.user_id.id:
                employee.user_id.active = False
            wrong_employees = user.employee_ids
            if wrong_employees:
                wrong_employees.write({'user_id': False, 'active': False})

            val.update({
                'user_id': user.id
            })
        # Cập nhật thông tin nhân viên
        employee.write(val)

        _logger.info(f"Updated employee {employee.name} with user {user.name}")

        return employee

    def convert_int_to_date(self, str_date):
        if str_date == '99991231':
            str_date = '99991030'
        return str_date[0:4] + '-' + str_date[4:6] + '-' + str_date[6:8]


class ResUsers(models.Model):
    _inherit = "res.users"

    share = fields.Boolean(string='Share Group',
                           help="Group created to set access rights for sharing data with some users.")


class ResPartner(models.Model):
    _inherit = "res.partner"

    partner_share = fields.Boolean(string='Share Group',
                                   help="Group created to set access rights for sharing data with some users.")


class HrJob(models.Model):
    _inherit = "hr.job"

    expected_employees = fields.Integer(string='Total Forecasted Employees')
    no_of_employee = fields.Integer(string="Current Number of Employees", store=True,
                                    help='Number of employees currently occupying this job position.')
