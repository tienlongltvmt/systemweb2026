{
    'name': "Generic Request Project",

    'summary': """
        Link requests with project tasks
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.1.6.0',

    # any module necessary for this one to work correctly
    'depends': [
        'project',
        'generic_request',
        'base_field_m2m_view',
    ],

    # always loaded
    'data': [
        'views/request_request.xml',
        'views/project_task.xml',
        'views/request_event.xml',
        'data/request_event_type.xml',
    ],
    'demo': [
        'demo/request_type_with_task.xml'
    ],

    'images': ['static/description/banner.png'],
    'installable': True,
    'application': False,
    'license': 'OPL-1',
    'price': 10.0,
    'currency': 'EUR',
}
