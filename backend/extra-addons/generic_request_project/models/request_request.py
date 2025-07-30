from psycopg2 import sql
from odoo import models, fields, api, tools, _


class RequestProject(models.Model):
    _inherit = 'request.request'

    project_task_ids = fields.One2many(
        'project.task', 'request_id',
        string='Tasks', copy=False)
    project_task_count = fields.Integer(
        compute='_compute_project_task_count',
        readonly=True)
    project_task_recursive_ids = fields.Many2manyView(
        comodel_name='project.task',
        relation='request_project_task_recursive_rel_view',
        column1='request_id',
        column2='task_id',
        string='Tasks (Recursive)',
        readonly=True,
    )

    @api.depends('project_task_ids')
    def _compute_project_task_count(self):
        for record in self:
            record.project_task_count = len(record.project_task_ids)

    def init(self):
        tools.drop_view_if_exists(
            self.env.cr, 'request_project_task_recursive_rel_view')
        self.env.cr.execute(sql.SQL("""
            CREATE or REPLACE VIEW request_project_task_recursive_rel_view AS (
                SELECT pt.request_id AS request_id,
                       pt.id AS task_id
                FROM project_task AS pt
                WHERE pt.request_id IS NOT NULL

                UNION

                SELECT ppt.request_id AS request_id,
                       pt.id AS task_id
                FROM project_task AS pt
                LEFT JOIN project_task AS ppt ON ppt.id = pt.parent_id
                WHERE pt.parent_id IS NOT NULL
                  AND ppt.request_id IS NOT NULL
            )
        """))

    def action_show_related_tasks(self):
        self.ensure_one()
        ctx = {
            'default_request_id': self.id,
            'default_name': _("Request %s") % self.name,
            'default_description': self.request_text,
        }
        if self.user_id:
            ctx['default_user_id'] = self.user_id.id
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'project.action_view_task',
            context=ctx,
            domain=[('request_id', '=', self.id)])

    def action_create_task(self):
        self.ensure_one()
        ctx = {
            'default_request_id': self.id,
            'default_name': _("Request %s") % self.name,
            'default_description': self.request_text,
        }
        if self.user_id:
            ctx['default_user_id'] = self.user_id.id

        action = self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'project.action_view_task',
            context=ctx,
            domain=[('request_id', '=', self.id)])
        action['view_mode'] = 'form'
        action['views'] = [(False, 'form')]
        return action
