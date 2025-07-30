# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ filter notification',
    'version': '1.0',
    'summary': 'SystemZ filter notification',
    'description': """
    Auth Permission
""",
    'depends': [
        'sz2_mobile_app_api',
        'ai_request_security',
        'sz_news_management'
    ],
    'data': [
        'security/ir.model.access.csv',
        'views/notification_settings.xml',
        'data/notifications.xml'
    ],
    'installable': True,
    'auto_install': True,
    'license': 'LGPL-3'
}
