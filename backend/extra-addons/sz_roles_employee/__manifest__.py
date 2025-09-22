# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Quản lý phân quyền theo nhóm người dùng',
    'version': '1.0',
    'summary': 'Quản lý phân quyền theo nhóm người dùng',
    'description': """
Quản lý phân quyền theo nhóm người dùng
""",
    'depends': [
        'base', 'sz_user_roles'
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/access_menu.xml',
        'views/hr_roles_employee.xml',
        'views/access_menu.xml',
        'views/model_button.xml',
        'views/access_info_screen.xml',
        'views/menu.xml'
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
