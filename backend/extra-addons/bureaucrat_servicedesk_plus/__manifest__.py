{
    'name': "Bureaucrat Service Desk Plus",

    'summary': """
        Service Desk / Helpdesk / Requests / Tickets
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'version': '14.0.1.2.0',
    'category': 'Service Desk',

    # any module necessary for this one to work correctly
    'depends': [
        'bureaucrat_helpdesk_plus',
        'bureaucrat_servicedesk',
        'generic_request_field_service',
        'crnd_wsd_field_service',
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
                     "template/service-desk-plus-demo-data-78",
}
