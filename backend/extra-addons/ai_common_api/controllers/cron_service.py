# Created by trananhdung on 13/06/2023
# -*- coding: utf-8 -*-

from odoo import _
from odoo.http import Controller, Response, request, route
import os
import logging

_logger = logging.getLogger(__name__ + ' [CRONJOB TRIGGER]')


class CronService(Controller):

    @route(route='/api/v2/run_cronjob/<int:cron_id>', auth='none', type='http', save_session=False,
           methods=['GET'], csrf=False)
    def run_cronjob(self, cron_id):
        _logger.info('Receive request to run cronjob with ID %s' % cron_id)
        request_key = request.httprequest.headers.get('Access-Token')
        secret_key = os.environ.get('ACCESS_KEY')
        if not secret_key:
            secret_key = request.env['ir.config_parameter'].sudo().get_param('notification_service.access_key')

        error_message = None
        if not secret_key:
            error_message = _('Trigger run cronjob fail since server cannot verify client\'s access token!')
        if request_key != secret_key:
            error_message = _('Trigger run cronjob fail since client don\'t have permission!')
        if error_message:
            _logger.error(error_message)
            return Response(error_message, status=401)

        cronjob = request.env['ir.cron'].sudo().search([('id', '=', cron_id), ('state', '=', 'code')])
        if not cronjob.id:
            error_message = _('Cronjob with ID %s is not allowed to run direct or not found in system') % cron_id
            _logger.error(error_message)
            return Response(error_message, status=403)
        try:
            _logger.info('Start to run cronjob `%s`' % cronjob.name)
            cronjob.method_direct_trigger()
            _logger.info('Cronjob `%s` is done' % cronjob.name)
            return Response(_('Done'), status=200)
        except Exception as e:
            _logger.error('Cronjob `%s` is fail' % cronjob.name, exc_info=True)
            request.env.cr.rollback()
            return Response(_(e.args[0]), status=500)
