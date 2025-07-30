# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from requests.auth import HTTPBasicAuth
import json
import requests
from datetime import datetime, timedelta, date
from dateutil.relativedelta import relativedelta
from odoo.osv import expression


class ProjectInvestor(models.Model):
    _name = 'project.investor'
    _description = _('Project Investor')

    name = fields.Char(string='Tên chủ đầu tư', required=True)
    business_place_code = fields.Char(string='Mã chủ đầu tư', required=True)
    company_code = fields.Char(string='Mã công ty', required=True)
    is_contractor = fields.Boolean(string='Là tổng thầu', default=False)
    last_sync_systemz_date = fields.Datetime(string='Ngày đồng bộ gần nhất', readonly=True)
    active = fields.Boolean(default=True)
    address = fields.Char(string='Địa chỉ')
    tax_number = fields.Char(string='Mã số thuế')
    project_id = fields.Many2many('project.management', string='Dự án')
    history_ids = fields.One2many('project.history', 'investor_id', string='Lịch sử')

    def _get_published_model_action(self):
        published_model_action = super(ProjectInvestor, self)._get_published_model_action()
        published_model_action.extend([
            'get_detail_investor',
            'get_list_investor'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ProjectInvestor, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_detail_investor': ['sz_project_management.res_permissions_project_manage_project'],
            'get_list_investor': ['sz_project_management.res_permissions_project_manage_project'],
        })
        return published_action_permissions

    @api.model
    def create(self, vals):
        obj = super(ProjectInvestor, self).create(vals)
        obj.env['project.history'].create({
            'action_from': 'Hệ thống SAP' if obj.create_uid.id in [1, 2, 4] else None,
            'action_date': obj.create_date,
            'investor_id': obj.id,
            'description': 'Tạo mới chủ đầu tư',
        })
        return obj

    def write(self, vals):
        obj = super(ProjectInvestor, self).write(vals)
        self.env['project.history'].create({
            'action_from': 'Hệ thống SAP' if self.create_uid.id in [1, 2, 4] else None,
            'action_date': self.create_date,
            'investor_id': self.id,
            'description': 'Chỉnh sửa chủ đầu tư',
        })
        return obj

    def _get_info(self):
        return {
            "id": self.id,
            "name": self.name,
            "business_place_code": self.business_place_code,
            "company_code": self.company_code,
            "tax_number": self.tax_number,
            "address": self.address,
            "is_contractor": self.is_contractor,
            "last_sync_systemz_date": self.last_sync_systemz_date,
            "active": self.active,
        }

    def _prepare_project_history(self, datetime, description):
        return {
            'action_from': self.action_from if self.action_from else None,
            'action_date': datetime,
            'project_id': self.id,
            'description': description
        }

    def get_list_investor(self, filter_conditions, limit=20, page=1, sort='create_date desc'):
        domain = [('active', 'in', [True, False])]
        if 'keyword' in filter_conditions:
            domain = expression.AND([domain, ['|',
                                              ('name', 'ilike', filter_conditions['keyword'].strip()),
                                              ('business_place_code', 'ilike', filter_conditions['keyword'].strip()),
                                              ]])

        if 'active' in filter_conditions:
            domain = expression.AND([domain, [('active', '=', filter_conditions.get('active'))]])

        if 'is_contractor' in filter_conditions:
            domain = expression.AND([domain, [('is_contractor', '=', filter_conditions['is_contractor'])]])

        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        last_sync_date = filter_conditions.get('last_sync_systemz_date', False)
        if last_sync_date:
            if len(last_sync_date) == 1:
                from_date = datetime.strptime(last_sync_date[0], "%Y-%m-%d") - diff_tz
                to_date = from_date + relativedelta(days=1)
                domain = expression.AND([domain, ['&',
                                                  ('last_sync_systemz_date', '>=', from_date),
                                                  ('last_sync_systemz_date', '<=', to_date),
                                                  ]])
            elif len(last_sync_date) == 2:
                from_date = datetime.strptime(last_sync_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(last_sync_date[1], '%Y-%m-%d') + relativedelta(days=1) - diff_tz
                if from_date > to_date:
                    raise ValidationError(_('To Date Must Occur After From Date!'))
                domain = expression.AND([domain, ['&',
                                                  ('last_sync_systemz_date', '>=', from_date),
                                                  ('last_sync_systemz_date', '<=', to_date),
                                                  ]])

        investors = self.search(domain, limit=limit, offset=limit * (page - 1), order=sort)
        total_record = self.search_count(domain)

        return {
            'records': [invest._get_info() for invest in investors],
            'total_record': total_record
        }

    def get_detail_investor(self):
        self.ensure_one()
        if not self.search([('id', '=', self.id)]):
            raise MissingError(f"không tồn tại Chủ đầu tư với ID {self.id} trong hệ thống!")
        investor = self.search([('id', '=', self.id)])
        return investor._get_info()

    def _synchronize_investor(self):
        url = self.env['ir.config_parameter'].sudo().get_param('sz_project_management.investor_sap_url')
        user_name = self.env['ir.config_parameter'].sudo().get_param('sz_project_management.user_name')
        password = self.env['ir.config_parameter'].sudo().get_param('sz_project_management.password')
        auth = HTTPBasicAuth(username=user_name,
                             password=password)

        payload = json.dumps({})
        headers = {
            'Content-Type': 'application/json',
        }

        response = requests.post(url, auth=auth, data=payload, headers=headers)
        result = response.json()
        datas = result.get('Data', False)
        if datas:
            for data in datas:
                exist_investor = self.search([('business_place_code', '=', data['BusinessPlace'])])
                is_contractor = False
                if data['mark_contractor'] == 'X':
                    is_contractor = True
                if exist_investor:
                    exist_investor.write({
                        'name': data['CompanyName'],
                        'company_code': data['CompanyCode'],
                        'is_contractor': is_contractor,
                        'tax_number': data['TaxNumber'],
                        'address': data['Adress'],
                        'last_sync_systemz_date': datetime.now()
                    })
                else:
                    self.create({
                        'name': data['CompanyName'],
                        'company_code': data['CompanyCode'],
                        'is_contractor': is_contractor,
                        'business_place_code': data['BusinessPlace'],
                        'tax_number': data['TaxNumber'],
                        'address': data['Adress'],
                        'last_sync_systemz_date': datetime.now()
                    })
