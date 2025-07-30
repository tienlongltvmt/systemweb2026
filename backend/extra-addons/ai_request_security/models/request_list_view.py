from odoo import models, fields, _, api


CONFIG_VIEW_ELEMENT_VISIBLE = {
}


class RequestRequest(models.Model):
    _inherit = "request.request"

    def get_list_view_elements(self, view_type='web'):
        request_list_key = 'web_request_list'
        permissions = self.env.user.get_user_permissions()
        element_configs = self.env['access.info.screen'].sudo().get_fields(
            permissions, 'request.request', request_list_key)

        elements = element_configs[view_type]
        elements = dict((element['key'], element) for element in elements).values()

        request = self

        filter_elements = []
        for element in elements:
            element_key = element['key']

            element_config = CONFIG_VIEW_ELEMENT_VISIBLE.get(element_key)

            if not element_config:
                filter_elements.append(element)
                continue

            required = element_config.get('required', [])

            if not required:
                filter_elements.append(element)
                continue

            check = True
            for condition in required:
                check = eval(condition)
                if not check:
                    break
            if not check:
                continue

            filter_elements.append(element)

        elements = list(elements)
        for element in elements:
            if element not in filter_elements:
                element['invisible'] = True

        return elements
