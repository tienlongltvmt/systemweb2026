# -*- coding: utf-8 -*-
{
    'name': 'SystemZ Synchronize SAP',
    'version': '1.0',
    'summary': 'Synchronize data from SAP for SystemZ',
    'description': """Synchronize data from SAP for SystemZ etc category""",
    'depends': [
        'mail'
    ],
    'data': [
        'views/sap_category_synchronize_log_view.xml',
        'views/mst_pick_list_view.xml',
        'security/ir.model.access.csv',
        'data/ir_config_parameter_data.xml',
        'data/get_sap_category_cron.xml'
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
# Part of Odoo. See LICENSE file for full copyright and licensing details.

