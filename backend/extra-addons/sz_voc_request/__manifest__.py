# -*- coding: utf-8 -*-
# created by trananhdung on 06/10/2022

{
    'name': 'SystemZ - Hệ thống VOC tích hợp Công việc',
    'version': '1.0',
    'summary': '',
    'description': """""",
    'depends': [
        'sz_roles_employee',
        'sz2_mobile_app_api',
        'sz_voc'
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/menu_application.xml',
        'data/mail_template.xml',
        'data/ir_config_parameter.xml',
        'views/assessment_detail.xml',
        'views/assessment_hdr.xml',
    ],
    'installable': True,
    'auto_install': False
}
