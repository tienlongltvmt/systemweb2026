# Created by trananhdung on 21/12/2022
# -*- coding: utf-8 -*-

from odoo import models


class NotificationService(models.AbstractModel):
    _inherit = 'systemz.notification.service'

    def _format_data(self, mongo_doc):
        data = super()._format_data(mongo_doc)
        res_id = data.get('res_id') or -1
        model = data.get('model') or ''
        request_id = None
        if model == 'request.request':
            request_id = self.env['request.request'].search([('id', '=', res_id)])
        if model == 'request.rating':
            request_rating = self.env['request.rating'].search([('id', '=', res_id)])
            request_id = request_rating.request_id
            res_id = request_id.id or -1
            model = 'request.request'
        if model == 'deadline.log':
            deadline_log = self.env['deadline.log'].search([('id', '=', res_id)])
            request_id = deadline_log.request_id
            res_id = request_id.id or -1
            model = 'request.request'
        if model == 'request.follower':
            request_follower = self.env['request.follower'].search([('id', '=', res_id)])
            request_id = request_follower.request_id
            res_id = request_id.id or -1
            model = 'request.request'
        if model == 'mail.message':
            mail_message = self.env['mail.message'].search([('id', '=', res_id)])
            request_id = self.env['request.request'].search([('id', '=', mail_message.res_id)], limit=1)
            res_id = request_id.id or -1
            model = 'request.request'

        type_menu = ''
        name = ''
        name_request = ''
        if request_id:
            type_menu = request_id.type or ''
            name_request = request_id.name_request or ''
            name = request_id.name or ''
        data.update({
            'res_id': res_id,
            'model': model,
            'type_menu': type_menu,
            'name': name,
            'name_request': name_request
        })
        return data
