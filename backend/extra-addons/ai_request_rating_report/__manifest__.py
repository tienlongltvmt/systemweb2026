{
  'name': 'AI Request Rating Report',
  'version': '1.0',
  'summary': 'AI Request Rating Report',
  'sequence': 10,
  'description': """AI Request Rating Report""",
  'category': 'Request',
  'depends': [
    'ai_request_rating',
    'ai_contact',
    'ai_request_security',
    'sz_user_roles'
  ],
  'data': [
    'security/rating_report_permissions.xml',
    'security/rating_report_roles.xml',
    'data/general_rating_report_group.xml',
    'data/menu.xml',
  ],
  'demo': [],
  'qweb': [],
  'installable': True,
  'application': True,
  'auto_install': False,
  'license': 'LGPL-3'
}
