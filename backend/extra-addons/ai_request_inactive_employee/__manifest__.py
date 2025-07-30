{
    'name': "AI - SystemZ Request Inactive Employee",

    'summary': """
    
    """,
    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'base', 'mail', 'sz2_mobile_app_api', 'sz2_synchronize_sap'
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'data/request_inactive_employee_cronjob.xml',
        'data/mail_template.xml',
        'data/res_lang.xml',
        'views/request_inactive_employee.xml',
        'views/res_lang.xml',
    ],

    'demo': [

    ],

    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
