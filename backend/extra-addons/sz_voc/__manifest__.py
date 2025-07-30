# -*- coding: utf-8 -*-
# created by trananhdung on 06/10/2022

{
    'name': 'SystemZ - Hệ thống VOC',
    'version': '1.0',
    'summary': '',
    'description': """
                    """,
    'depends': [
        'hr',
        'sz_user_roles'
        # 'ai_common_api', # sz_user_roles do module đã depend nên note lại module
    ],
    'data': [
        'security/res_groups.xml',
        'security/ir.model.access.csv',
        'views/voc_menus.xml',
        'views/voc_period.xml',
        'views/voc_category.xml',
        'views/voc_assessment_group.xml',
        'views/voc_assignment.xml',
        'views/voc_ranking_group.xml',
        'views/voc_delegate.xml',
        'views/voc_delegate_level.xml',
        'views/voc_assessment_detail.xml',
        'views/voc_assessment_hdr.xml',
        'views/voc_assessment_ranking.xml',
        'views/config_voters.xml',
        'views/hr_department_service.xml',
        'security/voc_permissions.xml',
        'security/voc_roles.xml',

    ],
    'installable': True,
    'auto_install': False
}
