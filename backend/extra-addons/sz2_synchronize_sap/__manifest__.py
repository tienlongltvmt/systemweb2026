{
    'name': "Sz2 Synchronize SAP",

    'summary': """
        Synchronize data from SAP for SystemZ
    """,

    'author': "",
    'website': "",
    'category': 'Servicedesk',
    'version': '14.0.1.99.0',
    
    # any module necessary for this one to work correctly
    'depends': [
        'generic_request',
        'generic_request_sla',
        'generic_assignment_hr',
        'sz2_servicedesk_customize',
        'queue_job',
        'sz_user_roles'
    ],

    # always loaded
    'data': [
        'data/get_sap_data_cron.xml',
        'data/queue_job.xml',
        'data/mail_template.xml',
        'data/ir_config_parameter.xml',
        'security/ir.model.access.csv',
        'views/bas_import_sap_view.xml',
        'views/commitment_group_view.xml',
        'views/fund_center_view.xml',
        'views/bas_import_sap_log_view.xml',
        'views/hr_department_view.xml',
        'views/hr_job_view.xml',
        'views/hr_employee_view.xml',
        'views/res_config.xml',
        'views/sap_api_synchronize_log_view.xml',
        'views/import_users.xml',
        'views/bas_group_department_pp.xml',
        'views/master_data_kpi.xml',

    ],

    'demo': [
        
    ],

    'images': ['static/description/banner.gif'],
    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
