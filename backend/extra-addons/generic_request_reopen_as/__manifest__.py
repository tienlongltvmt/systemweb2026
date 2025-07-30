{
    'name': "Generic Request Reopen As",

    'summary': """
        Allows users to reopen closed requests with a new type of request.
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.0.4.0',


    'external_dependencies': {
        'python': [
            'html2text',
        ],
    },

    # any module necessary for this one to work correctly
    'depends': [
        'base',
        'generic_request',
        'generic_request_parent'
    ],

    # always loaded
    'data': [
        'views/request_stage_route.xml',
        'views/request_wizard_close.xml',
    ],
    'demo': ['demo/request_type_seq.xml'],
    'images': ['static/description/banner.png'],
    'installable': True,
    'application': False,
    'license': 'OPL-1',
    'price': 20.0,
    'currency': 'EUR',
}
