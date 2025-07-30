# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import UserError
import urllib.request
from PIL import Image
import requests
from io import BytesIO
import base64

class HRRolesEmployee(models.Model):
    _name = 'hr.roles.employee'
    _description = 'Roles Employee'

    name = fields.Char(string='Name')
    code = fields.Char(string='Code')
    detail_ids = fields.One2many('hr.roles.employee.detail', 'parent_id', string='Employees')
    group_ids = fields.Many2many('res.groups', 'hr_roles_employee_res_groups_rel', 'roles_id', 'group_id', string='Nhóm quyền')
    role_ids = fields.Many2many('res.roles', 'hr_roles_employee_res_roles_rel', 'role_employee_id', 'role_id', string='Roles')
    note = fields.Text(string='Note')
    state = fields.Selection(selection=[('draft', 'Draft'), ('done', 'Done')], string='State', default='draft')

    # xóa hết quyền đã phân theo group này
    def action_set_draft(self):
        raise PermissionError('Chức năng không còn sử dụng!')
        self.state = 'draft'
        for i in self.detail_ids:
            for group in i.parent_id.group_ids:
                bas_group = self.env['bas.group.department'].search(
                    [('user_id', '=', i.user_id.id), ('department_id', '=', i.department_id.id),
                     ('job_id', '=', i.job_id.id), ('group_id', '=', group.id)])
                if bas_group:
                    bas_group.unlink()

    def action_done(self):
        raise PermissionError('Chức năng không còn sử dụng!')

        self.state = 'done'
        for i in self.detail_ids:
            i.action_set_roles()


class HRRolesEmployeeDetail(models.Model):
    _name = 'hr.roles.employee.detail'
    _description = 'Employee'

    parent_id = fields.Many2one('hr.roles.employee', string='Groups')
    user_id = fields.Many2one('res.users', string='Users')
    department_id = fields.Many2one('hr.department', string='Department')
    job_id = fields.Many2one('hr.job', string='Position')

    def action_set_roles(self):
        raise PermissionError('Chức năng không còn sử dụng!')
        #
        # for group in self.parent_id.group_ids:
        #     group_department_obj = self.env['bas.group.department']
        #     bas_group = self.env['bas.group.department'].search([('user_id', '=', self.user_id.id), ('department_id', '=', self.department_id.id), ('job_id', '=', self.job_id.id), ('group_id', '=', group.id)])
        #     if not bas_group:
        #         group_department_obj.create({
        #             'user_id': self.user_id.id,
        #             'department_id': self.department_id.id,
        #             'group_id': group.id,
        #             'job_id': self.job_id.id,
        #         })
        #
        # if not self.user_id.user_department_id:
        #     self.user_id.user_department_id = self.department_id.id
        # else:
        #     # search phòng ban có là phòng ban chính không, nếu có thì gắn lại phòng ban + update dữ liệu
        #     employee_position = self.env['hr.employee.position'].search([('department_id', '=', self.department_id.id), ('employee_id.user_id', '=', self.user_id.id), ('job_id', '=', self.job_id.id)])
        #     if employee_position and (employee_position.employee_code.startswith('000') or employee_position.employee_code.startswith('003')) and employee_position.employee_status == '3':
        #         self.user_id.user_department_id = self.department_id.id
        #         for i in self.user_id.group_department_ids.filtered(lambda x: x.department_id.id != self.department_id.id):
        #             i.is_main_department = False
        #
        # for i in self.user_id.group_department_ids.filtered(lambda x: x.department_id.id == self.user_id.user_department_id.id):
        #     i.is_main_department = True
        #
        # self.del_roles_users(self.user_id)


    # xóa những quyền đã không còn tồn tại (trường hợp chỉnh sửa groups)
    def del_roles_users(self, user):
        datas = self.env['hr.roles.employee.detail'].search([('user_id', '=', user.id), ('parent_id.state', '=', 'done')])
        # danh sách roles mới cập nhật
        roles_new = []
        for d in datas:
            for group in d.parent_id.group_ids:
                roles_new.append((d.department_id.id, d.job_id.id, group.id))
        bas_groups = self.env['bas.group.department'].search([('user_id', '=', self.user_id.id)])
        for b_g in bas_groups:
            if (b_g.department_id.id, b_g.job_id.id, b_g.group_id.id) not in roles_new:
                b_g.unlink()


    #khi xóa bản ghi thì tìm lại trong data để xóa quyền
    def unlink(self):
        for r in self:
            for group in r.parent_id.group_ids:
                bas_group = self.env['bas.group.department'].search([('user_id', '=', r.user_id.id), ('department_id', '=', r.department_id.id), ('job_id', '=', r.job_id.id), ('group_id', '=', group.id)])
                if bas_group:
                    bas_group.unlink()
        return super(HRRolesEmployeeDetail, self).unlink()