{
    'name': 'Website Service Desk (Related doc)',
    'category': 'Service Desk',
    'summary': 'Integration addon (Related doc feature)',
    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'license': 'OPL-1',
    'version': '14.0.0.5.0',

    'depends': [
        'crnd_wsd',
        'generic_request_related_doc',
    ],
    'data': [
        'templates/related_doc.xml',
    ],
    'demo': [
        'demo/demo_request.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': False,
    'price': 50.0,
    'currency': 'EUR',
}
