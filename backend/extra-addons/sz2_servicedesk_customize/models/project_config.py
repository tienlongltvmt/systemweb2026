from datetime import datetime
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class ProjectMilestone(models.Model):
    _name = "project.milestone"
    _description = 'Project Milestone'
    _order = 'deadline'

    project_id = fields.Many2one('bas.project.management', required=True)
    index = fields.Integer()
    name = fields.Char(required=True)
    target = fields.Char()
    deadline = fields.Datetime()

    def _get_published_model_action(self):
        published_model_action = super(ProjectMilestone, self)._get_published_model_action()
        published_model_action.extend([
            'list',
        ])
        return published_model_action
