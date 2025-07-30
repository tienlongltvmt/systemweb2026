{
    'name': "Generic Request Parent",

    'summary': """
        Add parent / child relationship.
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.1.12.0',

    # any module necessary for this one to work correctly
    'depends': [
        'generic_request',
    ],

    # always loaded
    'data': [
        'security/security.xml',
        'security/ir.model.access.csv',
        'data/mail_subtype.xml',
        'wizard/request_wizard_set_parent.xml',
        'views/request_request_view.xml',
        'views/mail_template.xml',
        'data/request_event_type.xml',
        'views/request_event.xml',

    ],
    'demo': [
        'demo/demo.xml',
    ],

    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': False,
    'application': False,
    'license': 'OPL-1',
    'price': 10.0,
    'currency': 'EUR',
}
