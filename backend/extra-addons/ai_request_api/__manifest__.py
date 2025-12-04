{
    'name': 'AI Request API',
    'version': '1.0',
    'summary': 'AI Request API',
    'sequence': 10,
    'description': """AI Request API""",
    'category': 'API',
    'depends': [
        'ai_request_security',
        'ai_request_fund',
        'ai_request_rating',
        'sz_sharepoint_document'
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/ir_config_parameter.xml',
        'data/config_data.xml',
        'data/request_dashboard_tab_data.xml',
        'data/template_mail.xml',
        'data/template_noti.xml',
        'views/res_config_settings_views.xml',
        'reports/report_request_report.xml',
        'reports/report_request_results.xml'
    ],
    'demo': [],
    'qweb': [],
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
