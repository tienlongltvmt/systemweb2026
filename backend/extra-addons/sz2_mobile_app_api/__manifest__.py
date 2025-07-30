# -*- coding: utf-8 -*-
{
    'name': "Mobile App Restful API",

    'summary': """
       Mobile App  Restful API for Business Management""",

    'description': """
        Mobile App Restful API for Business Management""",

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
        'sz_user_roles',
        'sz_notification_service',
        'sz2_servicedesk_customize',
        'sz2_synchronize_sap',
        'sz2_request_security',
        'generic_request'
    ],

    # always loaded
    'data': [
        'data/functions.xml',
        'data/delete_expire_token_cron.xml',
        'data/template_noti.xml',
        'data/template_mail.xml',
        'data/bas_user_azure_domain_data.xml',
        'data/fe_config_parameter.xml',
        'security/ir.model.access.csv',
        'views/res_config_view.xml',
        'views/mail_template_view.xml',
        'views/request_request_views.xml',
        'views/wizard_db_migration_view.xml',
        'data/ir_config_parameter_data.xml'
    ],
    # only loaded in demonstration mode
    'installable': True,
    'application': True,
    'auto_install': False,
    'demo': [
        # 'demo/demo.xml',
    ],
}
