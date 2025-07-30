# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError

# TODO: Deprecated - Need to remove


class BasGroupDepartment(models.Model):
    _name = 'bas.group.department'
    _description = 'Cấu hình nhóm quyền theo phòng ban kiêm nghiệm'

    @api.depends('user_id.department_id')
    def _compute_domain_department(self):
        for record in self:
            record.department_domain_ids = self.env['hr.department'].search([('id', 'not in', record.user_id.group_department_ids.mapped('department_id').ids)]).ids
            # record.department_domain_ids = self.env['hr.department'].search([('service_id', '=', record.user_id.department_id.service_id.id),
            #                                                                  ('id', 'not in', record.user_id.group_department_ids.mapped('department_id').ids)]).ids

    group_id = fields.Many2one('res.groups', required=True, string="Group")
    department_domain_ids = fields.Many2many('hr.department', string="Domain Category", compute=_compute_domain_department)
    department_id = fields.Many2one('hr.department', required=True, string="Department")
    user_id = fields.Many2one('res.users', required=True, string="User")
    is_main_department = fields.Boolean(default=False, string="Main department", readonly=True)
    job_id = fields.Many2one('hr.job', string="Vị trí")
    is_manual = fields.Boolean(default=False, string="Cấu hình tay")
    position_employee_id = fields.Many2one('hr.employee.position', string='Position Employee')

    @api.model
    def create(self, vals):
        res = super(BasGroupDepartment, self).create(vals)
        res.write({'group_id': res.group_id.id})
        return res

    def write(self, val):
        if 'group_id' in val:
            for r in self:
                if r.department_id == r.user_id.user_department_id:
                    ctx = {'ctx_group_new': val['group_id']}
                    ctx.update(self._context)
                    r.user_id.with_context(ctx).user_department_id = r.department_id
        res = super(BasGroupDepartment, self).write(val)
        return res
