from odoo.addons.crnd_wsd_field.controllers.main import WebsiteRequestFields
from odoo.addons.crnd_wsd_service.controllers.main import WebsiteRequestService


class WebsiteRequestFieldsService(WebsiteRequestFields, WebsiteRequestService):

    def _request_new_fields_get_search_context(self, req_type,
                                               req_category=False, **post):
        res = super(
            WebsiteRequestFieldsService, self
        )._request_new_fields_get_search_context(
            req_type, req_category=req_category, **post)

        service = self._id_to_record('generic.service', post.get('service_id'))
        res.update({
            'service': service,
        })
        return res
