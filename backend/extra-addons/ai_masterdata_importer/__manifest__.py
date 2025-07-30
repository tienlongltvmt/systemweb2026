# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.
{
    'name': 'AI Master data Importer',
    'version': '1.0',
    'summary': 'AI Master data Importer',
    'sequence': 10,
    'description': """AI Master data Importer""",
    'category': 'Importer',
    'depends': [
        'ai_masterdata',
        'ai_project',
        'sz_user_roles'
    ],
    'data': [
        'security/ir.model.access.csv',
        'security/masterdata_permissions.xml',
        'security/masterdata_roles.xml',
        'data/ir_config_parameter.xml',
        'views/attribute_import_view.xml',
        'views/res_config_settings.xml',
        'wizard/request_workflow_name_wizard.xml',
        'views/workflow.xml',
    ],
    'demo': [],
    'qweb': [],
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
