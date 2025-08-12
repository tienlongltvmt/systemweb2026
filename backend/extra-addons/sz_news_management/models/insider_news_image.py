from odoo import fields, models


class InsiderNewsImage(models.Model):
    _name = 'insider.news.image'
    _description = 'Insider news image'

    image = fields.Image(string='Image')
    news_id = fields.Many2one('insider.news.news', string='News ID')
