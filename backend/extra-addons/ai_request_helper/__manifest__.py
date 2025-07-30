# Created by trananhdung on 17/02/2022
# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.
{
    'name': 'AI - Request Helper',
    'version': '1.0',
    'summary': 'Request Helper',
    'sequence': 10,
    'description': """Request Helper""",
    'category': 'Fund',
    'depends': ['web_editor', 'mail', 'ai_common_api'],
    'data': [
        'security/ir.model.access.csv',
        'views/document_page_view.xml',
        'views/document_tag_view.xml',
        'views/document_external_link_view.xml'
    ],
    'demo': [],
    'qweb': [],
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
