{
    'name': "Generic Request (Action Subrequest)",

    'summary': """
        Automatically create sub-requests using automated
        actions
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.1.6.0',

    # any module necessary for this one to work correctly
    'depends': [
        'generic_request_action',
        'generic_request_parent',
    ],

    # always loaded
    'data': [
        'views/request_event_action.xml',
    ],
    'demo': [
    ],

    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': False,
    'application': False,
    'license': 'OPL-1',
    'price': 50.0,
    'currency': 'EUR',
}
