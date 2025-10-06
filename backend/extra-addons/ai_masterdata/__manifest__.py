{
    'name': "AI - SystemZ Master Data",

    'summary': """
        
    """,

    'author': "",
    'website': "",
    'category': '',
    'version': '14.0.1.0.0',

    # any module necessary for this one to work correctly
    'depends': [
        'sz2_mobile_app_api',
        'sz2_synchronize_sap',
        'hr_holidays_public'
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'security/empty_group.xml',
        'data/sequence.xml',
        'data/res_permissions.xml',
        'data/res_roles.xml',
        'wizard/ir.model.access.csv',
        'wizard/wizard_user_department_permission.xml',
        'views/res_users.xml',
        'views/generic_service.xml',
        'views/assignment_rule_code_view.xml',
        'views/attribute_view.xml',
        'views/generic_assign_rule.xml',
        'views/request_sla_rule.xml',
        'views/request_type_view.xml',
        'views/request_wizard_rate_task.xml',
        'views/request_request.xml',
        'views/request_kind_line.xml',
        'views/bas_project_management.xml',
        # 'views/bas_worklist.xml',
        # 'views/bas_deliverables.xml',
        'views/hr_department_view.xml',
        'views/sla_rule_tag_line.xml',
        'views/menuitem.xml',
        'views/experience_job.xml',
        'views/request_artifact_counter_unit.xml',
        'data/ir_cron_generic_assign_policy_rule_cron_job.xml'
    ],

    'demo': [

    ],

    'images': ['static/description/banner.gif'],
    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
