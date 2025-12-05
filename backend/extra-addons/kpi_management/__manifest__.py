# -*- coding: utf-8 -*-
{
    'name': 'Quản lý KPI',
    'version': '1.0',
    'summary': 'Quản lý KPI',
    'description': """
        Quản lý KPI""",
    'depends': [
        'base',
        'mail',
        'hr',
        'sz_user_roles',
        'ai_request_security',
    ],
    'data': [
        'security/groups.xml',
        'security/ir.model.access.csv',
        'data/res_permissions.xml',
        'data/res_roles.xml',
        'data/ir_cron.xml',
        'data/menus.xml',
        'views/kpi_masterdata.xml',
        'views/kpi_objective.xml',
        'views/kpi_plan.xml',
        'views/kpi_assign.xml',
        'views/kpi_config.xml',
        'views/kpi_period.xml',
        'views/kpi_employee.xml',
        'views/kpi_assign_target.xml',
        'views/kpi_report.xml',
        'views/kpi_masterdata_assessment.xml',
        'views/kpi_assessment.xml',
        'views/kpi_masterdata_working_hours_standard.xml',
        'views/hr_employee.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
