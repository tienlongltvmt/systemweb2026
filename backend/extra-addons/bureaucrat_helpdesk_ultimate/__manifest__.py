{
    'name': "Bureaucrat Helpdesk Ultimate",

    'summary': """
        Help desk ultimate
    """,

    'author': "Center of Research and Development",
    'website': "https://crnd.pro",
    'version': '14.0.1.6.0',
    'category': 'Helpdesk',

    # any module necessary for this one to work correctly
    'depends': [
        'bureaucrat_helpdesk_pro',
        'generic_request_action',
        # 'generic_request_action_invoice',
        'generic_request_action_priority',
        # 'generic_request_action_project',
        'generic_request_action_subrequest',
        # 'generic_request_action_survey',
        'generic_request_action_tag',
        'generic_request_parent',
        # 'generic_request_project',
        # 'generic_request_project_timesheet',
        'generic_request_related_doc',
        'generic_request_related_requests',
        'generic_request_reopen_as',
        'generic_request_sale',
        # 'generic_request_survey',
        'generic_request_route_auto',
        'crnd_wsd_subrequest',
        'crnd_wsd_project',
        'crnd_wsd_related_doc',
        'crnd_wsd_related_request',
    ],

    # always loaded
    'data': [
    ],
    'images': ['static/description/banner.gif'],
    'demo': [],

    'installable': True,
    'application': True,
    'license': 'OPL-1',

    'price': 1.0,
    'currency': 'EUR',
    "live_test_url": "https://yodoo.systems/saas/"
                     "template/helpdesk-ultimate-demo-data-72",
}
