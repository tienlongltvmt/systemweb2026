from odoo import models, fields, api, _
from datetime import datetime, timedelta
import logging
from odoo.exceptions import ValidationError

_logger = logging.getLogger(str(__name__).replace('odoo.addons.', '') + ' [AUTO CONFIRM DONE REQUEST]')
TIME_RATIOS = {
    'minutes': 1,
    'hours': 60,
    'days': 1440,
}

# We can import a selection from original module,
# but in this case seem not easy because original module naming with number (3s_)
REQUEST_STATUS_SELECTION = [
    ('started', 'Started'),
    ('closed', 'Closed'),
    ('flag_active', 'Active'),
    ('flag_cancel', 'Cancel'),
    ('waiting_done', 'Waiting_done'),
    ('refuse_done', 'Refuse_done'),
    ('flag_reject', 'Flag_reject'),
    ('doing', 'Doing')
]


class RequestAutomaticComplete(models.Model):
    _name = "request.automatic.complete"
    _description = 'Request Automatic Complete'

    name = fields.Char()
    planner_id = fields.Many2one('res.users', default=lambda self: self.env.user, required=True)
    execute_time = fields.Integer()
    execute_time_unit = fields.Selection(
        string='Execute_time_unit',
        selection=[('minutes', 'Minutes'), ('hours', 'Hours'), ('days', 'Days')])
    confirm_time = fields.Integer()
    confirm_time_unit = fields.Selection(
        string='Execute_time_unit',
        selection=[('minutes', 'Minutes'), ('hours', 'Hours'), ('days', 'Days'), ('weeks', 'Weeks')])
    active = fields.Boolean(default=True)
    log_ids = fields.One2many('request.automatic.complete.log', 'cron_id', string='Log Switch')
    cronjob_id = fields.Many2one('ir.cron')
    keep_log = fields.Integer(string=_('Keep log in'), default=14, help=_('Number of days for keep log'))

    @api.model
    def create(self, vals):
        res = super(RequestAutomaticComplete, self).create(vals)

        cronjob = self.env.ref('ai_request_automatic.ir_cron_automatic_complete_action')

        vals = {
            'interval_number': res.execute_time,
            'interval_type': res.execute_time_unit,
        }
        cronjob.write(vals)

        return res

    def write(self, val):
        cronjob = self.env.ref('ai_request_automatic.ir_cron_automatic_complete_action')
        if 'execute_time' in val:
            cronjob.write({'interval_number': val['execute_time']})

        if 'execute_time_unit' in val:
            cronjob.write({'interval_type': val['execute_time_unit']})

        if 'active' in val:
            cronjob.write({'active': val['active']})

        res = super(RequestAutomaticComplete, self).write(val)
        return res

    def _create_log(self, request, note=None):
        """

        @param request:
        @param note:
        @return:
        """
        return self.env['request.automatic.complete.log'].create({
            'request_id': request.id,
            'note': note,
            'cron_id': self.id
        })

    def _get_waiting_done_records(self):
        ## exclude all additional tasks of documents (CMS)
        domain = [('stage_id.waiting_done', '=', True), ('type', '!=', 'cms'), ('type', '!=', 'task')]
        requests = self.env['request.request'].search(domain)

        return requests

    def get_requests_to_close(self):
        """

        @return:
        """
        time_now = datetime.now()

        configured_timedelta_in_minutes = self.confirm_time * TIME_RATIOS.get(self.confirm_time_unit, 1)
        timezone_diff = timedelta(hours=self.env['kind.line.tag.line']._get_tz_hours_diff())
        default_calendar = self.env.user.company_id.resource_calendar_id

        waiting_requests = self._get_waiting_done_records()
        to_close_requests = self.env['request.request']

        for request in waiting_requests:
            time_finish = request.wait_done_datetime
            if not time_finish:
                _logger.warning("Waiting request don't have wait_done_datetime")
                self._create_log(request, "Waiting request don't have wait_done_datetime")
                continue
            calendar = request.calendar_id or default_calendar
            wait_done_minutes = calendar.compute_working_time(
                time_finish + timezone_diff,
                time_now + timezone_diff
            )
            if wait_done_minutes >= configured_timedelta_in_minutes:
                to_close_requests |= request

        return to_close_requests

    def action_auto_close_request(self):
        to_close_requests = self.get_requests_to_close()
        for request in to_close_requests:
            try:
                with self.env.cr.savepoint():
                    request.with_context(confirm_done=True).action_close(
                        'Tự động hoàn thành do quá thời gian chờ xác nhận đã được thiết lập'
                    )
            except Exception as e:
                _logger.error(f"Cannot close request {request.name} with ID {request.id}")
                self._create_log(request, e.args[0])
            else:
                self._create_log(request, 'Success')

    def action_clear_logs(self):
        """
        Delete success logs that older than `self.keep_log` day(s)
        @return:
        """
        now = datetime.now()
        to_remove = self.env['request.automatic.complete.log']
        for log in self.log_ids:
            if log.request_id.stage_id.closed and (now - log.time).days > self.keep_log:
                to_remove |= log
        to_remove.unlink()

    def cron_check_time(self):
        """

        @return:
        """
        config = self.env['request.automatic.complete'].search([], limit=1)
        config.action_auto_close_request()
        config.action_clear_logs()

    def open_request_automatic_complete_form(self):
        form_view = self.env.ref('ai_request_automatic.request_automatic_complete_cron_job_view_form')

        res_id = False
        shop_settings_id = self.search([])
        if shop_settings_id:
            res_id = shop_settings_id.id

        return {
            'name': 'Thời gian xác nhận',
            'type': 'ir.actions.act_window',
            'view_mode': 'form',
            'target': 'current',
            'views': [(form_view.id, 'form')],
            'res_id': res_id,
            'res_model': 'request.automatic.complete'
        }


class RequestAutomaticCompleteLog(models.Model):
    _name = "request.automatic.complete.log"
    _description = 'Request Automatic Complete Log'
    _order = 'time desc'

    cron_id = fields.Many2one(comodel_name='request.automatic.complete')
    request_id = fields.Many2one(comodel_name='request.request', string=_('To Close Request'))
    request_status = fields.Selection(selection=REQUEST_STATUS_SELECTION,
                                      string=_('Request Status'),
                                      related='request_id.status')
    time = fields.Datetime(string=_('Execute Time'), default=lambda self: datetime.now())
    note = fields.Char(string=_('Notes'))

    def action_rerun(self):
        """
        Retry to close the request that logged with error
        @return:
        """
        try:
            with self.env.cr.savepoint():
                self.request_id.with_context(confirm_done=True).action_close(
                    'Tự động hoàn thành do quá thời gian chờ xác nhận đã được thiết lập'
                )
        except Exception as e:
            self.note = e.args[0]
            error = True
        else:
            self.note = 'Success'
            error = False
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': f'Error when retry to close request {self.request_id.name}'
                if error else f'Success for close the request {self.request_id.name}',
                'title': 'Retry to close request',
                'type': 'danger' if error else 'success',
                'next': {'type': 'ir.actions.act_window_close'}
            },
        }
