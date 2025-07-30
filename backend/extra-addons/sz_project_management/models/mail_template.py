# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class MailTemplateInherit(models.Model):
    _inherit = 'mail.template'

    bas_type = fields.Selection(selection_add=[('create_project_management', 'Create Project Management'),
                                               ('update_project_management', 'Update Project Management'),
                                               ('active_project_management', 'Active Project Management'),
                                               ('inactive_project_management', 'Inactive Project Management'),
                                               ])
