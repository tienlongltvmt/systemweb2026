# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Request Bid',
    'version': '1.0',
    'summary': 'Công việc đấu thầu/thẩm định giá',
    'description': """Công việc đấu thầu/thẩm định giá""",
    'depends': [
        'sz2_mobile_app_api',
        'sz_roles_employee',
        'ai_request_api'
    ],
    'data': [
        'security/ir.model.access.csv',
        'security/res_permissions.xml',
        'security/res_roles.xml',
        'data/menu.xml',
        'views/request_request.xml',
        'views/request_bid.xml',
        'data/request_detail_button_data.xml',
        'data/mobile_request_detail_button_data.xml',

    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
