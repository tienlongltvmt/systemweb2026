from odoo import models, fields, api


class RequestType(models.Model):
    _inherit = 'request.type'
#
#     sla_calendar_id = fields.Many2one(
#         'resource.calendar', string="Working time")
#     sla_log_ids = fields.One2many('request.sla.log', 'request_type_id')
#     sla_log_count = fields.Integer(compute='_compute_sla_log_count')

    # @api.depends('sla_log_ids')
    # def _compute_sla_log_count(self):
    #     for r_type in self:
    #         # r_type.sla_log_count = len(r_type.sla_log_ids)
    #         r_type.sla_log_count = 0
