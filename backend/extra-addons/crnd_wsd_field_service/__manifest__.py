{
    'name': 'Website Service Desk (Field + Service)',
    'category': 'Service Desk',
    'summary': """
        This module provides integration between the Website Service Desk,
        Generic Request Fileds and Generic Service modules.
    """,
    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'license': 'OPL-1',
    'version': '14.0.1.1.2',
    'depends': [
        'crnd_wsd_field',
        'crnd_wsd_service',
        'generic_request_field_service',
    ],
    'data': [
        'views/templates.xml',
    ],
    'demo': [
        'demo/request_type_create_vm.xml',
    ],
    'images': ['static/description/banner.png'],
    'installable': True,
    'auto_install': True,
    'price': 30.0,
    'currency': 'EUR',
}
