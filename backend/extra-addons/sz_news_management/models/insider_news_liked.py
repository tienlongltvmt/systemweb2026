# -*- coding: utf-8 -*-

from odoo import fields, models, api, _


class InsiderNewsLiked(models.Model):
    _name = 'insider.news.liked'
    _description = 'Insider news liked'

    name = fields.Char(string='Name')
    user_id = fields.Integer(string='User')
    news_id = fields.Integer(string='News')

    _sql_constraints = [
        ('user_news_unique', 'unique(user_id, news_id)', _('You have liked this post already!'))
    ]
