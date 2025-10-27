# -*- coding: utf-8 -*-
from odoo import fields, models, api, _


class CommitmentGroup(models.Model):
    _inherit = "commitment.group"

    # Lấy thông tin đơn vị nhận NS
    def get_commitment_info(self, user, limit, page, keyword=None):
        if keyword is not None:
            commitment_groups = self.sudo().search([('name', 'ilike', keyword.strip())], order='name asc')
        else:
            commitment_groups = self.sudo().search([], order='name asc')
        list_commitment_group = []
        list_commitment_group_order = []
        number_page = int(len(commitment_groups) / limit)
        if len(list_commitment_group) % limit != 0:
            number_page += 1
        if page == 1 and len(commitment_groups) == 1:
            # list_commitment_group_order = commitment_groups[:1]
            for d in commitment_groups[:1]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or ''}
                list_commitment_group_order.append(val)
        if page == 1 and len(commitment_groups) >= limit and len(commitment_groups) != 1:
            # list_commitment_group_order = commitment_groups[:limit]
            for d in commitment_groups[:limit]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or ''}
                list_commitment_group_order.append(val)
        if page == 1 and len(commitment_groups) < limit and len(commitment_groups) != 1:
            # list_commitment_group_order = commitment_groups
            for d in commitment_groups:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or ''}
                list_commitment_group_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(commitment_groups) and len(commitment_groups) != 1:
            # list_commitment_group_order = commitment_groups[(page - 1) * limit: page * limit]
            for d in commitment_groups[(page - 1) * limit: page * limit]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or ''}
                list_commitment_group_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(commitment_groups) and len(commitment_groups) != 1:
            # list_commitment_group_order = commitment_groups[(page - 1) * limit:]
            for d in commitment_groups[(page - 1) * limit:]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or ''}
                list_commitment_group_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get commitment group info successfully'),
            'list_commitment_group': list_commitment_group_order,
            'total_record': len(commitment_groups)
        }
        if list_commitment_group_order and commitment_groups:
            if list_commitment_group_order[-1]['id'] == commitment_groups[-1].id:
                return_data['last_page'] = True
        if not list_commitment_group_order:
            return_data['last_page'] = True
        return return_data

    # lấy thông tin lý do ghi khẩn
    def get_reason_info(self, user, limit, page):
        reasons = self.env['bas.reason'].sudo().search([], order='id desc')
        list_reason = [{'id': d.id, 'name': d.name or ''} for d in reasons]
        list_reason_order = []
        number_page = int(len(list_reason) / limit)
        if len(list_reason) % limit != 0:
            number_page += 1
        if page == 1 and len(list_reason) == 1:
            list_reason_order = list_reason[:1]
        if page == 1 and len(list_reason) >= limit and len(list_reason) != 1:
            list_reason_order = list_reason[:limit]
        if page == 1 and len(list_reason) < limit and len(list_reason) != 1:
            list_reason_order = list_reason
        if page > 1 and page <= number_page and page * limit < len(list_reason) and len(list_reason) != 1:
            list_reason_order = list_reason[(page - 1) * limit: page * limit]
        if page > 1 and page <= number_page and page * limit >= len(list_reason) and len(list_reason) != 1:
            list_reason_order = list_reason[(page - 1) * limit:]
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get reason config info successfully'),
            'list_reason': list_reason_order,
            'total_record': len(list_reason)
        }
        if list_reason_order and reasons:
            if list_reason_order[-1]['id'] == reasons[-1].id:
                return_data['last_page'] = True
        if not list_reason_order:
            return_data['last_page'] = True
        return return_data
