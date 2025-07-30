# Created by trananhdung on 12/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestType(models.Model):
    _inherit = 'request.type'

    name_service = fields.Char(compute='_get_name_code_service', store=True)
    code_service = fields.Char(compute='_get_name_code_service', store=True)
    is_service_desk = fields.Boolean(string='Is service desk', compute='_check_is_service_desk', store=True)

    @api.depends('service_ids')
    def _get_name_code_service(self):
        for rec in self:
            rec.name_service = rec.service_ids[:1].name if rec.service_ids else ''
            rec.code_service = rec.service_ids[:1].code if rec.service_ids else ''

    @api.depends('categ_line_ids')
    def _check_is_service_desk(self):
        for rec in self:
            rec.is_service_desk = False
            for categ_line in rec.categ_line_ids:
                if categ_line.type_ids.filtered(lambda x: x.code == 'service_desk'):
                    rec.is_service_desk = True
                    break

    def _get_general_info(self):
        self.ensure_one()
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'name_service': self.name_service,
            'code_service': self.code_service,
        }
