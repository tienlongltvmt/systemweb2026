# Created by trananhdung on 22/07/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _


class MongoServer(models.TransientModel):
    _inherit = 'res.config.settings'

    mongo_host = fields.Char(string=_('Mongo Server'), config_parameter='mongo_url')
    mongo_database = fields.Char(string=_('Mongo Database'), config_parameter='mongo_db')
    mongo_user = fields.Char(string=_('Mongo User'), config_parameter='mongo_user')
    mongo_password = fields.Char(string=_('Mongo Password'), config_parameter='mongo_password')

    redis_host = fields.Char(string=_('Redis Server'), config_parameter='redis_host')
    redis_port = fields.Char(string=_('Redis Port'), config_parameter='redis_port')
    redis_password = fields.Char(string=_('Redis Password'), config_parameter='redis_password')
