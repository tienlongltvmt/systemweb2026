# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class MailTemplateInherit(models.Model):
    _inherit = 'mail.template'

    bas_type = fields.Selection(selection_add=[('add_action_reason', 'Bổ sung nội dung ý kiến')
                                               ])
