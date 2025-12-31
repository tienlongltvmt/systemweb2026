from odoo import models, fields, api, _
from odoo.exceptions import MissingError


class SystemZSettings(models.Model):
    _name = 'systemz.settings'
    _description = 'SystemZ Settings'

    name = fields.Char(string='Name')
    code = fields.Char(string='Code')
    description = fields.Text(string='Description')
    type = fields.Selection([
        ('notification', 'Notification'),
        ('email', 'Email')
    ], string='Type')
    default_value = fields.Char(string='Default value')
    application_id = fields.Many2one('systemz.application', string='Application')


class SystemZUserApplication(models.Model):
    _name = 'systemz.user.settings'
    _description = 'SystemZ User Settings'

    user_id = fields.Many2one(comodel_name='res.users', string='User')
    setting_id = fields.Many2one(comodel_name='systemz.settings', string='Setting')
    value = fields.Char(string='Value')

    def _get_published_model_action(self):
        published_model_action = super(SystemZUserApplication, self)._get_published_model_action()
        published_model_action.extend([
            'get_settings',
            'save_settings'
        ])
        return published_model_action
    def _get_model_action_permissions(self):
        published_action_permissions = super(SystemZUserApplication, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_settings': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'save_settings': ['sz2_servicedesk_customize.res_permissions_request_general']
        })
        return published_action_permissions

    def get_settings(self):
        # Danh sách mã ứng dụng cần ẩn vĩnh viễn
        hidden_app_codes = ['project', 'booking', 'help', 'travel', 'thanks', 'assets', 'okrs', 'kpi', 'voc', 'vehicle']
        
        noti_setting = self.env['systemz.settings'].search([])
        data = []
        for r in noti_setting:
            # Bỏ qua các settings thuộc application cần ẩn
            if r.application_id and r.application_id.code in hidden_app_codes:
                continue
                
            noti_user = self.search([('user_id', '=', self.env.user.id), ('setting_id', '=', r.id)])
            data.append({
                'id': r.id,
                'name': r.name,
                'description': r.description,
                'type': {
                    'value': r.type,
                    'string': r._get_selection_field_string('type', r.type)
                },
                'application': {
                    'id': r.application_id.id if r.application_id else False,
                    'code': r.application_id.code if r.application_id else False,
                    'name': r.application_id.name if r.application_id else False
                },
                'value': noti_user.value if noti_user.value else r.default_value,
            })
        return {
            'records': data,
            'total_record': len(data)
        }

    def save_settings(self, data):
        for rec in data:
            if not 'id' in rec:
                raise MissingError(f"Chưa nhập thông tin id!")
            if not 'value' in rec:
                raise MissingError(f"Chưa nhập thông tin value!")
            check_noti_user = self.search([('user_id', '=', self.env.user.id), ('setting_id', '=', rec['id'])])
            if check_noti_user:
                check_noti_user.write({
                    'value': rec['value']
                })
            else:
                check_noti_user.create({
                    'user_id': self.env.user.id,
                    'setting_id': rec['id'],
                    'value': rec['value']
                })
        return {
            'message': 'Chỉnh sửa thành công!'
        }
