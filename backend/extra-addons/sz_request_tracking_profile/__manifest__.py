# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ - Request Tracking Profile',
    'version': '1.0',
    'summary': 'Storage Data Permission Profile',
    'description': """ Storage Data Permission Profile """,
    'depends': [
        'generic_request',
        'sz2_servicedesk_customize',
        'ai_masterdata',
        'ai_masterdata_importer',
        'ai_request_security',
        'sz_user_roles',
        'sz_voc_request',

    ],
    'data': [
        'security/ir.model.access.csv',
        'security/tracking_profile_permissions.xml',
        'security/tracking_profile_roles.xml',
        'data/menu.xml',
        'data/template_email.xml',
        'data/template_noti.xml',
        'views/request_group_view.xml',
        'views/request_group_menu.xml',
        'views/request_tracking_profile.xml',
        'views/tracking_profile_history.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
