# Created by trananhdung on 14/02/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api


class RequestType(models.Model):
    _inherit = 'request.type'

    @api.model
    def build_request_type_tree_for_objective(self, recs):
        if not recs:
            return []
        grouped = {}
        for rec in recs:
            parent_id = rec.parent_id.id if rec.parent_id else None
            grouped.setdefault(parent_id, []).append(rec)
        def build_nodes(parent_id=None):
            children = []
            for rec in grouped.get(parent_id, []):
                node = {
                    "id": rec.id,
                    "code": rec.code,
                    "name": rec.name,
                    "parent_id": {
                        'id': rec.parent_id.id or 0,
                        'code': rec.parent_id.code or '',
                        'name': rec.parent_id.name or '',
                    },
                    "children": build_nodes(rec.id)
                }
                children.append(node)
            return children
        return build_nodes(None)