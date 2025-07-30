# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Bổ sung nhật ký vào màn detail HS/GV/DVHT',
    'version': '1.0',
    'summary': 'Bổ sung nhật ký vào màn detail HS/GV/DVHT',
    'description': """
                    Bổ sung nhật ký vào màn detail HS/GV/DVHT
                    """,
    'depends': [
        'generic_request',
        'ai_request_api',
    ],
    'data': [
        'security/ir.model.access.csv',
        'views/request_request_log_view.xml',
        'views/request_request_inherit_view.xml',
        'views/menu.xml'
    ],
    'installable': True,
    'auto_install': False
}
