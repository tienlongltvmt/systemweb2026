# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Au Permission',
    'version': '1.0',
    'summary': 'Au Permission',
    'description': """
Auth Permission
""",
    'depends': [
        'base', 'sz2_servicedesk_customize'
    ],
    'data': [
        'security/ir.model.access.csv',
        'views/au_permission.xml',
        'views/menu.xml'
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
