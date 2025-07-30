import logging

from odoo import models, api

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = "request.request"

    def _helper_onchange_get_fields_search_context(self):
        res = super(
            RequestRequest, self
        )._helper_onchange_get_fields_search_context()
        res.update({
            'service': self.service_id,
        })
        return res

    @api.onchange('type_id', 'category_id', 'service_id')
    def onchange_type_id_fields(self):
        return super(
            RequestRequest, self
        ).onchange_type_id_fields()
