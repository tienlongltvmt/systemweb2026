{
    'name': 'Website Service Desk (Project)',
    'category': 'Service Desk',
    'summary': 'Project support in Website Service Desk',
    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'license': 'OPL-1',
    'version': '14.0.1.1.5',
    'depends': [
        'crnd_wsd',
        'generic_request_project',
    ],
    'data': [
        'templates/templates.xml',
    ],
    'demo': [
        'demo/demo_request_with_task.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': False,
    'price': 10.0,
    'currency': 'EUR',
}
