{
    'name': "Generic Request Field",

    'summary': """
        Add configurable fields to requests
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.2.4.0',

    # any module necessary for this one to work correctly
    'depends': [
        'generic_request',
        'http_routing',
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'views/assets.xml',
        'views/request_field_view.xml',
        'views/request_type_view.xml',
        'views/request_request_view.xml',
    ],
    'demo': [
        'demo/request_type_field.xml',
    ],
    'qweb': [
        'static/src/xml/fields_widget.xml',
    ],

    'images': ['static/description/banner.png'],
    'installable': True,
    'application': False,
    'license': 'OPL-1',
    'price': 10.0,
    'currency': 'EUR',
}
