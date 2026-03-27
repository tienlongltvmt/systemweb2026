# -*- coding: utf-8 -*-
import uuid
from odoo import fields, models, _
import jwt
from datetime import datetime
from odoo.exceptions import ValidationError, AccessError
import logging

_logger = logging.getLogger(__name__ + ' [TOKEN]')


class Token(models.Model):
    _name = 'bas.token'
    _description = 'Bas Token'

    user_id = fields.Many2one('res.users', string='User')
    name = fields.Char(string='Token Number')
    type = fields.Selection([('android', 'Android'), ('ios', 'IOS')])
    device_token = fields.Char(string='Device UDID')
    token_id = fields.Char(string='Token ID')
    check_login = fields.Boolean(string='Check Login', default=False)
    expire_date = fields.Datetime(string='Token Expire Date')

    def get_user_access_token(self):
        """
        Deprecated
        @return:
        """
        token = uuid.uuid4().hex
        return token

    def create_token(self, user_token, user, device_token):
        """

        @param user_token:
        @param user:
        @param device_token:
        @return:
        """
        token_decoded = self.decode_jwt_token(jwt_token=user_token)
        exp_date = False
        if token_decoded:
            exp = token_decoded.get('exp')
            exp_date = datetime.fromtimestamp(int(exp))
        token_obj = self.search([('device_token', '=', device_token), ('device_token', '!=', False)], limit=1)
        if not token_obj.id:
            return self.create([{
                'token_id': user_token,
                'user_id': user.id,
                'check_login': True,
                'device_token': device_token,
                'expire_date': exp_date
            }])
        token_obj.write({
            'token_id': user_token,
            'user_id': user.id,
            'check_login': True,
            'expire_date': exp_date
        })
        return token_obj

    def check_token(self, token, *args, **kwargs):
        """

        @param token:
        @param kwargs:
        @return:
        """
        try:
            token_decoded = jwt.decode(token, options={"verify_signature": False})
        except Exception as e:
            _logger.error(f'Cannot decode token.\n{e.__repr__()}')
            raise AccessError(_('Token is not valid or expired!'))

        token_obj = self.sudo().search([('token_id', '=', token)])
        # if not token_obj.id:
        #     _logger.error('Token not found in system')
        #     _logger.error('Token not found in system: ' + str(token))
        #     raise AccessError(_('Token is not valid or expired!'))

        login = token_decoded.get('unique_name')
        user = self.env['res.users'].sudo().search([('login', '=', login)])

        # if not user.id:
        #     _logger.error('User in token not found in system!')
        #     raise AccessError(_('Token is not valid or expired!'))
        #
        # if user.id != token_obj.user_id.id:
        #     _logger.error(f'Token for user {user.name} is not valid!')
        #     raise AccessError(_('Token is not valid or expired!'))
        #
        # if token_obj.expire_date < datetime.now():
        #     _logger.info(f'Token for user {user.name} has expired!')
        #     raise AccessError(_('Token is not valid or expired!'))

        return user

    def delete_token(self, token):
        token_obj = self.sudo().search([('token_id', '=', token)])
        if token_obj:
            token_obj.sudo().unlink()
        return True

    def decode_jwt_token(self, jwt_token, verify_signature=False):
        if jwt_token:
            if verify_signature:
                token_decode = jwt.decode(jwt_token, algorithms='HS256', options={"verify_signature": verify_signature})
            else:
                token_decode = jwt.decode(jwt_token, options={"verify_signature": False})
        else:
            token_decode = False
        return token_decode

    def automation_delete_expire_token(self):
        token_expire = self.search([('expire_date', '<', datetime.now())])
        if token_expire:
            token_expire.sudo().unlink()

    def validate_file_extension(self, file_name):
        ext = file_name.split('.')[-1]  # [0] returns path+filename
        valid_extensions = self.env['ir.config_parameter'].get_param('sz2_mobile_app_api.allowed_mime_types_file')
        if not valid_extensions:
            raise Exception('Please config valid_attachment_file_types')
        valid_extensions = valid_extensions.split(',')
        if ext.lower() not in valid_extensions:
            raise Exception(
                f'Tệp tin {file_name} có định dạng không thỏa mãn điều kiện an ninh bảo mật! (Không được upload các file có định dạng: .html, .htm, .js, .xml, .css, exe, ...)')

    def validate_file_extension_return_boolean(self, file_name):
        ext = file_name.split('.')[-1]  # [0] returns path+filename
        valid_extensions = self.env['ir.config_parameter'].get_param('sz2_mobile_app_api.allowed_mime_types_file')
        if not valid_extensions:
            return False
        valid_extensions = valid_extensions.split(',')
        if ext.lower() not in valid_extensions:
            return False
        return True

    def get_device_token_by_user(self, users):
        """

        @param users: res.users() or int or list of int
        @return:
        """
        if isinstance(users, int):
            users = [users]
        if not isinstance(users, list):
            users = users.ids

        return list(set(self.sudo().search([('user_id', 'in', users)]).mapped('device_token')))


class SystemZDeviceToken(models.AbstractModel):
    _inherit = 'systemz.device_token'

    def get_device_token_by_user(self, users):
        """

        @param users: res.users() or int or list of int
        @return:
        """
        return list(set(self.env['bas.token'].get_device_token_by_user(users)))
