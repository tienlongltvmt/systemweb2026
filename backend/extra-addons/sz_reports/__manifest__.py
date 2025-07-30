# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Báo cáo quản trị',
    'version': '1.0',
    'summary': 'Báo cáo quản trị',
    'description': """
Báo cáo quản trị""",
    'depends': [
        'base'
    ],
    'data': [
        'views/menu.xml',
        'views/report_export_attribute.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
