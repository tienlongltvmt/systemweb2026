# -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import ValidationError

# TODO: Deprecated - Need to remove


class BasDocumentType(models.Model):
    _name = 'bas.document.type'
    _description = "Document type"
    _order = 'id desc'

    name = fields.Char(string="Tên", required=True)
    active = fields.Boolean(default=True, index=True)

    def _get_published_model_action(self):
        published_model_action = super(BasDocumentType, self)._get_published_model_action()
        published_model_action.extend([
            'get_document_type_list_data',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(BasDocumentType, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_document_type_list_data': ['sz2_servicedesk_customize.res_permissions_request_general'],

        })
        return published_action_permissions

    def get_document_type_list_data(self, keyword=None, limit=20, page=1, sort='name asc'):
        domain = []
        if keyword is not None:
            domain = [('name', 'ilike', keyword.strip())]
        offset = limit * (page - 1)
        document_type_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        for document_type in document_type_list:
            data.append({
                'id': document_type.id,
                'name': document_type.name,
            })
        return {
            'records': data,
            'total_record': total_record,
        }
