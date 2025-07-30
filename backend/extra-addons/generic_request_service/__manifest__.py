{
    'name': "Generic Request Service",

    'summary': """
        Use Services and Levels of Service in Requests
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Service',
    'version': '14.0.1.18.0',

    # any module necessary for this one to work correctly
    'depends': [
        'generic_service',
        'generic_request',
    ],

    # always loaded
    'data': [
        'security/security.xml',
        'views/generic_service.xml',
        'views/request_service.xml',
        'views/request_category.xml',
        'views/request_request.xml',
        'views/request_event.xml',
        'views/request_type.xml',
        'views/mail_templates.xml',
        'views/res_partner.xml',
        'views/request_creation_template.xml',
        'reports/request_timesheet_report.xml',
        'data/request_event_type.xml',
    ],
    'demo': [
        'demo/request_types.xml',
        'demo/request_categories.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'application': False,
    'license': 'OPL-1',
    'price': 10.0,
    'currency': 'EUR',
}
