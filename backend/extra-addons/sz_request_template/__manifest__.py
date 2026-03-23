# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ - Request Template',
    'version': '1.0',
    'summary': 'Storage Data Template HS/GV/DVHT',
    'description': """ Storage Data Template HS/GV/DVHT """,
    'depends': [
        'generic_request', 'sz2_mobile_app_api'

    ],
    'data': [
        'security/ir.model.access.csv',
        'views/request_template_view.xml',
        'views/request_template_menu.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
