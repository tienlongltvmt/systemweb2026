# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class ResUserDepartmentRoles(models.Model):
    _name = 'res.user.department_roles'
    _description = 'Cấu hình nhóm quyền theo phòng ban kiêm nghiệm'

    # @api.depends('user_id.department_id')
    def _compute_domain_department(self):
        for record in self:
            record.department_domain_ids = self.env['hr.department'].search(
                [('id', 'not in', record.user_id.department_role_ids.mapped('department_id').ids)]
            ).ids

    name = fields.Char(string=_('Name'))
    user_id = fields.Many2one(comodel_name='res.users', string=_('User'))
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'))
    job_id = fields.Many2one('hr.job', string=_('Job Position'))
    is_main_department = fields.Boolean(string=_('Main Department'))
    role_id = fields.Many2one(comodel_name='res.roles', string=_('Role'))
    is_manual = fields.Boolean(default=False, string=_('Is Manual'))
    locked = fields.Boolean(default=True)
    is_manual = fields.Boolean(default=False, string="Cấu hình tay")

    @api.model_create_multi
    @api.returns('self', lambda value: value.id)
    def create(self, vals_list):
        """
        Update user permissions after define new role in department
        @param vals_list:
        @return:
        """
        # user_model = changed_role_users = self.env['res.users']
        for vals in vals_list:
            vals.update(locked=True)
        #     if 'user_id' in vals:
        #         changed_role_users |= user_model.search([('id', '=', vals.get('user_id'))])
        # user_permissions = {user.id: user.get_role_permissions() for user in changed_role_users}
        groups = super(ResUserDepartmentRoles, self).create(vals_list)
        # changed_role_users._update_permissions(prev_permissions=user_permissions)
        return groups

    # def write(self, vals):
    #     if 'department_id' in vals:
    #         raise ValidationError('Do not change department! Delete and create new instead.')
    #     res = super(ResUserDepartmentRoles, self).write(vals)


    # def unlink(self):
    #     """
    #     Update user permissions after delete department roles
    #     @return:
    #     """
    #     changed_role_users = self.env['res.users']
    #     for group in self:
    #         if group.department_id.id == group.user_id.current_department_id.id:
    #             changed_role_users |= group.user_id
    #
    #     user_permissions = {user.id: user.get_role_permissions() for user in changed_role_users}
    #     res = super(GroupDepartment, self).unlink()
    #     changed_role_users._update_permissions(prev_permissions=user_permissions)
    #     return res
