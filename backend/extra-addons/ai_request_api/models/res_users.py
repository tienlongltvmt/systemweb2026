
from odoo import api, fields, models


class ResUsersInherit(models.Model):

    _inherit = "res.users"

    def _get_info(self):
        main_department = self.env['res.user.department_roles'].search([('user_id', '=', self.id),
                                                                   ('is_main_department', '=', True)],
                                                                  limit=1).department_id
        return {
            "id": self.id,
            "name": self.name,
            "email": self.partner_id.email,
            "login": self.login,
            "avatar": self.get_avatar_url(),
            "user_department_id": {
                "id": main_department.id if main_department else '',
                "name": main_department.name if main_department else '',
                "code": main_department.code if main_department else ''
            }
        }
