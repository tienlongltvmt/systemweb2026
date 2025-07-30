{
    'name': 'Website Service Desk (Field)',
    'category': 'Service Desk',
    'summary': """
        Provides integration between the Website Service Desk
        and Generic Request Fileds modules. Adds custom fields (string)
        to fill in while submitting the request.
    """,
    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'license': 'OPL-1',
    'version': '14.0.1.4.0',
    'depends': [
        'crnd_wsd',
        'generic_request_field'
    ],
    'data': [
        'views/templates.xml',
        'views/request_field.xml',
    ],
    'demo': [
        'demo/request_type_create_vm.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': False,
    'price': 10.0,
    'currency': 'EUR',
}
