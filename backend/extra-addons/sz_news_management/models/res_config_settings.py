# Created by trananhdung on 22/07/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _


class MongoServer(models.TransientModel):
    _inherit = 'res.config.settings'

    redis_content_expired_time = fields.Char(
        string=_('Redis Content Expired Time', config_parameter='news_management.redis_content_expired_time'))
