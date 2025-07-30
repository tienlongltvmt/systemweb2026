# Created by trananhdung on 24/01/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api


class BudgetSubmissionReason(models.Model):
    _inherit = 'budget.submission.reason'
    _order = 'name'

    def get_list(self, filter_condition, limit=100, page=1):
        """

        @param filter_condition:
        @param limit:
        @param page:
        @return:
        """
        if filter_condition is None:
            filter_condition = {}

        ids = filter_condition.get('ids') or filter_condition.get('id')
        keyword = filter_condition.get('keyword')
        domain = []
        if ids is not None:
            if isinstance(ids, int):
                ids = [ids]
            domain.append(('id', 'in', ids))
        if keyword is not None:
            domain.extend([('name', 'ilike', keyword)])
        if limit == -1:
            limit = None
            offset = None
        else:
            offset = limit * (page - 1)
        objs = self.search(domain,  limit=limit, offset=offset, order='name')
        records = [{'id': o.id, 'name': o.name} for o in objs]
        count = self.search_count(domain)
        return records, count
