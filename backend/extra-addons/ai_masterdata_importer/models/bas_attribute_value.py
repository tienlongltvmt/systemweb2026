from odoo import models, fields, _, api


class BasAttributeLine(models.Model):
    _inherit = "bas.attribute.value"

    @api.model
    def get_list_attribute(self, keyword, attribute_id, page, limit):
        offset = limit * (page - 1)

        domain = []
        if keyword:
            domain.extend(['|', ('code', 'ilike', keyword), ('name', 'ilike', keyword)])
        if attribute_id:
            domain.append(('id', '=', int(attribute_id)))
        attributes = self.search(domain, limit=limit, offset=offset)
        attribute_list = []

        for attr in attributes:
            attr_value = {
                'id': attr.id,
                'name': attr.name,
                'code': attr.code or '',
            }

            attribute_list.append(attr_value)
        return attribute_list
