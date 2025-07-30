{
    'name': "AI - SystemZ Project management",

    'summary': """
    
    """,
    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.0.0.0',

    'depends': [
        'sz2_servicedesk_customize',
        'sz2_mobile_app_api'
    ],

    'data': [
        'security/ir.model.access.csv',
        'data/mail_template.xml',
        'views/project_view.xml',
        'views/project_config_view.xml',
        'data/detail_view_security.xml',
        'data/list_view_security.xml',
        'wizards/project_comment_popup.xml',
    ],

    'demo': [

    ],

    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
