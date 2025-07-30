import re
from odoo import http, SUPERUSER_ID, _
from odoo.http import request, content_disposition
from odoo.api import Environment
from odoo.addons.ai_masterdata_importer.controllers import common
from odoo.addons.portal.controllers.portal import CustomerPortal
from odoo.exceptions import AccessError, MissingError, UserError
from odoo.tools import consteq
import json
import traceback
import logging

_logger = logging.getLogger(__name__)


class RequestRequest(http.Controller):
    @http.route('/api/v2/get_request_evaluation_work', auth='public', type='json', save_session=False, methods=['POST'])
    def get_request_evaluation_work(self):
        request_id = request.jsonrequest.get('request_id')
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            res = env['request.request'].get_request_evaluation_work(request_id)
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @http.route('/api/v2/action_evaluation_work', auth='public', type='json', save_session=False, methods=['POST'])
    def action_evaluation_work(self):
        request_id = request.jsonrequest.get('request_id')
        executor_id = request.jsonrequest.get('executor_id')
        department = request.jsonrequest.get('department')
        quality_of_work = request.jsonrequest.get('quality_of_work')
        comment = request.jsonrequest.get('comment')
        personal_attitude = request.jsonrequest.get('personal_attitude')
        comment_attitude = request.jsonrequest.get('comment_attitude')
        progress_rate = request.jsonrequest.get('progress_rate')
        env, error = common.authenticate_user(request)
        if error:
            return error
        try:
            res = env['request.request'].action_evaluation_work(request_id, executor_id, department, quality_of_work, comment,
                                                                personal_attitude, comment_attitude, progress_rate)
            return res
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }

    @http.route('/api/v2/action_offer_change_deadline', auth='public', type='json', save_session=False, methods=['POST'])
    def action_offer_change_deadline(self):
        env, error = common.authenticate_user(request)
        if error:
            return error

        request_id = request.jsonrequest.get('request_id')
        deadline_date = request.jsonrequest.get('deadline_date')
        reason = request.jsonrequest.get('reason')

        if not request_id:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Thiếu param request_id!',
                'STATUS_CODE': '03'
            }
        try:
            res, msg = env['request.request'].action_offer_change_deadline(request_id, deadline_date, reason)

            if not res:
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': msg,
                    'STATUS_CODE': '02'
                }

            return {
                'RESULT': 'SUCCESS',
                'MESSAGE': msg,
                'STATUS_CODE': '00'
            }
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }


class RequestPortal(CustomerPortal):

    def _document_check_access(self, env, model_name, document_id):
        """

        @param env:
        @param model_name:
        @param document_id:
        @return:
        """
        document = env[model_name].browse([document_id])
        document_sudo = document.with_user(SUPERUSER_ID).exists()
        if not document_sudo:
            raise MissingError(_("This document does not exist."))
        document.check_access_rights('read')
        document.check_access_rule('read')
        return document

    def _show_report(self, model, report_type, report_ref, download=False):
        """

        @param model:
        @param report_type:
        @param report_ref:
        @param download:
        @return:
        """
        ctx = model.env.context.copy()
        if report_type not in ('html', 'pdf', 'text'):
            raise UserError(_("Invalid report type: %s", report_type))

        # Keeping passed context from object model when rendering the report
        report_sudo = request.env.ref(report_ref).with_user(SUPERUSER_ID).with_context(**ctx)

        if not isinstance(report_sudo, type(request.env['ir.actions.report'])):
            raise UserError(_("%s is not the reference of a report", report_ref))

        if hasattr(model, 'company_id'):
            report_sudo = report_sudo.with_company(model.company_id)

        method_name = '_render_qweb_%s' % (report_type)
        report = getattr(report_sudo, method_name)([model.id], data={'report_type': report_type})[0]
        reporthttpheaders = [
            ('Content-Type', 'application/pdf' if report_type == 'pdf' else 'text/html'),
            ('Content-Length', len(report)),
        ]
        if report_type == 'pdf' and download:
            filename = "%s.pdf" % (re.sub('\W+', '-', model._get_report_base_filename()))
            reporthttpheaders.append(('Content-Disposition', content_disposition(filename)))
        return request.make_response(report, headers=reporthttpheaders)

    @http.route(['/api/v2/request_request/<int:request_id>/download_report'], type='http', save_session=False, auth="public", csrf=False)
    def portal_order_page(self, request_id):
        """

        @param request_id: int - request id
        @return:
        """
        env, error = common.authenticate_user(request)

        if error:
            return request.make_response(error)

        try:
            request_obj = self._document_check_access(env, 'request.request', request_id)
        except (AccessError, MissingError):
            return request.make_response(_('You have not permission to download this submit letter'))
        except Exception as e:
            env.cr.rollback()
            _logger.error(traceback.format_exc())
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': e.args,
                'STATUS_CODE': '06'
            }
            return request.make_response(json.dumps(res), headers=[('Content-Type', 'application/json')])

        return self._show_report(
            model=request_obj.with_context(tz=env.user.tz, download_report=True),
            report_type='pdf',
            report_ref='ai_request_api.report_request_report_action',
            download=True
        )
