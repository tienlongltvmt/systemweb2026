import logging
from odoo import models, fields

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    sale_order_line_id = fields.Many2one('sale.order.line')
    sale_order_id = fields.Many2one(
        related='sale_order_line_id.order_id', store=True)

    def handle_request_event(self, event):
        if (event.event_code in ('stage-changed', 'closed', 'reopened') and
                self.sale_order_line_id):
            # Trigger recomputation of delivered (completed) requests
            order_line = self.sale_order_line_id
            order_line.qty_delivered = order_line._get_delivered_request_qty()
        return super(RequestRequest, self).handle_request_event(event)
