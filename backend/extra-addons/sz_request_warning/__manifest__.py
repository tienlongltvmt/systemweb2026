# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Cảnh báo công việc đến hạn & quá hạn',
    'version': '1.0',
    'summary': 'Cảnh báo công việc đến hạn & quá hạn',
    'description': """
    Cảnh báo công việc đến hạn & quá hạn
    """,
    'depends': [
        'sz2_mobile_app_api',
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/email_templates.xml',
        'data/notification_templates.xml',
        'views/request_warning.xml',
        'views/request_request.xml'
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
