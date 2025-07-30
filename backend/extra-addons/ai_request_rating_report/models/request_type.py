from odoo import models, fields, api


class RequestType(models.Model):
    _inherit = 'request.type'

    key_topic = fields.Boolean()
