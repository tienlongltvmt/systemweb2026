{
    'name': "Bureaucrat Helpdesk Plus",

    'summary': """
        Help desk plus
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'version': '14.0.1.4.0',
    'category': 'Helpdesk',

    # any module necessary for this one to work correctly
    'depends': [
        'bureaucrat_helpdesk_lite',
        'generic_request_mail',
        'generic_request_field',
        'generic_request_calendar',
        'crnd_wsd_field',
        'crnd_wsd_tag',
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
                     "template/helpdesk-plus-demo-data-70",
}
