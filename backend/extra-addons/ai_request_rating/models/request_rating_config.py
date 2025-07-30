import math

from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError, UserError
import pytz
import base64
from odoo import fields, models, api, _
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from odoo.tools.mail import is_html_empty

from datetime import datetime, timedelta, date
import calendar
from collections import OrderedDict
from odoo.tools.misc import get_lang


class RequestRatingProgressConfig(models.Model):
    _name = "request.rating.progress.config"
    _description = 'Request Rating Progress Config'

    name = fields.Char(required=True)
    code = fields.Char(required=True)
    scores = fields.Float()
    from_percentage = fields.Float(help='% actual_completion_date > SLA greater than')
    to_percentage = fields.Float(help='% actual_completion_date < SLA less than or equal')

    active = fields.Boolean(default=True)


class RequestRatingAttitudeContentSuggest(models.Model):
    _name = "request.rating.attitude.content.suggest"
    _description = 'Request Rating Attitude Content Suggest'

    name = fields.Char(required=True)
    option_id = fields.Many2one('request.rating.attitude.option', required=True)
    note = fields.Char()
    active = fields.Boolean(default=True)


class RequestRatingAttitudeOptions(models.Model):
    _name = "request.rating.attitude.option"
    _description = 'Request Rating Attitude Option'
    _order = 'scores'

    name = fields.Char(required=True)
    code = fields.Char(required=True)
    scores = fields.Float()
    icon = fields.Image(attachment=True)
    note = fields.Char()
    active = fields.Boolean(default=True)
    suggest_ids = fields.One2many('request.rating.attitude.content.suggest', 'option_id')

    @api.model
    def get_rating_attitude_ids(self):
        recs = self.search([])
        res = []
        for rec in recs:
            suggest_ids = []
            for suggest in rec.suggest_ids:
                suggest_ids.append({
                    'id': suggest.id,
                    'name': suggest.name,
                })

            res.append({
                'id': rec.id,
                'name': rec.name,
                'code': rec.code,
                'suggests': suggest_ids
            })
        return res

class RequestRatingQualityContentSuggest(models.Model):
    _name = "request.rating.quality.content.suggest"
    _description = 'Request Rating Quality Content Suggest'

    name = fields.Char(required=True)
    option_id = fields.Many2one('request.rating.quality.option', required=True)
    note = fields.Char()
    active = fields.Boolean(default=True)


class RequestRatingQualityOptions(models.Model):
    _name = "request.rating.quality.option"
    _description = 'Request Rating Quality Option'
    _order = 'scores'

    name = fields.Char(required=True)
    code = fields.Char(required=True)
    scores = fields.Float()
    note = fields.Char()
    active = fields.Boolean(default=True)
    suggest_ids = fields.One2many('request.rating.quality.content.suggest', 'option_id')

    @api.model
    def get_rating_quality_ids(self):
        recs = self.search([])
        res = []
        for rec in recs:
            suggest_ids = []
            for suggest in rec.suggest_ids:
                suggest_ids.append({
                    'id': suggest.id,
                    'name': suggest.name,
                })

            res.append({
                'id': rec.id,
                'name': rec.name,
                'code': rec.code,
                'suggests': suggest_ids
            })
        return res
