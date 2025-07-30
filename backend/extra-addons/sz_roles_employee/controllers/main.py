# -*- coding: utf-8 -*-
from odoo import http
import logging
from odoo.exceptions import except_orm
import requests
from io import BytesIO
import base64

class GetAvatarEmployee(http.Controller):
    @http.route('/get_avatar_employee', auth='public')
    def get_avatar_employee(self, **kw):
        http.request.env.cr.execute("""SELECT employee_code FROM sync_image_employee where log != '<Response [200]>' """)
        datas = http.request.env.cr.dictfetchall()
        for d in datas:
            employees = http.request.env['hr.employee'].sudo().search([('barcode', 'in', [d['employee_code'], '00' + d['employee_code']])])
            for employee in employees:
                if employee.user_id:
                    employee.user_id.image_1920 = False
                employee.image_1920 = False
        return 'DONE'
