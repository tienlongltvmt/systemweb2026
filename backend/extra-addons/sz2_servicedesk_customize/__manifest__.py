{
    'name': "Sz2 Servicedesk Customize",

    'summary': """
        Customize servicedesk for SystemZ
    """,

    'author': "",
    'website': "",
    'category': 'Servicedesk',
    'version': '14.0.1.99.0',

    # any module necessary for this one to work correctly
    'depends': [
        'hr',
        'generic_request',
        'generic_request_sla',
        'generic_assignment_hr',
        'generic_assignment',
        'generic_service',
        'generic_request_service',
        'z_download_report',
        'mail',
        'generic_request_parent',
        'sz_user_roles',
        'generic_request_sla_log'
    ],

    # always loaded
    'data': [
        'security/ir.model.access.csv',
        'data/sequence_view.xml',
        # 'data/generic_request.xml',
        'security/group_department.xml',
        'data/mail_template.xml',
        'data/request_event_type.xml',
        'data/bas_request_type.xml',
        'data/ir_config_parameter.xml',
        'wizzard/db_migration_wizard_view.xml',
        'wizzard/wizard_open_tag_form_view.xml',
        # 'wizzard/report_tinhinhxulydvnoibo_view.xml',
        'wizzard/request_wizard_refuse_view.xml',
        'wizzard/wizard_update_deadline_view.xml',
        'views/res_config_settings.xml',
        'views/request_kind_line_views.xml',
        'views/request_stage_view.xml',
        'views/bas_attribute_view.xml',
        'views/bas_attribute_value_view.xml',
        'views/request_stage_route_view.xml',
        'wizzard/request_wizard_start_views.xml',
        'views/request_budget_view.xml',
        'views/bas_unit_code_view.xml',
        'views/generic_assign_policy_view.xml',
        'views/request_views.xml',
        'views/bas_config_type_stage_view.xml',
        'views/request_type_view.xml',
        'views/bas_group_noti_view.xml',
        'views/mail_channel_view.xml',
        'views/request_sla_rule_view.xml',
        'views/generic_service_view.xml',
        'views/request_category_view.xml',
        'views/bas_reason_view.xml',
        # 'views/bas_warning_view.xml',
        # 'views/bas_title_request_view.xml',
        'views/sla_rule_tag_line_view.xml',
        'views/deadline_log_view.xml',
        'views/hr_department_view.xml',
        'views/res_users_view.xml',
        # 'views/bas_rule_remind_view.xml',
        'views/res_lang_view.xml',
        'wizzard/request_wizard_waiting_done_view.xml',
        'wizzard/request_wizard_rate_task_view.xml',
        'wizzard/request_wizard_warning_start_view.xml',
        'views/menu.xml',
        'data/ir_cron.xml',
        'security/res_permissions.xml',
        'security/res_roles.xml',
        # 'security/security.xml',
    ],
    'qweb': [
        'static/src/xml/debug.xml',
    ],

    'demo': [

    ],

    'images': ['static/description/banner.gif'],
    'installable': True,
    'application': True,
    'license': 'LGPL-3',
}
