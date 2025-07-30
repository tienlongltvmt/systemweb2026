{
    'name': "Generic Request (mail integration)",

    'summary': """
        Easily manage mails sources to create requests.
        Create requests from incoming email in one click.
        Setup canned responses for chatter and messages.
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.1.3.1',

    # any module necessary for this one to work correctly
    'depends': [
        'generic_request',
        'fetchmail',
    ],

    # always loaded
    'data': [
        'data/request_event_type.xml',
        'views/assets_backend.xml',
        'security/ir.model.access.csv',
        'views/request_mail.xml',
        'views/request_mail_source.xml',
        'views/request_request.xml',
        'views/request_event.xml',
        'views/fetchmail_server.xml',
        'views/res_config_settings.xml',
    ],
    'demo': [
        'demo/request_creation_template.xml',
        'demo/request_mail_source.xml',
        'demo/request_request.xml',
    ],

    'images': ['static/description/banner.png'],
    'qweb': [
        'static/src/xml/extend_thread.xml',
    ],
    'installable': True,
    'application': False,
    'license': 'OPL-1',
    'price': 15.0,
    'currency': 'EUR',
}
