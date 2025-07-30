# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.
{
    'name': 'AI - Request Fund',
    'version': '1.0',
    'summary': 'Request Fund',
    'sequence': 10,
    'description': """Request Fund""",
    'category': 'Fund',
    'depends': ['ai_masterdata_importer', 'queue_job'],
    'data': [
        'security/groups.xml',
        'security/ir.model.access.csv',
        'data/request_category.xml',
        'views/request_fund_view.xml',
        'views/request_request_view.xml',
        'views/request_category_view.xml',
        'views/attribute_view.xml'
    ],
    'demo': [],
    'qweb': [],
    'installable': True,
    'application': False,
    'auto_install': False,
    'license': 'LGPL-3'
}
