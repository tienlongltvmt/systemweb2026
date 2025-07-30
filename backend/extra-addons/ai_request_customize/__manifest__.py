# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.
{
    'name': 'AI Request Customize',
    'version': '1.0',
    'summary': 'AI Request Customize',
    'sequence': 11,
    'description': """AI Request Customize""",
    'category': 'Customize',
    'depends': ['ai_masterdata_importer'],
    'data': [
        'views/request_request_view.xml',
        'wizards/generic_wizard_assignment.xml',
        'views/hr_department_view.xml'
    ],
    'demo': [],
    'qweb': [],
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
