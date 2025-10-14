# -*- coding: utf-8 -*-

from odoo.http import request, Controller, route
from . import common
import traceback
import logging
import json
from odoo import http

_logger = logging.getLogger(__name__)


class HrEmployeeController(Controller):

    # Show all employees
    @route('/api/v2/hr_employees/<action>', auth='public', type='json', save_session=False, methods=["POST"])
    def show_hr_employees(self, action=None):
        """
            Publish api to get all employees
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            if action == 'list':
                if not env['hr.employee']._check_action_permission('show_data'):
                    return {
                        'RESULT': 'ERROR',
                        'DATA': {},
                        'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : GENERAL_GENENAL',
                        'STATUS_CODE': '04'
                    }
                keyword = request.jsonrequest.get('keyword', False)
                department_id = request.jsonrequest.get('department_id', False)
                active = request.jsonrequest.get('active', 'none')
                page = request.jsonrequest.get('page', 1)
                limit = request.jsonrequest.get('limit', 100)
                related_department_flag = request.jsonrequest.get('related_department_flag', False)
                if not env['ir.config_parameter'].check_limit_records_response(limit):
                    return {
                        "RESULT": "ERROR",
                        "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                        "STATUS_CODE": "05"
                    }
                return env['hr.employee'].show_data(keyword, department_id, active, page, limit, related_department_flag=related_department_flag)
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @http.route('/api/v2/import_hr_employees', auth='public',
                save_session=False, csrf=False, methods=["POST"])
    def import_hr_employees(self):
        env, error = common.authenticate_user(request)
        if error:
            return request.make_response(json.dumps(error), headers=[
                ('Content-Type', 'application/json')])
        if not env.user.has_group('base.group_system'):
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này!',
                'STATUS_CODE': '04'
            }
        try:
            filedata = request.params['file'].stream.read()
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Lỗi định dạng tài liệu nhập!',
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[
                ('Content-Type', 'application/json')])
        try:
            data_type = request.params['data_type']
            if data_type not in ['employee', 'job', 'department']:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Loại dữ liệu không hợp lệ!',
                    'STATUS_CODE': '04'
                }
            if data_type == 'employee':
                res = env['hr.employee'].import_data_from_file(filedata)
            elif data_type == 'job':
                res = env['hr.employee'].import_hr_job_from_file(filedata)
            else:
                res = env['hr.employee'].import_hr_department_from_file(filedata)
            return request.make_response(json.dumps(res), headers=[
                ('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[
                ('Content-Type', 'application/json')])
