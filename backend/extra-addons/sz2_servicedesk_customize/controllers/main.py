# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.
import logging
import werkzeug

from odoo import http, _
from odoo.addons.auth_signup.models.res_users import SignupError
from odoo.addons.web.controllers.main import ensure_db, Home
from odoo.addons.base_setup.controllers.main import BaseSetup
from odoo.exceptions import UserError
from odoo.http import request

_logger = logging.getLogger(__name__)


class AuthSignupHome(Home):

    @http.route()
    def web_login(self, *args, **kw):
        ensure_db()
        if request.params.get('redirect'):
            request.params['redirect'] = ''
        return super(AuthSignupHome, self).web_login(*args, **kw)


class Session(http.Controller):

    @http.route('/web/session/logout', type='http', auth="none")
    def logout(self, redirect='/web'):
        redirect = '/web'
        request.session.logout(keep_db=True)
        return werkzeug.utils.redirect(redirect, 303)
