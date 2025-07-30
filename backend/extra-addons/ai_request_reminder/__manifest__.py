{
    'name': "AI - SystemZ Request Reminder",

    'summary': """

    """,

    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'sz2_mobile_app_api', 'mail'
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'data/reminder_cronjob.xml',
        'data/reminder_object_data.xml',
        'views/reminder_job_rule.xml',
        'views/reminder_job_diary.xml',
        'views/res_users.xml',
    ],

    'demo': [

    ],

    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
