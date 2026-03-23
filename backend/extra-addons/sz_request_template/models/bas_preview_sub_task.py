# -*- coding: utf-8 -*-
from odoo import models, fields, api, _


class BasPreviewSubTask(models.Model):
    _inherit = 'bas.preview.sub.task'

    template_id = fields.Many2one('request.template', string="Template", ondelete='cascade')
