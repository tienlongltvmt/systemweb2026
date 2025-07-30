# -*- coding: utf-8 -*-

from odoo import http, _
from odoo.http import request
from . import common
import json
import traceback
import logging

_logger = logging.getLogger(__name__)
from odoo.exceptions import AccessError


class AssignmentRuleCode(http.Controller):

    # Upload excel file to import assignment rule codes
    @http.route('/api/v2/import_assignment_rule_code', save_session=False, auth='public', csrf=False, methods=["POST"])
    def import_assignment_rule_code(self):
        """
            Publish api to import assignment rule codes
        """
        env, error = common.authenticate_user(request)

        check_permission = env['assignment.rule.code']._check_action_permission('import_data_from_file')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_code',
                'STATUS_CODE': '04'
            }

        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        try:
            filedata = request.params['file'].stream.read()
            res = env['assignment.rule.code'].import_data_from_file(filedata)
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
        return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # Export assignment codes
    @http.route('/api/v2/export_assignment_code', auth='public', type='json', save_session=False, methods=["POST"])
    def export_assignment_code(self):
        """
            Publish api to export assignment codes
        """
        env, error = common.authenticate_user(request)
        check_permission = env['assignment.rule.code']._check_action_permission('export_assignment_code')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_code',
                'STATUS_CODE': '04'
            }

        if error:
            return error
        try:
            department = request.jsonrequest.get('department', 0)
            user = request.jsonrequest.get('user', 0)
            keyword = request.jsonrequest.get('keyword', 0)
            active = request.jsonrequest.get('active', None)

            res, report_id, msg = env['assignment.rule.code'].export_assignment_code(department, user, active, keyword)

            if not res:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': msg,
                }
            return {
                'RESULT': 'SUCCESS',
                'MESSAGE': msg,
                'report_id': report_id
            }
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    # Show all assignment rule code or Update, delete specific assignment rule code
    @http.route('/api/v2/assignment_rule_codes/<action>', auth='public', type='json', save_session=False, methods=["POST"])
    def show_assignment_rule_codes(self, action=None):
        """
            Publish api to get all assignment rule code records or update, delete specific assignment rule code record
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            ctx = (request.env.context.copy())
            ctx.update(from_api=True)
            request.env.context = ctx
            if action == 'list':
                limit = request.jsonrequest.get('limit', 100)
                if not env['ir.config_parameter'].check_limit_records_response(limit):
                    return {
                        "RESULT": "ERROR",
                        "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                        "STATUS_CODE": "05"
                    }
                page = request.jsonrequest.get('page', 1)
                filter = request.jsonrequest.get('filter_condition', {})
                sort = request.jsonrequest.get('sort', False)
                check_permission = env['assignment.rule.code']._check_action_permission('show_data')
                if not check_permission:
                    return {
                        'RESULT': 'ERROR',
                        'DATA': {},
                        'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_code',
                        'STATUS_CODE': '04'
                    }
                records, total_records = env['assignment.rule.code'].show_data(filter, limit, page, sort)
                return {
                    'RESULT': 'SUCCESS',
                    'DATA': records,
                    'TOTAL_RECORDS': total_records
                }
            elif action == 'update':
                if (request.jsonrequest.get('id', False) or request.jsonrequest.get('ids', False)) \
                        and request.jsonrequest.get('data', False):
                    code_ids = request.jsonrequest.get('ids') or request.jsonrequest.get('id', False)
                    data = request.jsonrequest.get('data')
                    check_permission = env['assignment.rule.code']._check_action_permission(
                        'update_record')
                    if not check_permission:
                        return {
                            'RESULT': 'ERROR',
                            'DATA': {},
                            'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_code',
                            'STATUS_CODE': '04'
                        }
                    return env['assignment.rule.code'].update_record(code_ids, data)
            elif action == 'delete':
                if request.jsonrequest.get('id', False):
                    code_ids = request.jsonrequest.get('id')
                    check_permission = env['assignment.rule.code']._check_action_permission(
                        'delete_record')
                    if not check_permission:
                        return {
                            'RESULT': 'ERROR',
                            'DATA': {},
                            'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_code',
                            'STATUS_CODE': '04'
                        }
                    return env['assignment.rule.code'].delete_record(code_ids)
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
