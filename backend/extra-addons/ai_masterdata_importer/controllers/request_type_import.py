# -*- coding: utf-8 -*-

from odoo import http, _
from odoo.http import request, content_disposition
import json
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)
from odoo.exceptions import AccessError


class RequestType(http.Controller):

    # Upload excel file to import request types
    @http.route('/api/v2/import_request_type', auth='public', save_session=False, csrf=False, methods=["POST"])
    def import_request_type(self):
        """
            Publish api to import request types
        """
        env, error = common.authenticate_user(request)

        check_permission = env['request.type']._check_action_permission('import_data_from_file')  # TODO: Wrong permission, should be import_request_type
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_request_type',
                'STATUS_CODE': '04'
            }
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        try:
            filedata = request.params['file'].stream.read()
            res = env['request.type'].import_data_from_file(filedata)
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
                'MESSAGE': _('Không thể nhập dữ liệu từ file: %s' % e.__repr__()),
                'STATUS_CODE': '06'
            }

        return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # Create request type
    # @http.route('/api/v2/create_request_type', auth='public', type='json', save_session=False, methods=["POST"])
    # def create_request_type(self):
    #     """
    #         Publish api to create request type
    #     """
    #     env, error = common.authenticate_user(request)
    #     if error:
    #         return error
    #     try:
    #         if request.jsonrequest.get('data', False):
    #             data = request.jsonrequest.get('data')
    #             return env['request.type'].create_data(data)
    #     except Exception as e:
    #         env.cr.rollback()
    #         _logger.error(traceback.format_exc())
    #         return {
    #             'RESULT': 'ERROR',
    #             'MESSAGE': e.args,
    #             'STATUS_CODE': '06'
    #         }

    # Show all request types or show, update, delete specific request type
    @http.route('/api/v2/request_types/<action>', auth='public', type='json', save_session=False, methods=["POST"])
    def show_request_types(self, action=None):
        """
            Publish api to get all request type records or show, update, delete specific request type
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        ctx = (request.env.context.copy())
        ctx.update(from_api=True)
        request.env.context = ctx
        try:
            if action == 'list':
                if request.jsonrequest.get('id', False):
                    type_id = request.jsonrequest.get('id')
                    check_permission = env['request.type']._check_action_permission('show_data')
                    if not check_permission:
                        return {
                            'RESULT': 'ERROR',
                            'DATA': {},
                            'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_request_type',
                            'STATUS_CODE': '04'
                        }
                    return env['request.type'].show_data(type_id)

                filter_condition = request.jsonrequest.get('filter_condition', False)
                keyword = request.jsonrequest.get('keyword', False)
                service_keyword = request.jsonrequest.get('service_keyword', False)
                from_active = request.jsonrequest.get('from_active', False)
                to_active = request.jsonrequest.get('to_active', False)
                from_master_data = request.jsonrequest.get('from_master_data', False)
                service_ids = request.jsonrequest.get('service_ids', False)
                sort = request.jsonrequest.get('sort', False)
                active = request.jsonrequest.get('active', True)
                key_topic = request.jsonrequest.get('key_topic', None)

                page = request.jsonrequest.get('page', 1)
                limit = request.jsonrequest.get('limit', 100)
                if not env['ir.config_parameter'].check_limit_records_response(limit):
                    return {
                        "RESULT": "ERROR",
                        "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                        "STATUS_CODE": "05"
                    }
                check_permission = env['request.type']._check_action_permission('show_all')
                if not check_permission:
                    return {
                        'RESULT': 'ERROR',
                        'DATA': {},
                        'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_request_type',
                        'STATUS_CODE': '04'
                    }
                return env['request.type'].show_all(filter_condition, keyword, service_keyword, from_active, to_active,
                                                    service_ids, key_topic, active, from_master_data, page, limit, sort)

            elif action == 'update':
                if (request.jsonrequest.get('id', False) or request.jsonrequest.get('ids', False)) \
                        and request.jsonrequest.get('data', False):
                    type_ids = request.jsonrequest.get('ids') or request.jsonrequest.get('id', False)
                    data = request.jsonrequest.get('data')
                    check_permission = env['request.type']._check_action_permission('update_record')
                    if not check_permission:
                        return {
                            'RESULT': 'ERROR',
                            'DATA': {},
                            'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_request_type',
                            'STATUS_CODE': '04'
                        }
                    return env['request.type'].update_record(type_ids, data)
            elif action == 'delete':
                if request.jsonrequest.get('id', False):
                    type_ids = request.jsonrequest.get('id')
                    check_permission = env['request.type']._check_action_permission('delete_record')
                    if not check_permission:
                        return {
                            'RESULT': 'ERROR',
                            'DATA': {},
                            'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_request_type',
                            'STATUS_CODE': '04'
                        }
                    return env['request.type'].delete_record(type_ids)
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

    # Show all request types as grou by view
    @http.route('/api/v2/get_request_types_group_by', auth='public', type='json', save_session=False, methods=["POST"])
    def show_request_types_group_by(self, action=None):
        """
            Publish api to get all request type group by
        """
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            keyword = request.jsonrequest.get('keyword', False)
            service_keyword = request.jsonrequest.get('service_keyword', False)
            from_active = request.jsonrequest.get('from_active', False)
            to_active = request.jsonrequest.get('to_active', False)
            service_ids = request.jsonrequest.get('service_ids', False)
            active = request.jsonrequest.get('active', True)
            type_menu = request.jsonrequest.get('type_menu', 'cms')

            page = request.jsonrequest.get('page', 1)
            limit = request.jsonrequest.get('limit', 1000)
            if 'check_config_request_rule' in request.jsonrequest:
                check_config_request_rule = request.jsonrequest.get('check_config_request_rule', False)
            else:
                check_config_request_rule = False

            return env['request.type'].show_all_group_by_parent(keyword, service_keyword, from_active, to_active,
                                                                service_ids, active, page, limit, type_menu, check_config_request_rule)
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    # Export request type
    @http.route('/api/v2/export_request_type', auth='public', type='json', save_session=False, methods=["POST"])
    def export_assignment_code(self):
        """
            Publish api to export request type
        """
        env, error = common.authenticate_user(request)
        check_permission = env['request.type']._check_action_permission('export_request_type')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_request_type',
                'STATUS_CODE': '04'
            }

        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        service = request.jsonrequest.get('service', 0)
        active = request.jsonrequest.get('active', None)
        keyword = request.jsonrequest.get('keyword', False)
        try:
            res, report_id, msg = env['request.type'].export_request_type(service, active, keyword)

            if not res:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': msg,
                    'STATUS_CODE': '02'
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

