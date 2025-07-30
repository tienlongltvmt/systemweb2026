{
    'name': "Generic Request Project Timesheet",

    'summary': """
        Link requests with hr_timesheet
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.1.3.0',

    # any module necessary for this one to work correctly
    'depends': [
        'hr_timesheet',
        'generic_request_project',
        'base_field_m2m_view',
    ],

    # always loaded
    'data': [
        'security/security.xml',
        'security/ir.model.access.csv',
        'views/request_request_view.xml',
        'wizard/work_log_wizard.xml',
    ],
    'demo': [
        'demo/project_project.xml',
    ],

    'images': ['static/description/banner.png'],
    'installable': True,
    'application': False,
    'license': 'OPL-1',
    'price': 20.0,
    'currency': 'EUR',
}
