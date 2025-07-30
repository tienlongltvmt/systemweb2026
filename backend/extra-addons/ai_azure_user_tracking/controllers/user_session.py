from odoo import http, _
from odoo.http import request
import importlib

synchronize_azure_ad_login = importlib.import_module('odoo.addons.sz2_mobile_app_api.controllers.synchronize_azure_ad_login')
home_api = importlib.import_module('odoo.addons.sz2_mobile_app_api.controllers.home_api')


class AzureADRestAPI(synchronize_azure_ad_login.AzureADRestAPI):

    @http.route(['/api/v1/res_users/get_token_from_azure'], type='json', save_session=False, auth="public", methods=['POST'])
    def get_token_from_azure(self, **post):
        res = super(AzureADRestAPI, self).get_token_from_azure(**post)
        request.env['user.session'].sudo().get_user_login_information(res)

        return res


class HomeScreen(home_api.HomeScreen):

    @http.route(['/api/v1/post_concurrently_department'], auth='public', type='json', save_session=False, methods=['POST'])
    def post_concurrently_department(self, **post_data):
        res = super(HomeScreen, self).post_concurrently_department(**post_data)
        request.env['user.session'].sudo().get_user_department_transfers(res)

        return res
