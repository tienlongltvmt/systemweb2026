# Created by trananhdung on 01/12/2021
# -*- coding: utf-8 -*-

from odoo import api
import os, json
from odoo.tools.config import config
from odoo.http import Controller, route, request, content_disposition
from datetime import date
from odoo.tools.misc import get_lang
from odoo.exceptions import ValidationError, AccessError
from odoo.addons.ai_masterdata_importer.models import common
# from odoo.addons.ai_common_api.models.base import has_authorize
# from odoo.addons.ai_common_api.models.base import has_role_permission
import traceback
import logging

_logger = logging.getLogger(__name__)


def get_current_date():
    date_format = get_lang(request.env).date_format
    return date.today().strftime(date_format)


def authenticate_user(_request):
    """
    Authenticate user
    """
    header_token = _request.httprequest.headers.get('authorization') or _request.httprequest.cookies.get('token') or _request.params.get('token')
    if not header_token:
        return False, {
            'RESULT': 'ERROR',
            'MESSAGE': 'Thông tin xác thực không hơp lệ!',
            "STATUS_CODE": "04"
        }
    try:
        token = header_token.replace('Bearer ', '')
    except Exception as e:
        # Wrong authentication data
        return False, {
            'RESULT': 'ERROR',
            'MESSAGE': 'Thông tin xác thực không hơp lệ!',
            "STATUS_CODE": "04"
        }

    try:
        user = _request.env['bas.token'].check_token(token)
        ctx = _request.env.context.copy()
        ctx.update(uid=user.id, lang=user.lang, tz=user.tz)
        new_env = api.Environment(uid=user.id, context=ctx, cr=_request.env.cr)
        return new_env, None

    except ValidationError as e:
        res = {
            'RESULT': 'ERROR',
            'MESSAGE': e.args,
            'STATUS_CODE': '01'
        }
        return False, res

    except AccessError as e:
        res = {
            'RESULT': 'ERROR',
            'MESSAGE': e.args[0],
            'STATUS_CODE': '01'
        }
        return False, res


# @has_role_permission('sz2_servicedesk_customize.res_permissions_request_general')
def download_error_excel(request, error_id, user_id):
    """
        Download error excel file
    """
    if error_id:
        user_id_from_error_id = error_id.split('_')[0]
        if user_id_from_error_id == str(user_id):
            path = os.path.join(config.get('data_dir'), f"tmp/{error_id}.xlsx")
            if os.path.exists(path):
                with open(path, 'rb') as d:
                    res = d.read()
                os.remove(path)
                return res


class CommonController(Controller):
    # Download error excel file
    @route('/api/v2/download_file_import_error', auth='public', save_session=False, csrf=False, methods=["POST"])
    def download_generic_assign_policy_import_error(self):
        """
            Publish api to download error excel file
        """
        env, error = authenticate_user(request)
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        try:
            error_id = request.params['error_id']
            filecontent = download_error_excel(request, error_id, env.user.id)

            if filecontent:
                return request.make_response(filecontent,
                                             [('Content-Type', 'application/octet-stream'),
                                              ('Content-Disposition', content_disposition("Import_error.xlsx"))])
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # Download assignment code file
    @route('/api/v2/download_assignment_code_file', auth='public', csrf=False, save_session=False, methods=["POST"])
    def download_assignment_code_file(self):
        """
            Publish api to download excel file
        """
        env, error = authenticate_user(request)
        if not env.user.has_permission('ai_masterdata_importer.res_permissions_masterdata_assignment_code'):
            return {
                "RESULT": "ERROR",
                "MESSAGE": "You do not have permission : ai_masterdata_importer.res_permissions_masterdata_assignment_code!",
                "STATUS_CODE": "04"
            }

        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])

        try:
            report_id = request.params['report_id']
            filecontent = download_error_excel(request, report_id, env.user.id)

            if filecontent:
                date = get_current_date()
                return request.make_response(filecontent,
                                             [('Content-Type', 'application/octet-stream'),
                                              ('Content-Disposition', content_disposition("Danh sách mã giao việc %s.xlsx"%date))])
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # Download request type file
    @route('/api/v2/download_request_type_file', auth='public', csrf=False, save_session=False, methods=["POST"])
    def download_request_type_file(self):
        """
            Publish api to download excel file
        """
        env, error = authenticate_user(request)
        if not env.user.has_permission('ai_masterdata_importer.res_permissions_masterdata_request_type'):
            return {
                "RESULT": "ERROR",
                "MESSAGE": "You do not have permission : ai_masterdata_importer.res_permissions_masterdata_request_type!",
                "STATUS_CODE": "04"
            }

        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])

        try:
            report_id = request.params['report_id']
            filecontent = download_error_excel(request, report_id, env.user.id)

            if filecontent:
                date = get_current_date()
                return request.make_response(filecontent,
                                             [('Content-Type', 'application/octet-stream'),
                                              ('Content-Disposition', content_disposition("Danh sách chủ đề %s.xlsx"%date))])
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # Download generic assign policy file
    @route('/api/v2/download_generic_assign_policy_file', auth='public', csrf=False, save_session=False, methods=["POST"])
    def download_generic_assign_policy_file(self):
        """
            Publish api to download excel file
        """
        env, error = authenticate_user(request)
        if not env.user.has_permission('ai_masterdata_importer.res_permissions_masterdata_assignment_rule'):
            return {
                "RESULT": "ERROR",
                "MESSAGE": "You do not have permission: ai_masterdata_importer.res_permissions_masterdata_assignment_rule!",
                "STATUS_CODE": "04"
            }

        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])

        try:
            report_id = request.params['report_id']
            filecontent = download_error_excel(request, report_id, env.user.id)

            if filecontent:
                date = get_current_date()
                return request.make_response(filecontent,
                                             [('Content-Type', 'application/octet-stream'),
                                              ('Content-Disposition', content_disposition("Quy tắc giao việc và SLA %s.xlsx"%date))])
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # Download project file
    @route('/api/v2/download_project_file', auth='public', csrf=False, save_session=False, methods=["POST"])
    def download_project_file(self):
        """
            Publish api to download excel file
        """
        env, error = authenticate_user(request)
        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])

        try:
            report_id = request.params['report_id']
            filecontent = download_error_excel(request, report_id, env.user.id)

            if filecontent:
                date = get_current_date()
                return request.make_response(filecontent,
                                             [('Content-Type', 'application/octet-stream'),
                                              ('Content-Disposition', content_disposition("Danh sách dự án %s.xlsx" % date))])
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

    # Download request request file
    @route('/api/v2/download_request_request_file', auth='public', csrf=False, save_session=False, methods=["POST"])
    def download_request_request_file(self):
        """
            Publish api to download excel file
        """
        env, error = authenticate_user(request)
        if not env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'You do not have permission: sz2_servicedesk_customize.res_permissions_request_general',
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

        if error:
            return request.make_response(json.dumps(error), headers=[('Content-Type', 'application/json')])
        params = json.loads(request.params['params'])
        filter_conditions = params.get('filter_conditions', {})
        # filter_conditions = request.params['filter_conditions'] if 'filter_conditions' in request.params else {}
        # filter_conditions = json.loads(filter_conditions)

        filter_statistic = request.params['filter_statistic'] if 'filter_statistic' in request.params else {}
        if filter_statistic:
            filter_statistic = json.loads(filter_statistic)

        page = int(request.params['page']) if 'page' in request.params else 1
        limit = None
        sort = request.params['sort'] if 'sort' in request.params else False
        received_over_due = request.params['received_over_due'] if 'received_over_due' in request.params else False
        rq_not_done_urgency = request.params['rq_not_done_not_urgency'] if 'rq_not_done_not_urgency' in request.params else False
        rq_not_done_not_urgency = request.params['rq_not_done_not_urgency'] if 'rq_not_done_not_urgency' in request.params else False
        view_type = request.params['view_type'] if 'view_type' in request.params else 'web'
        res = request.env['request.request'].with_context(export_excel=True).get_data_for_list_api(
            filter_conditions, filter_statistic, page, limit, sort, received_over_due,
            rq_not_done_urgency, rq_not_done_not_urgency, view_type)
        report_id_name = common.generate_error_id_name(env.user.id)
        report_id = common.create_excel_file(res['data'], type='request_request', report_id=report_id_name)
        if not report_id:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Tải file thất bại!',
                'STATUS_CODE': '02'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

        try:
            filecontent = download_error_excel(request, report_id, env.user.id)

            if filecontent:
                date = get_current_date()
                return request.make_response(filecontent,
                                             [('Content-Type', 'application/octet-stream'),
                                              ('Content-Disposition',
                                               content_disposition("Tra cứu công việc %s.xlsx" % date))])
        except AccessError as e:
            request.env.cr.rollback()
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args[0],
                'STATUS_CODE': '04'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])
