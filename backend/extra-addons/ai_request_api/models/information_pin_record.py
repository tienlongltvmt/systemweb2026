
from odoo import fields, models, api, _


class InformationPinRecord(models.Model):
    _name = 'information.pin.record'
    _description = 'Information Pin Record'

    res_model = fields.Char(string="Model")
    pin_record_id = fields.Integer(string="Record ID")
    user_id = fields.Many2one(comodel_name='res.users', string='Người ghim')
