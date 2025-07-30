import logging
from odoo import models, fields
from odoo.addons.generic_mixin import post_write

_logger = logging.getLogger(__name__)


class ProjectTask(models.Model):
    _name = 'project.task'
    _inherit = ['project.task', 'generic.mixin.track.changes']

    request_ids = fields.Many2many(
        'request.request',
        relation='request_request_project_task_rel',
        column1='request_id', column2='project_task_id',
        string='Requests (Deprecated)',
        help="This field is deprecated! Do not use it. If you still need it, "
             "then contact us (CR&D)",
        )
    request_id = fields.Many2one(
        'request.request',
        help="Request this task is related to")

    def action_subtask(self):
        # Redefine this method to not propagate creation of subtask bound to
        # same request as task
        res = super(ProjectTask, self).action_subtask()
        if res.get('default_request_id'):
            del res['default_request_id']
        return res

    def _get_generic_tracking_fields(self):
        """ Compute list of fields that have to be tracked
        """
        return super(
            ProjectTask, self
        )._get_generic_tracking_fields() | set(['stage_id', ])
