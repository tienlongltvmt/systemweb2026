                # Created by trananhdung on 26/11/2021
# -*- coding: utf-8 -*-
from odoo import http, _
import json
from odoo.http import request, content_disposition
from . import common
import traceback
import logging

_logger = logging.getLogger(__name__)
from odoo.exceptions import AccessError


class Importer(http.Controller):

    @http.route('/api/v2/import/generic_assign_policy', auth='public', save_session=False, methods=['POST'], csrf=False)
    def import_generic_assign_policy(self, test=False):
        """
        Publish api to import assignment rules
        """

        if not test:
            env, error = common.authenticate_user(request)
        else:
            env = request.env
            user = env['res.users'].sudo().search([('login', '=', 'admin')])
            env.user = user
            env.uid = user.id
            check_permission = request.env['generic.assign.policy']._check_action_permission('import_master_data')
            if not check_permission:
                return {
                    'RESULT': 'ERROR',
                    'DATA': {},
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_rule',
                    'STATUS_CODE': '04'
                }

        if not env:
            res = error
        else:
            try:
                file_data = request.params['file'].stream.read()
                res = env['generic.assign.policy'].import_data_generic_assign_policy(file_data)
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
                if e.__class__.__name__ == 'ValidationError':
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': str(e),
                        'STATUS_CODE': '03'
                    }
                else:
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Không thể nhập dữ liệu từ file: %s' % e.__repr__(),
                        'STATUS_CODE': '06'
                    }
        return request.make_response(
            json.dumps(res),
            headers=[('Content-Type', 'application/json')]
        )

    @http.route('/api/v2/generic_assign_policy/list', auth='public', type='json', save_session=False, methods=['POST'])
    def list_assignment_rule(self):
        """

        """
        env, error = common.authenticate_user(request)
        check_permission = env['generic.assign.policy']._check_action_permission('list_assignment_rule')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_rule',
                'STATUS_CODE': '04'
            }

        if error:
            res = error
        else:
            try:
                filter_condition = request.jsonrequest.get('filter_condition')
                limit = request.jsonrequest.get('limit')
                page = request.jsonrequest.get('page')
                sort = request.jsonrequest.get('sort', 'create_date DESC')
                data = env['generic.assign.policy'].list_assignment_rule(filter_condition, limit=limit, page=page, sort=sort)
                res = {
                    'RESULT': 'SUCCESS',
                    'DATA': data,
                    'STATUS_CODE': '00'
                }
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
                if e.__class__.__name__ == 'ValidationError':
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': str(e),
                        'STATUS_CODE': '03'
                    }
                else:
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Lỗi hệ thống, vui lòng thử lại',
                        'STATUS_CODE': '06'
                    }
        return res

    @http.route('/api/v2/generic_assign_policy/update', auth='public', type='json', save_session=False, methods=['POST'])
    def update_assignment_rule(self):
        """
        data = {
            'id': int or list,
            'ids': int or list,
            'assigment_code_id': int
            "sla_normal": float,
            "sla_emergency": float,
            "active_from": "YYYY-mm-dd" | false,
            "active_to": "YYYY-mm-dd" | false,
            "active": true | false,
            "department_id": int,
            "attribute_values": [] (list ids): int,
            "admin": true | false
        }
        """

        env, error = common.authenticate_user(request)
        check_permission = env['generic.assign.policy']._check_action_permission('update_assignment_rule')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_rule',
                'STATUS_CODE': '04'
            }

        if error:
            res = error
        else:
            try:
                data = request.jsonrequest.get('data')
                if data.get('type_id'):
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Không được phép cập nhật Chủ đề của Quy tắc giao việc.'
                    }

                elif data.get('categ_ids'):
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Không được phép cập nhật Loại công việc của Quy tắc giao việc.'
                    }

                else:
                    env['generic.assign.policy'].update_assignment_rule(data)
                    res = {
                        'RESULT': 'SUCCESS',
                        'MESSAGE': 'Cập nhật dữ liệu thành công!',
                        'STATUS_CODE': '00'
                    }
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
                if e.__class__.__name__ == 'ValidationError':
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': str(e),
                        'STATUS_CODE': '03'
                    }
                else:
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Lỗi hệ thống, vui lòng thử lại',
                        'STATUS_CODE': '06'
                    }
        return res

    @http.route('/api/v2/generic_assign_policy/delete', auth='public', type='json', save_session=False, methods=['POST'])
    def delete_assignment_rule(self):
        """

        """
        env, error = common.authenticate_user(request)
        check_permission = env['generic.assign.policy']._check_action_permission('delete_assignment_rule')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_rule',
                'STATUS_CODE': '04'
            }

        if error:
            res = error
        else:
            try:
                data = request.jsonrequest.get('data')
                rule_id = data.get('id', False)
                request_categ_id = data.get('request_categ_id', False)
                env['generic.assign.policy'].delete_assignment_rule(rule_id, request_categ_id)
                res = {
                    'RESULT': 'SUCCESS',
                    'MESSAGE': 'Xóa dữ liệu thành công!',
                    'STATUS_CODE': '00'
                }
            except AccessError as e:
                env.cr.rollback()
                res = {
                    'RESULT': 'ERROR',
                    'MESSAGE': e.args[0],
                    'STATUS_CODE': '04'
                }
            except Exception as e:
                env.cr.rollback()
                _logger.error(traceback.format_exc())
                if e.__class__.__name__ == 'ValidationError':
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': str(e),
                        'STATUS_CODE': '03'
                    }
                else:
                    res = {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Lỗi hệ thống, vui lòng thử lại',
                        'STATUS_CODE': '06'
                    }
        return res

    # Export generic assign policy
    @http.route('/api/v2/export_generic_assign_policy', auth='public', type='json', save_session=False, methods=["POST"])
    def export_generic_assign_policy(self):
        """
            Publish api to export generic assign policy
        """
        env, error = common.authenticate_user(request)
        check_permission = env['generic.assign.policy']._check_action_permission('export_generic_assign_policy')
        if not check_permission:
            return {
                'RESULT': 'ERROR',
                'DATA': {},
                'MESSAGE': 'Bạn không có quyền thực hiện hành động này! \n Cần có quyền : ai_masterdata_importer.res_permissions_masterdata_assignment_rule',
                'STATUS_CODE': '04'
            }
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        department = request.jsonrequest.get('department', 0)
        request_type = request.jsonrequest.get('request_type', 0)
        work_type = request.jsonrequest.get('work_type', 0)
        assignment_code = request.jsonrequest.get('assignment_code', 0)
        active = request.jsonrequest.get('active', None)
        try:
            res, report_id, msg = env['generic.assign.policy'].export_generic_assign_policy(department, request_type, work_type, active, assignment_code)

            if not res:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': msg,
                    'STATUS_CODE': '02'
                }
            return {
                'RESULT': 'SUCCESS',
                'MESSAGE': msg,
                'STATUS_CODE': '00',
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
            if e.__class__.__name__ == 'ValidationError':
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': str(e),
                    'STATUS_CODE': '03'
                }
            else:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Lỗi hệ thống, vui lòng thử lại',
                    'STATUS_CODE': '06'
                }

