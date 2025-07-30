# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'SystemZ External Connections',
    'version': '1.0',
    'summary': 'SystemZ External Connections',
    'description': """
Auth Permission
""",
    'depends': [
        'base'
    ],
    'data': [
        'security/ir.model.access.csv',
        'views/res_config_settings.xml',
        'views/mongo.xml',
        'data/ir_config_parameters.xml'
    ],
    'installable': True,
    'auto_install': True,
    'license': 'LGPL-3'
}
