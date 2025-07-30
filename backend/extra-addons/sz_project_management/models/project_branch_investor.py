# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
import json


class ProjectBranchInvestor(models.Model):
    _name = 'project.branch.investor'
    _description = _('Project Branch Investor')

    name = fields.Char(string='Tên chi nhánh chủ đầu tư', required=True)
    code = fields.Char(string='Mã chi nhánh chủ đầu tư', required=True)
    address = fields.Char(string='Địa chỉ')
    last_sync_sap_date = fields.Date(string='Ngày đồng bộ gần nhất', readonly=True)
    active = fields.Boolean(default=True)

    investor_id = fields.Many2one('project.investor', string='Chủ đầu tư')

    def _get_published_model_action(self):
        published_model_action = super(ProjectBranchInvestor, self)._get_published_model_action()
        published_model_action.extend([
            'get_detail_branch_investor',
            'get_list_branch_investor',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ProjectBranchInvestor, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_detail_branch_investor': ['sz_project_management.res_permissions_project_manage_project'],
            'get_list_branch_investor': ['sz_project_management.res_permissions_project_manage_project']
        })
        return published_action_permissions

    @api.model
    def create(self, vals):
        obj = super(ProjectBranchInvestor, self).create(vals)
        obj.env['project.history'].create({
            'action_from': 'Hệ thống SAP' if obj.create_uid.id in [1, 2, 4] else None,
            'action_date': obj.create_date,
            'branch_investor_id': obj.id,
            'description': 'Tạo mới chi nhánh chủ đầu tư'
        })
        return obj

    def write(self, vals):
        obj = super(ProjectBranchInvestor, self).write(vals)
        self.env['project.history'].create({
            'action_from': 'Hệ thống SAP' if self.create_uid.id in [1, 2, 4] else None,
            'action_date': self.create_date,
            'branch_investor_id': self.id,
            'description': 'Chỉnh sửa chi nhánh chủ đầu tư'
        })
        return obj

    def _get_info(self):
        investor = {}
        if self.investor_id:
            investor = {
                "id": self.investor_id.id,
                "name": self.investor_id.name,
                "code": self.investor_id.code,
                "is_contractor": self.investor_id.is_contractor
            }
        return {
                "id": self.id,
                "name": self.name,
                "code": self.code,
                "address": self.address,
                "last_sync_sap_date": self.last_sync_sap_date,
                "active": self.active,
                "investor": investor,
        }

    def get_list_branch_investor(self, filter_conditions, limit=20, page=1, sort='create_date desc'):
        domain = []
        if 'keyword' in filter_conditions:
            domain.extend(['|', ('name', 'ilike', filter_conditions['keyword'].strip()), ('code', 'ilike', filter_conditions['keyword'].strip())])
        if 'investor' in filter_conditions:
            domain.append(('investor_id', '=', filter_conditions['investor']))
        if 'active' in filter_conditions:
            if filter_conditions['active'] is True:
                domain.append(('active', '=', True))
            elif filter_conditions['active'] is False:
                domain.append(('active', '=', False))
        else:
            domain.append(('active', 'in', [True, False]))
        if 'last_sync_sap_date' in filter_conditions:
            domain.append(('last_sync_sap_date', '=', filter_conditions['last_sync_sap_date']))

        branch_investors = self.search(domain, limit=limit, offset=limit * (page - 1), order=sort)
        count = self.search_count(domain)
        records = []
        for branch_investor in branch_investors:
            records.append(branch_investor._get_info())
        return {
            'records': records,
            'total_record': count
        }

    def get_detail_branch_investor(self):
        self.ensure_one()
        if not self.search([('id', '=', self.id)]):
            raise MissingError(f"không tồn tại chi nhánh chủ đầu tư với ID {self.id} trong hệ thống!")
        branch_investor = self.search([('id', '=', self.id)])
        return branch_investor._get_info()
