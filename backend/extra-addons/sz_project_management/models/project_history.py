# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import MissingError, ValidationError


class ProjectHistory(models.Model):
    _name = 'project.history'
    _description = 'Project History'
    _order = 'create_date desc'

    name = fields.Char(string='name')
    action_from = fields.Char(string='Hệ thống đồng bộ')
    action_date = fields.Datetime(string='Thời gian thao tác')
    description = fields.Char(string='Nội dung')
    investor_id = fields.Many2one(comodel_name='project.investor', string='Chủ đầu tư')
    project_id = fields.Many2one(comodel_name='project.management', string='Danh mục dự án')

    def _get_published_model_action(self):
        published_model_action = super(ProjectHistory, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_history',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ProjectHistory, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_history': ['sz_project_management.res_permissions_project_manage_project'],

        })
        return published_action_permissions

    def _get_domain_for_history(self, filter_conditions):
        domain = []
        if 'project_id' in filter_conditions:
            domain.append(('project_id', '=', filter_conditions['project_id']))
        if 'investor_id' in filter_conditions:
            domain.append(('investor_id', '=', filter_conditions['investor_id']))
        return domain

    def get_list_history(self, filter_conditions=None, limit=20, page=1, sort='create_date desc'):
        if not filter_conditions:
            raise MissingError('Thiếu điều kiện đầu vào!')
        domain = self._get_domain_for_history(filter_conditions)
        if not domain:
            raise MissingError('Thiếu điều kiện đầu vào!')
        histories = self.env['project.history'].search(domain, limit=limit, order=sort, offset=(page - 1) * limit)
        count = self.env['project.history'].search_count(domain)
        history_ids = []
        if histories:
            for history_id in histories:
                history_ids.append({
                    "id": history_id.id,
                    "action_from": history_id.action_from if history_id.action_from else {
                        "id": history_id.create_uid.id,
                        "name": history_id.create_uid.name,
                        "email": history_id.create_uid.partner_id.email,
                        "login": history_id.create_uid.login,
                        "avatar": history_id.create_uid.get_avatar_url()
                    },
                    "action_date": history_id.create_date,
                    "description": history_id.description
                })
        return {
            'records': history_ids,
            'total_record': count
        }
