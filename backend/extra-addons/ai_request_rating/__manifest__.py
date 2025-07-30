{
    'name': 'AI Request Rating',
    'version': '1.0',
    'summary': 'AI Request Rating',
    'sequence': 10,
    'description': """AI Request Rating""",
    'category': 'Request',
    'depends': [
        'ai_masterdata',
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/sequence_datas.xml',
        'data/rating_progress_datas.xml',
        'data/rating_attitude_datas.xml',
        'data/rating_quality_datas.xml',
        'data/email_templates.xml',

        'views/request_rating_config_view.xml',
        'views/request_rating_view.xml',
    ],
    'demo': [],
    'qweb': [],
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
