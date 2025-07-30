{
    'name': "SystemZ master data HR Portal",

    'summary': """
SystemZ master data HR Portal
    """,

    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': ['base', 'sz2_servicedesk_customize'],

    # always loaded
    'data': [
        'views/import_masterdata_hr_portal.xml'
    ],
}
