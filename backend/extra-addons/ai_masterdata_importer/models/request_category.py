# Created by trananhdung on 08/12/2021
# -*- coding: utf-8 -*-

from odoo import models, api
from odoo.exceptions import MissingError


class RequestCategory(models.Model):
    _inherit = 'request.category'

    def _get_published_model_action(self):
        published_model_action = super(RequestCategory, self)._get_published_model_action()
        published_model_action.extend([
            'get_ordered_list_for_request_type',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestCategory, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
            'get_ordered_list_for_request_type': ['sz2_servicedesk_customize.res_permissions_request_general']
        })
        return published_action_permissions


    @api.model
    def get_list(self, filter=None, limit=100, page=1, sort='code'):
        """
        filter = {
            "keyword": string, // search theo code va name
            "type_id": int, // ID chu de
            "from_active": YYYY-mm-dd,
            "to_active": YYYY-mm-dd
        }
        """
        if filter is None:
            filter = {}
        if limit <= 0:
            limit = None

        domain = []
        if 'type_id' in filter:
            domain_category = [('id', '=', int(filter['type_id'])), '|', ('active', '=', True), ('active', '=', False)]
            categories = self.env['request.type'].search(domain_category, limit=1).categ_ids
            if categories:
                domain.append(('id', 'in', categories.ids))
        if 'from_active' in filter:
            domain.append(('from_active', '<=', filter['from_active']))
        if 'to_active' in filter:
            domain.append(('to_active', '>=', filter['to_active']))
        if 'keyword' in filter:
            domain.extend(['|', ('name', 'ilike', filter['keyword']), ('code', 'ilike', filter['keyword'])])
        count = self.search_count(domain)
        records = self.search(domain, offset=(page - 1) * limit, limit=limit, order=sort)
        data = []
        for r in records:
            data.append({
                'id': r.id,
                'code': r.code,
                'name': r.name,
                'display_name': f'[{r.code}] {r.name}',
                'description': r.description,
                'from_active': r.from_active,
                'to_active': r.to_active
            })

        return data, count

    @api.model
    def get_ordered_list_for_request_type(self, type_id, keyword=None, limit=100, page=1, sort='code'):
        """
            API list for request_type update form
        """
        if limit <= 0:
            limit = None

        request_type = self.env['request.type'].search([('id', '=', int(type_id)),
                                                        '|', ('active', '=', True),
                                                        ('active', '=', False)],
                                                       limit=1)
        if not request_type.id:
            raise MissingError(f'Chủ đề với ID {type_id} không tồn tại trong hệ thống!')

        checked_ids = request_type.category_ids.ids

        common_domain = []
        if keyword:
            common_domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])

        records_checked = self.search([('id', 'in', checked_ids)] + common_domain,
                                      order=sort, limit=limit, offset=(page - 1) * limit)
        records_checked_count = self.search_count([('id', 'in', checked_ids)] + common_domain)

        unchecked_offset = max(0, (page - 1) * limit - records_checked_count)
        unchecked_limit = limit - len(records_checked.ids)
        records_unchecked = self.search([('id', 'not in', checked_ids)] + common_domain,
                                        offset=unchecked_offset, limit=unchecked_limit, order=sort)
        records_unchecked_count = self.search_count([('id', 'not in', checked_ids)] + common_domain)

        records_in_range = records_checked + records_unchecked

        data = []
        for r in records_in_range:
            data.append({
                'id': r.id,
                'code': r.code,
                'name': r.name,
                'display_name': f'[{r.code}] {r.name}',
                'description': r.description,
                'from_active': r.from_active,
                'to_active': r.to_active
            })

        return {
            'records': data,
            'total_record': records_unchecked_count + records_checked_count,
        }
