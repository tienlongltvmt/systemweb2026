from odoo import _
from odoo import http
from odoo.osv import expression
from odoo.http import request

from odoo.addons.website.controllers.main import QueryURL
from odoo.addons.crnd_wsd.controllers.main import (
    WebsiteRequest,
    GROUP_USER_ADVANCED,
    get_redirect,
    guard_access,
)


class WebsiteRequestService(WebsiteRequest):

    @http.route()
    def request_new(self, **kwargs):
        # Start request creation process from service
        return request.redirect(QueryURL(
            '/requests/new/step/service', [])(**kwargs))

    def _request_new_get_public_services_domain(self, **post):
        return [
            '&', ('website_published', '=', True),
            '|', ('website_ids', '=', False),
            ('website_ids', 'in', request.website.id),
        ]

    def _request_new_get_public_services(self, **post):
        if request.env.user.has_group(GROUP_USER_ADVANCED):
            return request.env['generic.service'].search([])
        domain = self._request_new_get_public_services_domain(**post)

        result = request.env['generic.service'].search(domain)
        return result

    @http.route(["/requests/new/step/service"], type='http', auth="public",
                methods=['GET', 'POST'], website=True)
    @guard_access
    def request_new_select_service(self, service_id=None, **kwargs):
        service = self._id_to_record('generic.service', service_id)
        keep = QueryURL('', [], service_id=service_id, **kwargs)
        if request.httprequest.method == 'POST':
            return request.redirect(keep(
                '/requests/new/step/category',
                service_id=service.id, **kwargs))

        public_services = self._request_new_get_public_services(**kwargs)
        public_services = public_services.filtered(
            lambda r: self._request_new_get_public_categs(
                service_id=r.id, **kwargs
            ) or self._request_new_get_public_types(
                service_id=r.id, **kwargs)
        )

        if len(public_services) <= 1 and not http.request.session.debug:
            return request.redirect(keep(
                '/requests/new/step/category',
                service_id=public_services.id, **kwargs))

        values = {
            'req_services': public_services,
            'req_service_sel': service,
            'keep': keep,
            'get_redirect': get_redirect,
        }

        return request.render(
            "crnd_wsd_service.wsd_requests_new_select_service",
            values)

    def _request_new_get_public_categs_domain(self, category_id=None,
                                              service_id=None, **kwargs):
        domain = super(
            WebsiteRequestService, self
        )._request_new_get_public_categs_domain(
            category_id=category_id, service_id=service_id, **kwargs)

        service = self._id_to_record('generic.service', service_id)
        if service:
            return expression.AND([
                domain,
                [('service_ids.id', '=', service.id)]])
        return expression.AND([
            domain,
            [('service_ids', '=', False)]])

    @http.route()
    def request_new_select_category(self, category_id=None,
                                    service_id=None, **kwargs):
        res = super(WebsiteRequestService, self).request_new_select_category(
            category_id=category_id, service_id=service_id,
            **kwargs)

        if res.status_code != 302:
            # Do not fill context on redirect
            service = self._id_to_record('generic.service', service_id)
            res.qcontext.update({
                'service': service,
            })

        return res

    def _request_new_get_public_types(self, type_id=None, category_id=None,
                                      service_id=None, **kwargs):
        res = super(WebsiteRequestService, self)._request_new_get_public_types(
            type_id=type_id, category_id=category_id, service_id=service_id,
            **kwargs)
        service = self._id_to_record('generic.service', service_id)
        if service:
            return res.filtered(lambda r: service in r.service_ids)
        return res.filtered(lambda r: not r.service_ids)

    @http.route()
    def request_new_select_type(self, type_id=None, category_id=None,
                                service_id=None, **kwargs):
        res = super(WebsiteRequestService, self).request_new_select_type(
            type_id=type_id, category_id=category_id, service_id=service_id,
            **kwargs)

        if res.status_code != 302:
            # Do not fill context on redirect
            service = self._id_to_record('generic.service', service_id)
            res.qcontext.update({
                'service': service,
            })

        return res

    def _request_new_process_data(self, req_type, req_category=False,
                                  req_text=None, **post):
        result = super(WebsiteRequestService, self)._request_new_process_data(
            req_type, req_category=req_category, req_text=req_text, **post)
        service = self._id_to_record(
            'generic.service', post.get('service_id'))
        result['service'] = service
        return result

    def _request_new_prepare_data(self, req_type, req_category,
                                  req_text, **post):
        result = super(WebsiteRequestService, self)._request_new_prepare_data(
            req_type, req_category, req_text, **post)

        service = self._id_to_record('generic.service', post.get('service_id'))
        if service:
            result['service_id'] = service.id

        return result

    def _request_new_validate_data(self, req_type, req_category,
                                   req_text, data, **post):
        errors = super(WebsiteRequestService, self)._request_new_validate_data(
            req_type, req_category, req_text, data, **post)

        service_id = data.get('service_id', None)
        if service_id and service_id not in req_type.service_ids.ids:
            errors.append(_(
                "Selected service and request type are incompatible!"))
        elif not service_id and req_type.service_ids:
            errors.append(_(
                "Selected request type require service!"))
        return errors
