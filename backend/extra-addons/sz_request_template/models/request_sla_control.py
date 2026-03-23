
from odoo import fields, models, api


# TODO: Maybe it is good idea to implement report as SQL view,
#       but when report model use '_inherits' to join SLA Control lines?
class RequestSlaControl(models.Model):
    _inherit = 'request.sla.control'

    template_id = fields.Many2one(
        'request.template', 'Request', ondelete='cascade')
    request_id = fields.Many2one('request.request', required=False)
