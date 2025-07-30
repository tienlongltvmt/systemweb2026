{
    'name': "AI - Azure User Tracking",
    'summary': """
        Tracking User Actions.
    """,
    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'report_xlsx',
        'ai_masterdata_importer',
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'views/user_session_views.xml',
        'views/user_session_report_view.xml',
    ],

    'demo': [

    ],

    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
