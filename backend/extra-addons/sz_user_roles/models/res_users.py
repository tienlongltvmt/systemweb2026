# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError


class ResUsers(models.Model):
    _inherit = 'res.users'

    @api.depends('department_role_ids', 'department_role_ids.department_id')
    def _compute_allowed_department(self):
        for user in self:
            user.allowed_department_ids = user.department_role_ids.mapped('department_id').ids

    @api.depends('current_department_id', 'department_role_ids', 'department_role_ids.department_id',
                 'department_role_ids.role_id', 'department_role_ids.role_id.permission_ids')
    def _compute_permissions(self):
        """
        Todo
        @return:
        """
        for rec in self:
            rec.permission_ids = rec.department_role_ids.filtered(
                lambda t: t.department_id == rec.current_department_id).role_id.permission_ids

    @api.depends('department_role_ids.role_id', 'department_role_ids.role_id.permission_ids')
    def _compute_all_permissions(self):
        """
        Todo
        @return:
        """
        for rec in self:
            rec.all_permission_ids = rec.department_role_ids.role_id.permission_ids

    allowed_department_ids = fields.Many2many('hr.department', string="Domain Category",
                                              compute='_compute_allowed_department')
    current_department_id = fields.Many2one('hr.department', string="Current Department", copy=False)
    department_role_ids = fields.One2many('res.user.department_roles', 'user_id', string="Roles department")

    # new security implement
    current_department_role_ids = fields.One2many('ui.res.user.department_roles', 'user_id', string="Roles department")
    child_department_role_ids = fields.Many2many('hr.department', 'ui_res_users_hr_department_rel', 'user_id',
                                                 'department_id')

    permission_ids = fields.Many2many(comodel_name='res.permissions', compute='_compute_permissions')
    all_permission_ids = fields.Many2many(comodel_name='res.permissions', compute='_compute_all_permissions')

    # BỎ child_department_role_ids khỏi đây
    @api.onchange('current_department_role_ids')
    def _onchange_ui_department_roles(self):
        """
        Hàm này CHỈ dùng để xử lý UI: Lọc domain và xóa các phòng ban con không còn hợp lệ.
        """
        domain = {'child_department_role_ids': [('id', 'in', [])]}

        for user in self:
            parent_departments = user.current_department_role_ids.mapped('department_id')

            if parent_departments:
                # Tìm tất cả các phòng ban con hợp lệ của các parent hiện tại
                valid_all_child_deps = self.env['hr.department'].search([
                    ('id', 'child_of', parent_departments.ids),
                    ('id', 'not in', parent_departments.ids)
                ])

                # Kiểm tra xem có child nào đang được chọn mà bị mất hợp lệ không (do user xóa parent)
                current_child_ids = user.child_department_role_ids.ids
                valid_child_ids = [cid for cid in current_child_ids if cid in valid_all_child_deps.ids]

                # CHỈ GÁN LẠI NẾU CÓ SỰ THAY ĐỔI (Tránh lỗi reset UI của Odoo)
                if set(current_child_ids) != set(valid_child_ids):
                    user.child_department_role_ids = [(6, 0, valid_child_ids)]

                # Cập nhật domain cho UI
                domain['child_department_role_ids'] = [('id', 'in', valid_all_child_deps.ids)]
            else:
                # Nếu không có parent nào, clear luôn child (Chỉ gán khi thực sự có data cần xóa)
                if user.child_department_role_ids:
                    user.child_department_role_ids = [(5, 0, 0)]

        return {'domain': domain}

    def _sync_department_roles(self):
        """
        Hàm xử lý logic tạo dữ liệu thật. Sẽ được gọi khi bấm LƯU (create/write).
        """
        for user in self:
            new_department_roles = [(5, 0, 0)]  # Lệnh xóa toàn bộ data cũ
            selected_child_ids = user.child_department_role_ids.ids

            for ui_role in user.current_department_role_ids:
                if not ui_role.department_id:
                    continue

                base_role_data = {
                    'role_id': ui_role.role_id.id,
                    'job_id': ui_role.job_id.id if hasattr(ui_role, 'job_id') else False,
                    'is_main_department': ui_role.is_main_department if hasattr(ui_role,
                                                                                'is_main_department') else False,
                    'is_manual': ui_role.is_manual if hasattr(ui_role, 'is_manual') else False,
                }

                # --- A. Update trực tiếp cho current_department_role_ids ---
                current_role_data = base_role_data.copy()
                current_role_data['department_id'] = ui_role.department_id.id
                new_department_roles.append((0, 0, current_role_data))

                # --- B. Xử lý cho child_department_role_ids ---
                all_child_departments = self.env['hr.department'].search([
                    ('id', 'child_of', ui_role.department_id.id),
                    ('id', '!=', ui_role.department_id.id)
                ])

                if selected_child_ids:
                    valid_child_departments = all_child_departments.filtered(lambda d: d.id in selected_child_ids)
                else:
                    valid_child_departments = all_child_departments

                for child in valid_child_departments:
                    child_role_data = base_role_data.copy()
                    child_role_data['department_id'] = child.id
                    child_role_data['is_main_department'] = False
                    new_department_roles.append((0, 0, child_role_data))

            # Gán lại data thật (Lúc này chạy ở backend nên rất an toàn)
            user.department_role_ids = new_department_roles

    @api.model_create_multi
    def create(self, vals_list):
        """
        Ghi đè hàm create để đồng bộ data khi tạo mới User
        """
        users = super(ResUsers, self).create(vals_list)
        # Đồng bộ role sau khi user được tạo
        users._sync_department_roles()
        return users

    def write(self, vals):
        """
        Ghi đè hàm write để đồng bộ data khi cập nhật User
        """
        res = super(ResUsers, self).write(vals)
        # Chỉ chạy đồng bộ nếu người dùng có thay đổi 1 trong 2 bảng UI
        if 'current_department_role_ids' in vals or 'child_department_role_ids' in vals:
            self._sync_department_roles()
        return res

    def _get_published_model_action(self):
        actions = super(ResUsers, self)._get_published_model_action()
        actions.extend([
            'get_concurrently_departments',
            'set_current_department'
        ])
        return actions

    def _get_current_user_roles(self):
        """

        @return:
        """
        self.ensure_one()
        current_department_id = self.current_department_id.id
        return self.env['res.user.department_roles'].search([
            ('department_id', '=', current_department_id),
            ('user_id', '=', self.id)
        ]).mapped('role_id')

    def _get_roles_by_department(self, department_id):
        return self.env['res.user.department_roles'].search([
            ('department_id', '=', department_id),
            ('user_id', '=', self.id)
        ]).mapped('role_id')

    def get_user_permissions(self):
        """

        @return:
        """
        self.ensure_one()
        department_roles = self._get_current_user_roles()
        return department_roles.get_permissions().ids

    def get_list_user_has_permission(self, ext_id_str=None, permission_code=None):
        users = self.env['res.users'].search([])
        permission = self.env['res.permissions']
        if ext_id_str:
            permission = self.env.ref(ext_id_str)
        if permission_code:
            permission = self.env['res.permissions'].search([('code', '=', permission_code)], limit=1)
        return [u for u in users.filtered(lambda x: permission.id in x.all_permission_ids.ids)]

    def has_permission(self, ext_id_str=None, permission_code=None):
        """
        For checking user permission (seem it not cover case that permission not included in role, it's personal
        Maybe we still need to use function has_group() instead
        @param ext_id_str: str - External ID of res.groups() record that defined in xml data
                                 ex: 'sz_voc.voc_group_user'
        @param permission_code: str
        @return: boolean
        """
        user_permissions = self.get_user_permissions()
        if ext_id_str:
            return self.env.ref(ext_id_str).id in user_permissions
        if permission_code:
            permission = self.env['res.permissions'].search([('code', '=', permission_code)], limit=1)
            return permission.id in user_permissions if permission.id else False
        return False

    def get_concurrently_departments(self, keyword=None, limit=20, page=1, sort='name'):
        """

        @return:
        """
        user = self.env.user
        # allow_departments = user.department_role_ids.mapped('department_id')
        # get department which current user has general_general permission
        approval_permission_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id
        self.env.cr.execute(f"""
        SELECT 
		distinct
            "dr"."department_id"
        FROM 
            "res_users" AS "u"
            INNER JOIN "res_user_department_roles" AS "dr" ON "dr"."user_id" = "u"."id"
            INNER JOIN "res_roles" AS "r" ON "dr"."role_id" = "r"."id"
            INNER JOIN "res_role_permission_rel" AS "rp" ON "rp"."role_id" = "r"."id"
            INNER JOIN "res_permissions" AS "p" ON "rp"."permission_id" = "p"."id"
			where "u"."id" = %s  and "p"."id" = %s 
        """, (user.id, approval_permission_id))
        allow_departments = self.env.cr.fetchall()

        domain = [('id', 'in', allow_departments)]
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])
        departments = self.env['hr.department'].search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.env['hr.department'].search_count(domain)
        records = [{
            'id': d.id,
            'name': d.name,
            'code': d.code,
            'parent_name': d.parent_id.name,
            'parent_code': d.parent_id.code
        } for d in departments]
        return {
            'records': records,
            'total_records': count
        }

    def set_current_department(self, department_id):
        """

        @return:
        """
        user = self.env.user
        department = self.env['hr.department'].search([('id', '=', department_id)])
        if not department.id:
            MissingError(_('Đơn vị với ID %s không tồn tại trong hệ thống hoặc đã hết hiệu lức!'))
        if department.id not in user.department_role_ids.mapped('department_id').ids:
            raise ValidationError(_('Đơn vị [%s] [%s] không nằm trong danh sách đơn vị kiêm nhiệm của %s')
                                  % (department.code, department.name, user.name))
        user.write({
            'current_department_id': department.id
        })
        return {
            'uid': user.id,
            'name': user.name,
            'login': user.login,
            'current_department_id': user.current_department_id.id,
            'current_department': {
                'id': user.current_department_id.id,
                'name': user.current_department_id.name,
                'code': user.current_department_id.code
            }
        }

    def auto_change_current_department_id(self, deselected_department_id):
        available_departments = self.department_role_ids.filtered(
            lambda x: x.department_id.id != deselected_department_id)
        available_department = available_departments[:1]
        self.write({'current_department_id': available_department.department_id.id})
        return available_department

    # def _remove_permissions(self, permissions):
    #     """
    #
    #     @param permissions:
    #     @return:
    #     """
    #     return self.write({'groups_id': [(3, gid) for gid in permissions.ids]})
    #
    # def _add_permissions(self, permissions):
    #     """
    #
    #     @param permissions:
    #     @return:
    #     """
    #     return self.write({'groups_id': [(4, gid) for gid in permissions.ids]})
    #
    # def _add_permission_by_roles(self, roles=None):
    #     """
    #     Auto set permission when create user
    #     @param roles:
    #     @return:
    #     """
    #     if roles is None:
    #         roles = self._get_current_user_roles()
    #     return self.write({'group_id': [(4, gid) for gid in roles.get_direct_permissions().ids]})
    #
    # @api.model_create_multi
    # @api.returns('self', lambda value: value.id)
    # def create(self, vals_list):
    #     """
    #
    #     @param vals_list:
    #     @return:
    #     """
    #     res = super(ResUsers, self).create(vals_list)
    #     for user in res:
    #         user._add_permission_by_roles()
    #     return res
    #
    # def write(self, vals):
    #     """
    #
    #     @param vals:
    #     @return:
    #     """
    #
    #     user_permissions = {}
    #     if 'current_department_id' in vals:
    #         user_permissions = {user.id: user.get_role_permissions() for user in self}
    #
    #     res = super(ResUsers, self).write(vals)
    #
    #     if 'current_department_id' in vals:
    #         self._update_permissions(prev_permissions=user_permissions)
    #
    #     return res
    #
    # def _update_permissions(self, prev_permissions):
    #     for user in self:
    #         current_user_permissions = user.get_role_permissions()
    #         prev_user_permissions = prev_permissions[user.id]
    #         to_remove_permissions = prev_user_permissions - (prev_user_permissions & current_user_permissions)
    #         to_add_permissions = current_user_permissions - (prev_user_permissions & current_user_permissions)
    #         user._remove_permissions(to_remove_permissions)
    #         user._add_permissions(to_add_permissions)
