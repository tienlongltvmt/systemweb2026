# -*- coding: utf-8 -*-
{
    'name': "Request Security",

    'summary': """
       Tính năng phân quyền""",

    'desction': """
        Tính năng phân quyền""",

    'author': "",
    'website': "",

    'category': 'SystemZ',
    'version': '2.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'base',
        'hr',
        'sz2_servicedesk_customize',
    ],

    # always loaded
    'data': [
        'security/rule.xml',
        'views/hr_job_view.xml',
        'views/ir_rule_view.xml',
        'views/res_groups_view.xml',
    ],
    # only loaded in demonstration mode
    'installable': True,
    'application': True,
    'auto_install': False,
    'demo': [
        # 'demo/demo.xml',
    ],
}
