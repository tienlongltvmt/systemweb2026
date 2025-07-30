from odoo.addons.crnd_wsd.controllers.main import (
    WebsiteRequest,
)


class WebsiteRequestSubrequest(WebsiteRequest):

    def _requests_get_request_domain_base(self, search,
                                          parent_id=None, **post):
        domain = super(
            WebsiteRequestSubrequest, self
        )._requests_get_request_domain_base(
            search, parent_id=parent_id, **post)

        parent = self._id_to_record(
            'request.request', parent_id, no_raise=True)

        if parent:
            domain += [('parent_id', '=', parent.id)]
        return domain
