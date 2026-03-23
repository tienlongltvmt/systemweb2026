# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ - Request Template',
    'version': '1.0',
    'summary': 'Storage Data Template HS/GV/DVHT',
    'description': """ Storage Data Template HS/GV/DVHT """,
    'depends': [
        'generic_request', 'sz2_mobile_app_api', 'sz2_servicedesk_customize', 'ai_request_api', 'sz_request_action_reason','generic_request_field','sz_request_followers','ai_request_fund','ai_request_rating','generic_request_related_doc','sz_request_history','generic_request_sla','generic_request_route_auto'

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
