# Created by trananhdung on 16/01/2023
# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Bảo mật thông tin hồ sơ',
    'version': '1.0',
    'summary': '',
    'description': """""",
    'depends': [
        'sz_request_action_reason',
        'sz_request_followers',
        'sz_request_tracking_profile'
    ],
    'data': [
        'views/request_type.xml',
        'views/request_request.xml',
    ],
    'installable': True,
    'auto_install': False
}
