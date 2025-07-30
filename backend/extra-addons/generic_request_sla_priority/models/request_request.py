import logging
from odoo import models

from odoo.addons.generic_request.models.request_request import (
    TRACK_FIELD_CHANGES,
)

_logger = logging.getLogger(__name__)

# TRACK_FIELD_CHANGES.add('priority')


class RequestRequest(models.Model):
    _inherit = 'request.request'

    # def _filter_sla_rule_line(self, rule_line):
    #     if rule_line.sudo().priority:
    #         if not self.priority:
    #             return False
    #         if (self.priority !=
    #                 rule_line.sudo().priority):
    #             return False
    #     return super(RequestRequest, self)._filter_sla_rule_line(rule_line)

    # def _get_sla_recompute_fields(self):
    #     return super(
    #         RequestRequest, self
    #     )._get_sla_recompute_fields() + ['priority']
