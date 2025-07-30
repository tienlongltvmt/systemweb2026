# -*- coding: utf-8 -*-
{
    'name': 'Tích hợp data app manage engine (SDP Cloud)',
    'version': '1.0',
    'summary': 'Module support tích hợp data app manage engine (SDP Cloud)',
    'description': """Hỗ trợ đồng bộ dữ liệu sang app manage engine (SDP Cloud)""",
    'depends': [
        'base',
        'ai_request_api',
        'ai_common_api',
        'queue_job',
    ],
    'data': [
        # 'data/ir_config_parameter.xml'
        'security/ir.model.access.csv',
        'views/res_config_settings.xml',
        'views/sdp_cloud_sync_log.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3'
}
