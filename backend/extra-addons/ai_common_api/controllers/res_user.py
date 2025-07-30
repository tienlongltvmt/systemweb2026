from odoo.http import Controller, route, request, set_safe_image_headers, Response
from odoo import addons
import os
import base64
from .common import authenticate_user


class UserController(Controller):

    @route('/api/image/user_avatar/<int:user_id>', type='http', auth='public', methods=['GET'], csrf=False)
    def get_user_avatar(self, user_id):
        """

        @param user_id: int
        @return:
        """
        # Temporary disable authentication for getting user's avatar
        # TODO: Find a solution to solve Pentest issue
        # env, _, error = authenticate_user(request)
        # if error:
        #     return Response(error, headers={'Content-Type': 'text/html'}, status=401)
        user = request.env['res.users'].sudo().search([('id', '=', user_id), '|', ('active', '=', True), ('active', '=', False)])
        if user:
            if not user.image_128:
                module_path = os.path.dirname(addons.ai_masterdata_importer.__file__)
                image_data = open(os.path.join(module_path, 'static/images/default_avatar.png'), 'rb').read()
            else:
                image_data = base64.b64decode(user.image_128)
            headers = []
            headers = set_safe_image_headers(headers, image_data)
            return request.make_response(image_data, headers=headers)
        else:
            return request.not_found()

    @route('/api/hr_employee_position/get_user_avatar_by_employee_code/<string:employee_code>', type='http', auth='public', methods=['GET'], csrf=False)
    def get_user_avatarby_position(self, employee_code):
        """

        @param employee_code: string
        @return:
        """
        module_path = os.path.dirname(addons.ai_masterdata_importer.__file__)
        image_data = open(os.path.join(module_path, 'static/images/default_avatar.png'), 'rb').read()
        headers = []
        headers = set_safe_image_headers(headers, image_data)

        if not isinstance(employee_code, str):
            employee_code = str(employee_code)

        if len(employee_code) != 8:
            return request.make_response(image_data, headers=headers)

        employee = request.env['hr.employee.position'].sudo().search([('employee_code', '=', employee_code)], limit=1)
        if not employee:
            return request.make_response(image_data, headers=headers)

        user = employee.employee_id.user_id
        if not user:
            return request.make_response(image_data, headers=headers)

        if user.image_128:
            image_data = base64.b64decode(user.image_128)
        headers = []
        headers = set_safe_image_headers(headers, image_data)
        return request.make_response(image_data, headers=headers)
