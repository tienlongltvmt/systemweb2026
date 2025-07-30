import logging
from odoo import models

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    def _filter_sla_rule_line(self, rule_line):
        if rule_line.sudo().service_level_id:
            if not self.service_level_id:
                return False
            if (self.service_level_id.id !=
                    rule_line.sudo().service_level_id.id):
                return False
        if rule_line.sudo().service_id:
            if not self.service_id:
                return False
            if self.service_id.id != rule_line.sudo().service_id.id:
                return False
        return super(RequestRequest, self)._filter_sla_rule_line(rule_line)

    def _get_sla_recompute_fields(self):
        return super(
            RequestRequest, self
        )._get_sla_recompute_fields() + ['service_level_id']
