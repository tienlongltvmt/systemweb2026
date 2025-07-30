from odoo import models, fields
from odoo.tools import exception_to_unicode
from datetime import datetime
import logging

_logger = logging.getLogger(__name__)


class RequestInactiveEmployee(models.Model):
    _name = "request.inactive.employee"
    _description = 'Request Inactive Employee'

    name = fields.Char(string='Name')
    planner_id = fields.Many2one(comodel_name='res.users', default=lambda self: self.env.user)
    active = fields.Boolean(default=True)
    log_ids = fields.One2many(comodel_name='request.inactive.employee.log', inverse_name='cron_id', string='Log')
    cronjob_id = fields.Many2one(comodel_name='ir.cron')

    def open_request_inactive_employee_form(self):
        form_view = self.env.ref('ai_request_inactive_employee.request_inactive_employee_cron_job_view_form')

        res_id = False
        shop_settings_id = self.search([], limit=1)
        if shop_settings_id:
            res_id = shop_settings_id.id

        return {
            'name': 'Công việc dang dở',
            'type': 'ir.actions.act_window',
            'view_mode': 'form',
            'target': 'current',
            'views': [(form_view.id, 'form')],
            'res_id': res_id,
            'res_model': 'request.inactive.employee'
        }

    def cron_check_request(self):
        employees = self.env['hr.employee'].search([('active', '=', False)])
        now = datetime.now()
        cronjob = self.env['request.inactive.employee'].search([], limit=1)
        if not cronjob:
            cronjob = self.env['request.inactive.employee'].create({
                'name': 'Công việc dang dở',
                'active': True
            })

        for employee in employees:
            if not employee.request_ids:
                continue

            log = False
            try:
                self.env['bas.push.noti'].action_push_noti(action_type='manager_request',
                                                           res_id=employee.id, option=2)
            except Exception as e:
                log = exception_to_unicode(e)
                _logger.exception(e)

            vals = {
                "cron_id": cronjob.id,
                'request_ids': [(6, 0, employee.request_ids.ids)],
                'employee_id': employee.id,
                'time': now,
                'log': log,
            }
            self.env['request.inactive.employee.log'].create(vals)


class RequestInactiveEmployeeLog(models.Model):
    _name = "request.inactive.employee.log"
    _description = 'Request Inactive Employee Log'

    cron_id = fields.Many2one(comodel_name='request.inactive.employee')
    request_ids = fields.Many2many(comodel_name='request.request')
    employee_id = fields.Many2one(comodel_name='hr.employee')
    time = fields.Datetime(string='Time')
    log = fields.Char()
