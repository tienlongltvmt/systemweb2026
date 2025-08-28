# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class KindOfNews(models.Model):
    _name = 'kind.of.news'
    _description = 'Kind of News'

    name = fields.Char(string='Name', required=True)
    sequence = fields.Integer(string='Sequence', required=True)
    active = fields.Boolean(string='Active', default=True)
    is_competition = fields.Boolean(string='Is competition', default=False)
    links_name = fields.Char(string='Links name')
    links_url = fields.Char(string='Links url')
    banner = fields.Image(string='Banner')
    banner_url = fields.Char(string='Banner URL')
    show_on_front_page = fields.Boolean(string='Show on front page', default=False)
    news_ids = fields.One2many('insider.news', 'kind_of_news_id', string='News')

    @api.constrains('sequence')
    def check_duplicate_code(self):
        sequence = self.sequence
        if sequence < 0:
            raise ValidationError(_('Sequence không được âm!'))

        domain = [('sequence', '=', sequence), ('id', 'not in', self.ids)]
        duplicate_recs = self.search(domain, count=True)

        if duplicate_recs:
            raise ValidationError(_('Không được nhập trùng sequence!'))

    @api.constrains('banner', 'is_competition')
    def check_banner(self):
        banner = self.banner
        is_competition = self.is_competition

        if is_competition and not banner:
            raise ValidationError(_('Banner là bắt buộc!'))

    @api.model
    def create(self, vals):
        obj = super(KindOfNews, self).create(vals)
        obj.write({'banner_url': self.env['insider.news']._upload_azure_blob(obj.banner)})
        return obj

    def write(self, vals):
        res = super(KindOfNews, self).write(vals)
        if 'banner' in vals and self.ids:
            self.write({'banner_url': self.env['insider.news']._upload_azure_blob(self[0].banner)})
        return res
