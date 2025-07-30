# -*- coding:utf-8 -*-

from odoo import fields, models, api,_
from odoo.exceptions import ValidationError


class ResUsers(models.Model):
    _inherit = 'res.users'

    @api.depends('group_department_ids', 'group_department_ids.department_id')
    def _compute_domain_department(self):
        for user in self:
            user.department_domain_ids = user.group_department_ids.mapped('department_id').ids

    department_domain_ids = fields.Many2many('hr.department', string="Domain Category", compute=_compute_domain_department)
    user_department_id = fields.Many2one('hr.department', string="Department Current", copy=False)
    # group_department_id = fields.Many2one('res.groups', string="Group")  # TODO: Deprecated - Need to remove

    group_department_ids = fields.One2many('bas.group.department', 'user_id', string="Group department")  # TODO: Deprecated - Need to remove -- Vẫn dùng


    # @api.model
    # def create(self, vals):
    #     res = super(ResUsers, self).create(vals)
    #     depart_new = res.group_department_ids.filtered(lambda x: x.department_id.id == res.user_department_id.id)
    #     if depart_new:
    #         in_group_new = 'in_group_%s' % depart_new[0].group_id.id
    #         res.write({in_group_new: True})
    #     return res

    # def write(self, val):
    #     if 'user_department_id' in val:
    #         for user in self:
    #             depart_old = user.group_department_ids.filtered(lambda x: x.department_id == user.user_department_id)
    #             if depart_old:
    #                 in_group_old = 'in_group_%s' % depart_old[0].group_id.id
    #                 val[in_group_old] = False
    #             if self._context.get('ctx_group_new', False):
    #                 in_group_new = 'in_group_%s' % self._context.get('ctx_group_new', False)
    #                 val[in_group_new] = True
    #             else:
    #                 depart_new = user.group_department_ids.filtered(lambda x: x.department_id.id == val['user_department_id'])
    #                 if depart_new:
    #                     in_group_new = 'in_group_%s' % depart_new[0].group_id.id
    #                     val[in_group_new] = True
    #
    #     res = super(ResUsers, self).write(val)
    #     return res

    # @api.constrains('group_department_ids', 'user_department_id')
    # def _check_currency_depart_group_depart(self):
    #     for user in self:
    #         if (user.user_department_id and user.user_department_id.id not in user.group_department_ids.mapped('department_id').ids):
    #             raise ValidationError(_('Current department not config security. Please config security for department: %s'
    #                                     % user.department_id.name))

    def action_create_multi_employee(self):
        for user in self:
            if not user.employee_ids:
                self.env['hr.employee'].create(dict(
                    name=user.name,
                    company_id=self.env.company.id,
                    **user.env['hr.employee']._sync_user(user)
                ))

    def get_id_for_noti(self):
        if not self:
            return ''
        else:
            return str(self.ids).replace('[', '').replace(']', '')

    def get_email_formatted(self):
        if not self:
            return ''
        else:
            list_mail = ''
            for r in self.filtered(lambda l: l.email_formatted):
                list_mail += r.email_formatted + ', '
            return list_mail

    def get_current_managed_departments(self):
        """

        @return:
        """
        self.ensure_one()
        # leader_group = self.env.ref('sz2_servicedesk_customize.bas_group_leader')
        # manager_group = self.env.ref('sz2_servicedesk_customize.bas_group_department_manager')
        current_department = self.current_department_id
        current_roles = self.department_role_ids.filtered(
            lambda g: g.department_id.id == current_department.id
        ).mapped('role_id')

        if current_roles.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
            departments = current_department | current_department.child_ids
        elif current_roles.has_permission('sz2_servicedesk_customize.res_permissions_request_access_department_request'):
            departments = current_department
        else:
            departments = self.env['hr.department']
        return departments

    def auto_change_department(self, deselected_department_id):
        """

        @param deselected_department_id: hr.department() or int - id of department
        @return:
        """
        main_department = self.department_role_ids.filtered(
            lambda x: x.department_id.id != deselected_department_id and x.is_main_department).mapped('department_id')[:1]
        if main_department:
            self.write({'current_department_id': main_department.id})
            return main_department
        available_department = self.department_role_ids.filtered(
            lambda x: x.department_id.id != deselected_department_id).mapped('department_id')[:1]
        self.write({'current_department_id': available_department.id})
        return available_department
