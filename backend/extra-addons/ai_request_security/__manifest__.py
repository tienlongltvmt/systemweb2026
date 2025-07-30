{
    'name': "AI - SystemZ Request Security",

    'summary': """

    """,

    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.0.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'sz_roles_employee',
        'sz2_servicedesk_customize',
        'ai_request_fund'
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'data/functions.xml',
        'data/config_data.xml',
        'data/web_request_detail_field_data.xml',
        'data/request_list_field_data.xml',
        'data/mobile_request_detail_field_data.xml',
        'data/mobile_request_detail_button_data.xml',
        'data/menus.xml',
    ],

    'demo': [
    ],

    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
