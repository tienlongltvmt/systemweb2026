import logging

from odoo import models, api, _, exceptions

_logger = logging.getLogger(__name__)


class RequestType(models.Model):
    _inherit = 'request.type'

    @api.constrains('service_ids')
    def _check_service_in_field_service(self):
        for rec in self:
            type_request_service = rec.service_ids
            fields_service = rec.mapped('field_ids.service_ids')
            if not fields_service <= type_request_service:
                excepted_services = (
                    fields_service - type_request_service
                ).mapped('display_name')
                raise exceptions.ValidationError(
                    _("The request services %s used in the request fields"
                      " do not belong to the services allowed"
                      " for the request type '%s'.") % (excepted_services,
                                                        rec.name))

    def _get_request_fields(self, search_context):
        service = search_context.get('service')
        if not service:
            service = self.env['generic.service'].browse()
        return super(
            RequestType, self
        )._get_request_fields(search_context).filtered(
            lambda f: not f.service_ids or service in f.service_ids)
