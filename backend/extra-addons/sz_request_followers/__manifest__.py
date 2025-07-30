# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ - Request Followers',
    'version': '1.0',
    'summary': 'Allow to add followers for request',
    'description': """""",
    'depends': [
        'ai_request_api',
        'sz_user_roles',
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/mail_template.xml',
        'views/request_request_view.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
