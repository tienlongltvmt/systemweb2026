# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ Request Action Reason',
    'version': '1.0',
    'summary': 'SystemZ Request Action Reason',
    'description': """
    Auth Permission
""",
    'depends': [
        'ai_request_api'
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/template_email.xml',
        'data/template_noti.xml',
        'views/request_action_reason.xml',
        'views/request_request.xml',
        'views/migration.xml'
    ],
    'installable': True,
    'auto_install': True,
    'license': 'LGPL-3'
}