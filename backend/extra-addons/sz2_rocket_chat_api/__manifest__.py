# -*- coding: utf-8 -*-
{
    'name': "Rocket Chat Restful API",

    'summary': """
       Rocket Chat Restful API for Business Management""",

    'description': """
        Rocket Chat Restful API for Business Management""",

    'author': "",
    'website': "",

    # Categories can be used to filter modules in modules listing
    # Check https://github.com/odoo/odoo/blob/master/odoo/addons/base/module/module_data.xml
    # for the full list
    'category': 'SystemZ',
    'version': '0.1',

    # any module necessary for this one to work correctly
    'depends': [
        'base',
        'mail',
        'sz2_servicedesk_customize',
    ],

    # always loaded
    'data': [
        'views/res_config.xml',
        'views/request_request_view.xml',
    ],
    # only loaded in demonstration mode
    'installable': True,
    'application': True,
    'auto_install': False,
    'demo': [
        # 'demo/demo.xml',
    ],
}
