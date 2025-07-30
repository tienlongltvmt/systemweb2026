{
    'name': "AI - SystemZ Request Schedule",

    'summary': """

    """,

    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'base',
        'sz2_servicedesk_customize',
        'queue_job',
        'hr_holidays_public',
        'ai_request_api',
    ],

    # always loaded
    'data': [
        'security/request_schedule_security.xml',
        'security/ir.model.access.csv',

        'data/schedule_month_data.xml',
        'data/schedule_month_day_data.xml',
        'data/schedule_week_day_data.xml',
        'data/schedule_sequence.xml',
        'data/ir_cron.xml',
        'views/request_schedule.xml',
    ],

    'demo': [

    ],

    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}

