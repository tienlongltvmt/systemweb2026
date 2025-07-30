{
    'name': 'Website Service Desk (Tag)',
    'category': 'Service Desk',
    'summary': 'Tag support in Website Service Desk',
    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'license': 'OPL-1',
    'version': '14.0.0.6.0',
    'depends': [
        'crnd_wsd',
        'generic_request',
    ],
    'data': [
        'views/templates.xml',
    ],
    'demo': [
        'demo/request_type_generic.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': False,
    'price': 20.0,
    'currency': 'EUR',
}
