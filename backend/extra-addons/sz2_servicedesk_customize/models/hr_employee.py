# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression


class HrEmployee(models.Model):
    _inherit = 'hr.employee'

    # @api.constrains('mobile_phone')
    # def check_unique_mobile_phone_by_employee(self):
    #     for hr in self:
    #         if hr.mobile_phone:
    #             phone = str(hr.mobile_phone).strip().replace(' ', '')
    #             if len(phone) not in (10, 11):
    #                 raise ValidationError(_('Phone number is not valid!'))
    #             try:
    #                 int(phone)
    #             except Exception:
    #                 raise ValidationError(_('Phone number is not valid!'))
    #             if len(self.env['hr.employee'].search([('mobile_phone', '=', hr.mobile_phone)])) > 1:
    #                 raise ValidationError(_('The phone number already exists on the system'))

    @api.onchange('department_id')
    def onchange_department_id(self):
        for r in self:
            member_ids = []
            if r.department_id:
                for member in r.department_id.member_ids:
                    member_ids.append(member.id)
            return {'domain': {'parent_id': [('id', 'in', member_ids)]}}

    @api.model
    def name_search(self, name='', args=None, operator='ilike', limit=100):
        name_domain = [
            '|', '|',
            ('name', operator, name),
            ('barcode', operator, name),
            ('work_email', operator, name),
        ]
        if args:
            domain = expression.AND([
                name_domain, args
            ])
        else:
            domain = name_domain

        res = self.search(domain, limit=limit).name_get()
        return res

    @api.model
    def create(self, vals):
        res = super(HrEmployee, self).create(vals)
        if res.user_id and res.department_id:
            val = {
                'user_id': res.user_id.id,
                'is_main_department': True,
                'department_id': res.department_id.id,
                'group_id': self.env.ref('sz2_servicedesk_customize.bas_group_expert').id
            }
            self.env['bas.group.department'].create(val)
            res.user_id.current_department_id = res.department_id.id
        return res

    def _update_main_user_department(self):
        """

        @return:
        """
        user = self.user_id
        department = self.department_id
        for department_role in user.department_role_ids:
            department_role.is_main_department = department_role.department_id.id == department.id
        return True

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(HrEmployee, self).write(vals)
        if 'department_id' in vals:
            self._update_main_user_department()
        return res
