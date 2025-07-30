{
    'name': 'Website Service Desk (Service)',
    'category': 'Service Desk',
    'summary': 'Serives support in Website Service Desk',
    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'license': 'OPL-1',
    'version': '14.0.1.7.0',
    'depends': [
        'crnd_wsd',
        'generic_request_service',
    ],
    'data': [
        # 'security/security.xml',
        'templates/templates.xml',
        'views/generic_service.xml',
    ],
    'demo': [
        'demo/generic_service.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': False,
    'price': 20.0,
    'currency': 'EUR',
}
