# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class BasUnitCode(models.Model):
    _inherit = 'bas.unit.code'

    # Lấy thông tin nhóm chat
    def get_list_unit_code(self, user, limit, page, key_word):
        if key_word:
            all_unit = self.env['bas.unit.code'].search([('name', 'ilike', key_word)], order='id desc')
        else:
            all_unit = self.env['bas.unit.code'].search([], order='id desc')
        list_unit_order = []
        number_page = int(len(all_unit) / limit)
        if len(all_unit) % limit != 0:
            number_page += 1
        if page == 1 and len(all_unit) == 1:
            for unit in all_unit[:1]:
                val = {
                    'id': unit.id,
                    'name': unit.name or '',
                }
                list_unit_order.append(val)
        if page == 1 and len(all_unit) >= limit and len(all_unit) != 1:
            for unit in all_unit[:limit]:
                val = {
                    'id': unit.id,
                    'name': unit.name or '',
                }
                list_unit_order.append(val)
        if page == 1 and len(all_unit) < limit and len(all_unit) != 1:
            for unit in all_unit:
                val = {
                    'id': unit.id,
                    'name': unit.name or '',
                }
                list_unit_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(all_unit) and len(all_unit) != 1:
            for unit in all_unit[(page - 1) * limit: page * limit]:
                val = {
                    'id': unit.id,
                    'name': unit.name or '',
                }
                list_unit_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(all_unit) and len(all_unit) != 1:
            for unit in all_unit[(page - 1) * limit:]:
                val = {
                    'id': unit.id,
                    'name': unit.name or '',
                }
                list_unit_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Lấy danh sách Mã đơn vị cơ sở thành công !'),
            'list_unit_code': list_unit_order,
            'total_record': len(all_unit)
        }
        if not list_unit_order:
            return_data['last_page'] = True
        if list_unit_order and all_unit:
            if list_unit_order[-1]['id'] == all_unit[-1].id:
                return_data['last_page'] = True
        return return_data