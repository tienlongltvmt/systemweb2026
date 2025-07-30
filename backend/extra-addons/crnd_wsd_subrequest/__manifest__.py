{
    'name': 'Website Service Desk (Subrequests)',
    'category': 'Service Desk',
    'summary': 'Integration addon (Subrequests feature)',
    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'license': 'OPL-1',
    'version': '14.0.1.3.0',

    'depends': [
        'crnd_wsd',
        'generic_request_parent',
    ],
    'data': [
        'views/assets.xml',
        'templates/requests.xml',
    ],
    'demo': [
        'demo/request_request.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': True,
    'price': 10.0,
    'currency': 'EUR',
}
