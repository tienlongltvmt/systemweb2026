{
    'name': "Bureaucrat Helpdesk Pro",

    'summary': """
        Help desk pro
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'version': '14.0.1.2.0',
    'category': 'Helpdesk',

    # any module necessary for this one to work correctly
    'depends': [
        'bureaucrat_helpdesk_plus',
        'generic_request_sla',
        'generic_request_sla_log',
        'generic_request_sla_priority',
        'generic_request_crm',
        'generic_request_invoicing',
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
                     "template/helpdesk-pro-demo-data-71",
}
