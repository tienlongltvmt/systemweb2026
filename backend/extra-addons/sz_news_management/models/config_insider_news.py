# -*- coding: utf-8 -*-

from odoo import fields, models, api, _

class ConfigInsiderNews(models.Model):
    _name = 'config.insider.news'
    _description = 'Config insider news'

    name = fields.Char(string='Name', default='Cấu hình tin tức')
    count_hot_news = fields.Integer(string='Tin nổi bật')
    count_new_news = fields.Integer(string='Tin mới nhất')
    count_comment = fields.Integer(string='Bình luận')
    count_news_depend = fields.Integer(string='Tin liên quan')
    count_kind_of_news = fields.Integer(string='Nhóm tin hiển thị')

