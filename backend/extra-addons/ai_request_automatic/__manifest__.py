{
    'name': "AI - SystemZ Request Automatic CronJob",

    'summary': """

    """,

    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'base', 'mail', 'sz2_servicedesk_customize'
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'data/request_automatic_complete_cronjob.xml',
        'views/request_automatic_complete.xml',
    ],

    'demo': [

    ],

    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
