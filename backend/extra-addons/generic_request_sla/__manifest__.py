{
    'name': "Generic Request SLA",

    'summary': """
        Allows you to use a Service Level Agreement when dealing with requests.
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",

    'category': 'Generic Request',
    'version': '14.0.1.2.0',

    # any module necessary for this one to work correctly
    'depends': [
        'mail',
        'generic_request',
        'generic_request_sla_log',
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'data/ir_cron.xml',
        'data/request_sla_rule_type.xml',
        'data/request_event_type.xml',
        'views/request_sla_rule_view.xml',
        # 'views/request_sla_rule_line_view.xml',
        # 'views/request_sla_rule_type_view.xml',
        'views/request_type_view.xml',
        'views/request_request_view.xml',
        'views/request_sla_control_view.xml',
        # 'views/request_event.xml',
        'views/mail_templates.xml',
    ],
    'demo': [
        'demo/resource_calendar.xml',
        'demo/request_type_sla.xml',
        'demo/request_type_sla_complex.xml',
    ],
    'images': ['static/description/banner.gif'],
    'installable': True,
    'auto_install': False,
    'application': False,
    'license': 'OPL-1',
    'price': 100.0,
    'currency': 'EUR',
}
