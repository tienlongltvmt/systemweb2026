from datetime import datetime

from odoo import fields, models, api, _
from odoo.exceptions import UserError
from .constant import Constant
import logging
import pytz

_logger = logging.getLogger(__name__ + ' [SYNC DEPARTMENT]')


class HrDepartment(models.Model):
    _inherit = "hr.department"

    active_from = fields.Date(string='Active From')
    active_to = fields.Date(string='Active To')
    active = fields.Boolean(string='Active', default=True)

    def write(self, vals, *args):
        to_notify = self.env[self._name]
        for r in self:
            if r.active is True and ('active' in vals and vals['active'] is False):
                to_notify |= r
        res = super(HrDepartment, self).write(vals)

        if to_notify.ids:
            to_notify.push_inactivate_department_email()

        return res

    def action_update_from_sap(self, record):
        # if '[A]' in record.get('DepartmentName', ''):
        #     return False
        employee_obj = self.env['hr.employee']
        department_obj = self.env['hr.department']
        user_obj = self.env['hr.department']
        employee_position_obj = self.env['hr.employee.position'] # list vị trí của nhân viên
        department_role = self.env['res.user.department_roles']

        parent_department_code = record.get('ParentID', '')
        parent_id = False
        active_from = record.get('Begda', False)
        active_to = record.get('Endda', False)
        head_unit_id = record.get('HeadofUnit', False)
        # https://itservices.eurowindow-holding.com/browse/SUAP-1004
        #  SAP returns the position code in the HeadofUnit field, so head_unit_id is position code.
        if not head_unit_id:
            _logger.info(f"Missing HeadofUnit for department {record.get('DepartmentID', '')}")
        if active_from:
            active_from = self.convert_int_to_date(str(active_from))
        if active_to:
            active_to = self.convert_int_to_date(str(active_to))

        if parent_department_code:
            parent_id = department_obj.search([('code', '=', parent_department_code), '|', ('active', '=', True), ('active', '=', False)], limit=1).id or False
            # if not parent_id:
            #     raise UserError(_('Parent department "{}" Not found!').format(parent_department_code))

        # manager_id = record.get('EmployeeID', False) and employee_obj.search(
        #     [('barcode', '=', record.get('EmployeeID', False))], limit=1).id or False
        manager_id = employee_position_obj.search([('job_id.code', '=', head_unit_id)], order='employee_code desc', limit=1).employee_id or False
        if not manager_id:
            _logger.info(f'Manager not found {head_unit_id}')

        active = self.__get_active(record)
        val = {
            'name': record.get('DepartmentName', ''),
            'code': record.get('DepartmentID', ''),
            'org_level': record.get('OrgLevelID', ''),
            'company_code': record.get('CompanyCode', ''),
            'company_code_name': record.get('CompanyName', ''),
            'name_short': record.get('DepartmentCode', ''),
            'manager_id': manager_id.id,
            'active': active,
            'active_from': active_from,
            'active_to': active_to
        }

        if parent_id:
            val['parent_id'] = parent_id

        department_domain = [
            ('code', '=', record.get('DepartmentID', False)), '|', ('active', '=', True), ('active', '=', False)
        ]
        department_id = department_obj.search(department_domain, limit=1) or False

        if department_id:
            department_id.write(val)
        else:
            department_id = department_obj.create(val)

        # Đồng bộ thông tin lãnh đạo đơn vị
        _logger.info(f"START update HeadOfUnit: {head_unit_id or ''}")
        head_of_unit_code = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.head_of_unit_role', False)
        if head_of_unit_code:
            head_role = self.env['res.roles'].search([('code', '=', head_of_unit_code)], limit=1)
            #   TH add tay trên UI sẽ có is_manual = True
            domain_role = [('department_id', '=', department_id.id),
                           ('role_id', '=', head_role.id),
                           ('is_manual', '=', False)]
            record_department_role = department_role.search(domain_role)
            if manager_id and manager_id.user_id and manager_id.user_id not in record_department_role.mapped('user_id'):
                val_role = {
                    'department_id': department_id.id,
                    'role_id': head_role.id,
                    'user_id': manager_id.user_id.id,
                    'is_manual': False,
                }
                new_department_role = department_role.create(val_role)
                _logger.info(f"CREATE new HeadOfUnit (department_roles_id {new_department_role.id})")
            _logger.info(f"END update HeadOfUnit")

        # Check to Change Inactive Current Department for User
        if not active:
            department_id.handle_relevant_logic_inactive_department()

        return department_id.id

    def __get_active(self, record):
        local = pytz.timezone('Asia/Ho_Chi_Minh')
        local_date = pytz.utc.localize(datetime.now()).astimezone(local)
        now_integer = int(local_date.strftime('%Y%m%d'))
        begda = record.get('Begda', False)
        endda = record.get('Endda', False)
        if begda and now_integer < begda:
            return False
        elif endda and now_integer > endda:
            return False
        else:
            return True

    def convert_int_to_date(self, str_date):
        if str_date == '99991231':
            str_date = '99991030'
        return str_date[0:4] + '-' + str_date[4:6] + '-' + str_date[6:8]

    def get_email_from_for_notification_mail(self):
        return self.env['request.request'].get_email_from_for_notification_mail()

    def get_list_user_for_inactive_department_email(self):
        users = self.env['res.users']
        list_email_to = self.env['ir.config_parameter'].sudo().get_param('sz2_synchronize_sap.email_to', [])
        if list_email_to:
            list_email_to = list_email_to.split(", ")
        list_user = self.env['res.users'].search([('login', 'in', list_email_to)])
        for rec in list_user:
            users |= rec

        receiver_ids = ','.join([str(i) for i in users.ids])
        return receiver_ids

    def push_inactivate_department_email(self):
        template = self.env.ref('sz2_synchronize_sap.template_mail_inactivate_department')
        self.message_post_with_template(
            template.id,
            composition_mode='mass_mail',
        )
        return True

    def handle_relevant_logic_inactive_department(self):
        #   Change Current Department
        all_relevant_users = self.env['res.users'].search([('current_department_id', 'in', self.ids)])
        if all_relevant_users:
            for user in all_relevant_users:
                current_department_id = False
                list_emp_position = user.employee_id.employee_position_ids.filtered(
                    lambda emp: emp.employee_status == '3' and emp.department_id not in self.ids)
                if list_emp_position:
                    list_emp_position = list_emp_position.sorted('create_date')
                    for emp_po in list_emp_position:
                        if emp_po.department_id.active:
                            current_department_id = emp_po.department_id
                            break
                if current_department_id:
                    user.write({
                        'current_department_id': current_department_id
                    })
                    _logger.info(
                        f'Change Current Department User {user.login} from department ID = {self.id} to department '
                        f'ID = {current_department_id} because inactive old current department.')

        #   Check Assignment Rule Code - Pending

        #   Check Generic Assign Policy - Pending

        #   Check Workflow - Pending

        #   Check Request Bid - Pending

