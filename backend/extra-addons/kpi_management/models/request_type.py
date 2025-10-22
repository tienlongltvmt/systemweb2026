# Created by trananhdung on 14/02/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api


class RequestType(models.Model):
    _inherit = 'request.type'

    @api.model
    def build_request_type_tree_for_objective(self, recs, objective_count_data, objective_year_items=[]):
        if not recs:
            return []
        grouped = {}
        for rec in recs:
            parent_id = rec.parent_id.id if rec.parent_id else None
            grouped.setdefault(parent_id, []).append(rec)
        def build_nodes(parent_id=None):
            children = []
            for rec in grouped.get(parent_id, []):
                objective_count = 0
                objectives_year = []
                parent_objective_count = 0
                for count in objective_count_data:
                    if count['type_id'] == rec.id:
                        objective_count = count['objective_count']
                    if rec.parent_id and count['type_id'] == rec.parent_id.id:
                        parent_objective_count = count['objective_count']
                for item in objective_year_items:
                    if item.get('type_id') == rec.id:
                        objectives_year.append(item)
                node = {
                    "id": rec.id,
                    "code": rec.code,
                    "name": rec.name,
                    "objective_count": objective_count,
                    "objective_data": objectives_year,
                    "parent_id": {
                        'id': rec.parent_id.id or 0,
                        'code': rec.parent_id.code or '',
                        'name': rec.parent_id.name or '',
                        'objective_count': parent_objective_count,
                    },
                    "children": build_nodes(rec.id)
                }
                children.append(node)
            return children
        return build_nodes(None)