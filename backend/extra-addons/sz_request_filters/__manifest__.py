# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ - Lưu bộ lọc yêu thích',
    'version': '1.0',
    'summary': 'Lưu bộ lọc yêu thích',
    'description': """
                    Lưu bộ lọc yêu thích
                    """,
    'depends': [
        'sz2_servicedesk_customize',
    ],
    'data': [
        'security/ir.model.access.csv',
        'views/systemz_filter_view.xml'
    ],
    'installable': True,
    'auto_install': False
}
