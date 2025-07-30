# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Quản lý tin tức nội bộ',
    'version': '1.0',
    'summary': 'Quản lý tin tức nội bộ',
    'description': """
Quản lý tin tức nội bộ""",
    'depends': [
        'base',
        'sz_roles_employee',
        'sz2_mobile_app_api',
        'sz_azure_file_uploader',
        'sz_user_roles'
    ],
    'data': [
        'data/res_permissions.xml',
        'data/ir_crons.xml',
        'data/res_roles.xml',
        'security/security.xml',
        'security/role_news.xml',
        'security/ir.model.access.csv',
        'data/email_template.xml',
        'data/notify_template.xml',

        'data/menu.xml',
        'views/menu.xml',
        'views/kind_of_news.xml',
        'views/insider_news.xml',
        'data/config_data.xml',
        'views/config_insider_news.xml',
        'views/insider_news_comment.xml',
        'views/insider_news_liked.xml',
        'data/ir_config_parameter_data.xml',
        'wizard/wizard_convert_base64_content.xml',
        'wizard/ir.model.access.csv',
        'data/mongodb_connector_data.xml',
        'wizard/wizard_migrate_news_comment.xml'
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
