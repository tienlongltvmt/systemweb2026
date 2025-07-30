# -*- coding: utf-8 -*-
# created by trananhdung on 06/10/2022

{
    'name': 'SystemZ - User Roles',
    'version': '1.0',
    'summary': '',
    'description': """
                    """,
    'depends': [
        'hr', 'ai_common_api'
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/res_permissions.xml',
        'data/res_roles.xml',
        'views/res_roles.xml',
        'views/res_permissions.xml',
        'views/res_user_department_roles.xml',
        'views/res_users.xml',

    ],
    'installable': True,
    'auto_install': False
}
