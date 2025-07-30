# Created by trananhdung on 17/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _


class MailTemplate(models.Model):
    _inherit = 'mail.template'

    bas_type = fields.Selection(selection_add=[('new_assessment', _('Notify for new Assessment'))])
