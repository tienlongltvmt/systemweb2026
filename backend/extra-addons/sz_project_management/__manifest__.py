# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ - Project Management',
    'version': '1.0',
    'summary': 'Storage Data Project',
    'description': """ Storage Data Project """,
    'depends': [
        'ai_request_api',
        'sz2_synchronize_sap',

    ],
    'data': [
        'security/ir.model.access.csv',
        'security/res_permissions.xml',
        'security/res_roles.xml',
        'data/project_investor_cron.xml',
        'data/menu.xml',
        'data/template_email.xml',
        'data/template_noti.xml',
        'views/project_management_view.xml',
        'views/project_investor_view.xml',
        'views/project_branch_investor_view.xml',
        'views/per_in_charge.xml',
        'views/project_history.xml',
        'views/res_config.xml',
        'views/project_management_menu.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
