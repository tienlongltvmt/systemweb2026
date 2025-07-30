{
    'name': "Bureaucrat Service Desk Ultimate",

    'summary': """
        Service Desk / Helpdesk / Requests / Tickets
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'version': '14.0.1.4.0',
    'category': 'Service Desk',

    # any module necessary for this one to work correctly
    'depends': [
        'bureaucrat_helpdesk_ultimate',
        'bureaucrat_servicedesk_pro',
        'generic_team_tag',
        'generic_team_calendar',
        'generic_assignment_hr',
        'generic_assignment_team',
        'generic_assignment_project',
        'generic_request_condition_service',
        'generic_request_action_subrequest_assignment',
    ],

    # always loaded
    'data': [
    ],
    'images': ['static/description/banner.gif'],
    'demo': [],

    'installable': True,
    'application': True,
    'license': 'OPL-1',

    'price': 1.0,
    'currency': 'EUR',
    "live_test_url": "https://yodoo.systems/saas/"
                     "template/service-desk-ultimate-demo-data-80",
}
