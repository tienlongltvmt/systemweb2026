# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
import json


class RequestTemplate(models.Model):
    _name = 'request.template'
    _description = _('Request Template')

    name = fields.Char(string='Tên mẫu')
    request_id = fields.Many2one(comodel_name='request.request', string=_('Bản yêu cầu'), required=True)
    type = fields.Selection([
        ('cms', 'CMS'),
        ('task', 'Task'),
        ('service_desk', 'Service Desk'),
        ('project ', 'Project')], string='Loại bản mẫu')

    def _get_published_model_action(self):
        published_model_action = super(RequestTemplate, self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
            'save_template',
            'delete_template'
        ])
        return published_model_action

    def get_list(self, keyword=False, type=False, limit=20, page=1, sort='name'):
        domain = [('create_uid', '=', self.env.user.id)]
        if keyword and isinstance(keyword, str):
            domain.append(("name", "ilike", keyword))

        if type:
            domain.append(("type", "=", type))

        offset = limit * (page - 1)
        records = []
        recs = self.env['request.template'].search(domain, offset=offset, limit=limit, order=sort)
        rec_all_count = self.env['request.template'].search(domain, count=True)

        for rec in recs:
            records.append({
                "id": rec.id,
                "name": rec.name,
                "type": rec.type,
                "request_id": rec.request_id.id
            })
        return {
            'records': records,
            'total_records': rec_all_count
        }

    def save_template(self, request_id, name, type=None):
        search_request_request = self.env['request.request'].search([('id', '=', request_id)], limit=1)
        if search_request_request:
            # check xem user hiện tại đã lưu biểu mẫu công việc với tên tương tự chưa
            duplicate_records = self.env['request.template'].search_count([('name', '=', name), ('create_uid', '=', self.env.user.id)])
            if duplicate_records > 0:
                raise UserError('Dữ liệu không hợp lệ!')
            template = self.env['request.template'].create({
                'name': name,
                'request_id': request_id,
                'type': type or search_request_request.type
            })
            return {
                "id": template.id,
                "name": template.name,
                "type": template.type,
                "request_id": template.request_id.id
            }
        else:
            raise MissingError(f'Không tìm thấy HS/giao viêc/dịch vụ với ID {request_id}')

    def delete_template(self, request_id):
        if isinstance(request_id, int):
            request_id = [request_id]
        for record in request_id:
            search_request_request = self.env['request.template'].search([('id', '=', record)], limit=1)
            if search_request_request:
                search_request_request.unlink()
            else:
                raise MissingError(f'Không tìm thấy HS/giao viêc/dịch vụ với ID {record}')
        return True
