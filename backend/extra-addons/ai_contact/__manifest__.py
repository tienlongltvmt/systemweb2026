{
    'name': "AI - SystemZ Contact",

    'summary': """

    """,

    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': ['base', 'hr', 'generic_assignment_hr', 'sz_user_roles'],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'data/ir_config_parameter.xml',
        'data/hr_employee_rank_group.xml',
        'views/hr_employee.xml',
        'views/hr_employee_rank.xml',
    ],
}
