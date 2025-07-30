import logging
from psycopg2 import sql
from odoo import models, fields, tools

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    project_task_timesheet_ids = fields.Many2manyView(
        comodel_name='account.analytic.line',
        relation='request_project_task_timesheet_rel_view',
        column1='request_id',
        column2='timesheet_id',
        string='Task Timesheets',
        readonly=True,
        groups='hr_timesheet.group_hr_timesheet_user',
    )

    def init(self):
        tools.drop_view_if_exists(
            self.env.cr, 'request_project_task_timesheet_rel_view')
        self.env.cr.execute(sql.SQL("""
            CREATE or REPLACE VIEW request_project_task_timesheet_rel_view AS (
                SELECT pt.request_id AS request_id,
                       aal.id AS timesheet_id
                FROM account_analytic_line AS aal
                LEFT JOIN project_task AS pt ON pt.id = aal.task_id
                WHERE aal.task_id IS NOT NULL
                  AND pt.request_id IS NOT NULL

                UNION

                SELECT ppt.request_id AS request_id,
                       aal.id AS timesheet_id
                FROM account_analytic_line AS aal
                LEFT JOIN project_task AS pt ON pt.id = aal.task_id
                LEFT JOIN project_task AS ppt ON ppt.id = pt.parent_id
                WHERE aal.task_id IS NOT NULL
                  AND pt.parent_id IS NOT NULL
                  AND ppt.request_id IS NOT NULL
            )
        """))

    def action_request_work_log(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request_project_timesheet.action_wizard_work_log',
            context={'default_request_id': self.id})
