# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
import json
from datetime import datetime, timedelta, date
from odoo.osv import expression
from odoo.tools.misc import get_lang
from dateutil.relativedelta import relativedelta
import xlsxwriter
from io import BytesIO
import requests
import json
from requests.auth import HTTPBasicAuth
from odoo.addons.ai_masterdata_importer.models import common


REGIONS = [
    ('capital', 'Vùng Thủ Đô'),
    ('northeast', 'Vùng Đông Bắc'),
    ('northwest', 'Vùng Tây Bắc'),
    ('southern', 'Vùng Miền Nam'),
    ('central', 'Vùng Miền Trung'),
    ('other', 'Khác')
]

TYPE_PROJECT = [
    ('property', 'Bất động sản'),
    ('construction', 'Xây dựng cơ bản')]


class ProjectManagement(models.Model):
    _name = 'project.management'
    _description = _('Project Management')

    name = fields.Char(string='Tên dự án', required=True)
    code = fields.Char(string='Mã dự án', required=True)
    name_sap = fields.Char(string='Tên dự án trên SAP', size=40, required=True)
    parent_id = fields.Many2one('project.management', string='Dự án cấp trên')
    level = fields.Integer(string='Cấp dự án', store=True, required=True, default=1)
    type = fields.Selection(TYPE_PROJECT, string='Loại dự án')
    investor_id = fields.Many2one('project.investor', string='Chủ đầu tư', required=True)
    contractor_ids = fields.Many2many('project.investor', string='Tổng thầu')
    region = fields.Selection(REGIONS, string='Khu vực', required=True)
    fund_center = fields.Char(string='Fund Center')
    check_cms = fields.Boolean(string='Trình hồ sơ')
    sync_sap = fields.Selection([
        ('not_sync', 'Chưa đồng bộ SAP'),
        ('sync', 'Đã đồng bộ SAP')], default='not_sync', string='Đồng bộ SAP', readonly=True)
    last_sync_sap_time = fields.Datetime(string='Ngày đồng bộ gần nhất', readonly=True)
    active = fields.Boolean(default=True)
    history_ids = fields.One2many('project.history', 'project_id', string='Lịch sử')

    _sql_constraints = [
        ('code_uniq', 'unique(code)', 'The Code must be unique !')
    ]

    def _get_published_model_action(self):
        published_model_action = super(ProjectManagement, self)._get_published_model_action()
        published_model_action.extend([
            'get_all_level_project',
            'get_list_project',
            'get_all_project_group_by_parent',
            'get_detail_project',
            'create_project',
            'update_project',
            'delete_project',
            'import_excel_project',
            'export_excel_project',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(ProjectManagement, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_all_level_project': ['sz_project_management.res_permissions_project_manage_project',
                                      'sz_project_management.res_permissions_project_view_project',
                                      'sz2_servicedesk_customize.res_permissions_request_general'],
            'get_list_project': ['sz_project_management.res_permissions_project_manage_project',
                                 'sz_project_management.res_permissions_project_view_project',
                                 'sz2_servicedesk_customize.res_permissions_request_general'],
            'get_all_project_group_by_parent': ['sz_project_management.res_permissions_project_manage_project',
                                                'sz_project_management.res_permissions_project_view_project',
                                                'sz2_servicedesk_customize.res_permissions_request_general'],
            'get_detail_project': ['sz_project_management.res_permissions_project_manage_project',
                                   'sz_project_management.res_permissions_project_view_project'],
            'create_project': ['sz_project_management.res_permissions_project_manage_project'],
            'update_project': ['sz_project_management.res_permissions_project_manage_project'],
            'delete_project': ['sz_project_management.res_permissions_project_manage_project'],
            'import_excel_project': ['sz_project_management.res_permissions_project_manage_project'],
            'export_excel_project': ['sz_project_management.res_permissions_project_manage_project'],

        })
        return published_action_permissions

    @api.model
    def create(self, vals):
        obj = super(ProjectManagement, self).create(vals)
        obj.env['project.history'].create({
            'action_from': 'Hệ thống SAP' if obj.create_uid.id in [1, 2, 4] else None,
            'action_date': obj.create_date,
            'project_id': obj.id,
            'description': 'Tạo mới dự án'
        })
        return obj

    def write(self, vals):
        parent_id = vals.get('parent_id', False)
        if parent_id and (parent_id == self.id):
            raise ValidationError(_('Dự án cấp trên không được trùng với dự án đang chỉnh sửa!'))
        obj = super(ProjectManagement, self).write(vals)
        description = 'Chỉnh sửa dự án'
        if len(vals) == 1 and 'active' in vals:
            if vals['active']:
                description = 'Mở hiệu lực'
            else:
                description = 'Đóng hiệu lực'
        self.env['project.history'].create({
            'action_from': 'Hệ thống SAP' if self.create_uid.id in [1, 2, 4] else None,
            'action_date': self.create_date,
            'project_id': self.id,
            'description': description
        })
        return obj

    def _get_info(self):
        parent_id = None
        investor_id = None
        contractor_ids = None
        type = None

        if self.investor_id:
            investor_id = {
                "id": self.investor_id.id,
                "name": self.investor_id.name,
                "business_place_code": self.investor_id.business_place_code,
                "company_code": self.investor_id.company_code or None,
                "tax_number": self.investor_id.tax_number or None,
                "address": self.investor_id.address or None,
                "is_contractor": self.investor_id.is_contractor
            }

        if self.contractor_ids:
            contractor_ids = []
            for rec in self.contractor_ids:
                contractor_ids.append({
                    "id": rec.id,
                    "name": rec.name,
                    "business_place_code": rec.business_place_code or None,
                    "company_code": rec.company_code or None,
                    "tax_number": rec.tax_number or None,
                    "address": rec.address or None,
                    "is_contractor": rec.is_contractor
                })

        if self.parent_id:
            parent_id = {
                "id": self.parent_id.id,
                "name": self.parent_id.name,
                "code": self.parent_id.code,
                "name_sap": self.parent_id.name_sap,
            }

        if self.type:
            type = {
                "name": dict(self._fields['type']._description_selection(self.env))[self.type],
                "code": self.type
            }

        self = self.with_context(lang='vi_VN')
        lang = get_lang(self.env)

        return {
            "id": self.id,
            "name": self.name,
            "code": self.code,
            "name_sap": self.name_sap,
            "parent_id": parent_id,
            "level": self.level,
            "type": type,
            "investor_id": investor_id,
            "contractor_ids": contractor_ids,
            "region": {
                "name": dict(self._fields['region']._description_selection(self.env))[self.region],
                "code": self.region
            },
            "fund_center": self.fund_center or None,
            "check_cms": self.check_cms,
            "sync_sap": False if self.sync_sap == 'not_sync' else True,
            "last_sync_sap_time": lang.get_format_datetime_for_api(self.last_sync_sap_time,
                                                                   type='datetime_format') or None,
            "active": self.active,
            "create_date": lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
        }

    def _get_brief_info(self, is_check_cms, domain, check_project_ids=None):
        parent_id = None
        type = None
        if check_project_ids is None:
            check_project_ids = []

        if self.parent_id:
            parent_id = {
                "id": self.parent_id.id,
                "name": self.parent_id.name,
                "code": self.parent_id.code,
                "name_sap": self.parent_id.name_sap,
            }

        if self.type:
            type = {
                "name": dict(self._fields['type']._description_selection(self.env))[self.type],
                "code": self.type
            }

        res = {
            "id": self.id,
            "name": self.name,
            "code": self.code,
            "name_sap": self.name_sap,
            "parent_id": parent_id,
            "level": self.level,
            "type": type,
            "region": {
                "name": dict(self._fields['region']._description_selection(self.env))[self.region],
                "code": self.region
            },
            "fund_center": self.fund_center or None,
            "check_cms": self.check_cms,
            'children': [],
        }

        if is_check_cms:
            res.update(disable=not self.check_cms)

        children_projects = self.env['project.management'].search([('parent_id', '=', self.id)])
        for child in children_projects:
            key_domain = expression.AND([domain, [('id', '=', child.id)]])
            check_project = self.env['project.management'].search(key_domain)
            if not check_project:
                continue
            if child.id not in check_project_ids:
                check_project_ids.append(child.id)
                res['children'].append(child._get_brief_info(domain=domain, is_check_cms=is_check_cms,
                                                             check_project_ids=check_project_ids)[0])
        return res, domain, check_project_ids

    def _prepare_domain_for_list(self, filter_conditions=None):
        """

        @param filter_conditions:
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}

        domain = [('active', 'in', [True, False])]

        keyword = filter_conditions.get('keyword', False)
        if keyword:
            domain = expression.AND([domain, ['|', '|', '|',
                                              ('name', 'ilike', keyword),
                                              ('code', 'ilike', keyword),
                                              ('name_sap', 'ilike', keyword),
                                              ('fund_center', 'ilike', keyword),
                                              ]])
        level = filter_conditions.get('level', False)
        if level:
            domain = expression.AND([domain, [('level', '=', level)]])

        investor_id = filter_conditions.get('investor_id', False)
        if investor_id:
            search_investor = self.env['project.investor'].search([('id', '=', investor_id)], limit=1)
            if not search_investor:
                raise (_(f'Can Not Find Investor ID = {investor_id} In System!'))
            domain = expression.AND([domain, [('investor_id', '=', investor_id)]])

        if 'active' in filter_conditions:
            domain = expression.AND([domain, [('active', '=', filter_conditions.get('active'))]])

        type = filter_conditions.get('type', False)
        if type:
            domain = expression.AND([domain, [('type', '=', type)]])

        region = filter_conditions.get('region', False)
        if region:
            domain = expression.AND([domain, [('region', '=', region)]])

        check_cms = filter_conditions.get('check_cms', None)
        if check_cms is not None:
            domain = expression.AND([domain, [('check_cms', '=', check_cms)]])

        # fund_center = filter_conditions.get('fund_center', False)
        # if fund_center:
        #     domain = expression.AND([domain, [('fund_center', 'ilike', fund_center)]])

        if 'sync_sap' in filter_conditions:
            sync_sap = filter_conditions.get('sync_sap')
            if sync_sap:
                domain = expression.AND([domain, [('sync_sap', '=', 'sync')]])
            else:
                domain = expression.AND([domain, [('sync_sap', '=', 'not_sync')]])

        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        create_date = filter_conditions.get('create_date', False)
        if create_date:
            if len(create_date) == 1:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                domain = expression.AND([domain, [('create_date', '>=', from_date)]])
            elif len(create_date) == 2:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(create_date[1], '%Y-%m-%d') + relativedelta(days=1) - diff_tz
                if from_date > to_date:
                    raise ValidationError(_('To Date Must Occur After From Date!'))
                domain = expression.AND([domain, ['&',
                                                  ('create_date', '>=', from_date),
                                                  ('create_date', '<=', to_date),
                                                  ]])

        return domain

    def _prepare_project_vals(self, name, code, name_sap, parent_project, type, level, active, investor_id,
                              contractor_ids, region, fund_center, check_cms):
        """
            Return a dict of project values for creating
        """
        vals = {
            "name": name,
            "code": code,
            "name_sap": name_sap,
            "parent_id": parent_project,
            "level": level,
            "type": type,
            "investor_id": investor_id,
            "contractor_ids": [(6, 0, contractor_ids)] if contractor_ids else False,
            "region": region,
            "fund_center": fund_center,
            "check_cms": check_cms,
            "active": active,
            "sync_sap": 'not_sync',
            "last_sync_sap_time": datetime.now()
        }
        return vals

    def _prepare_project_history(self, datetime, description):
        return {
            'action_from': 'Hệ thống SAP' if self.create_uid.id in [1, 2, 4] else None,
            'action_date': datetime,
            'project_id': self.id,
            'description': description
        }

    def _check_rule_project_code(self, code, level):
        if level == 1:
            if len(code) != 4:
                raise ValidationError(_(f"Số ký tự của mã dự án cấp {level} phải bằng 4!"))
            if code[0] != 'G':
                raise ValidationError(_(f"Mã dự án cấp {level} phải có dạng G*"))
        elif level == 2:
            if len(code) != 4:
                raise ValidationError(_(f"Số ký tự của mã dự án cấp {level} phải bằng 4!"))
            if not code.isnumeric():
                raise ValidationError(_(f"Mã dự án cấp {level} phải đều bằng số!"))
        else:
            if len(code) != 8:
                raise ValidationError(_(f"Số ký tự của mã dự án cấp {level} phải bằng 8!"))
            format_code = ['G', 'XD', 'BD']
            check_code = False
            for rec in format_code:
                if code[0] == rec or code[:2] == rec:
                    check_code = True
                    break
            if not check_code:
                raise ValidationError(
                    _(f"Mã dự án cấp {level} phải bắt đầu bằng một trong những ký tự sau {format_code}"))

    def _check_data_update_project(self, project_id, data):
        vals = {}
        data_call_api_sap = {}

        project = self.env['project.management'].search(
            [('id', '=', project_id), '|', ('active', '=', True), ('active', '=', False)], limit=1)
        if not project:
            raise ValidationError(_(f'Can Not Find Project ID = {project_id} In System!'))
        data_call_api_sap.update(code=project.code)
        data_call_api_sap.update(level=project.level)

        data_call_api_sap.update(name=project.name)
        name = data.get('name', False)
        if name:
            vals.update(name=name)
            data_call_api_sap.update(name=name)

        data_call_api_sap.update(name_sap=project.name_sap)
        name_sap = data.get('name_sap', False)
        if name_sap:
            vals.update(name_sap=name_sap)
            data_call_api_sap.update(name_sap=name_sap)

        type = data.get('type', False)
        if type:
            vals.update(type=type)

        region = data.get('region', False)
        if region:
            vals.update(region=region)

        fund_center = data.get('fund_center', False)
        if fund_center:
            search_project = self.env['project.management'].search([('id', '!=', project_id),
                                                                    ('fund_center', '=', fund_center)], limit=1)
            if search_project:
                raise ValidationError(_('Fund center is available in system!'))
            vals.update(fund_center=fund_center)

        check_cms = data.get('check_cms', None)
        if check_cms is not None:
            vals.update(check_cms=check_cms)

        data_call_api_sap.update(active=project.active)
        if 'active' in data:
            vals.update(active=data['active'])
            data_call_api_sap.update(active=data['active'])

        data_call_api_sap.update(parent_id_code=project.parent_id.code)
        parent_id = data.get('parent_id', False)
        if parent_id:
            if parent_id == project.id:
                raise ValidationError(_('Dự án cấp trên không được trùng với dự án đang chỉnh sửa!'))
            parent_project = self.env['project.management'].search([('id', '=', parent_id)], limit=1)
            if not parent_project:
                raise ValidationError(_(f'Can Not Find Parent Project ID = {parent_id} In System!'))
            if project.parent_id.level != parent_project.level:
                raise ValidationError(_('Dự án cấp trên cũ và mới phải cùng cấp với nhau!'))
            vals.update(parent_id=parent_id)
            data_call_api_sap.update(parent_id_code=parent_project.code)

        data_call_api_sap.update(company_code=project.investor_id.company_code)
        data_call_api_sap.update(business_place_code=project.investor_id.business_place_code)
        investor_id = data.get('investor_id', False)
        if investor_id:
            search_investor = self.env['project.investor'].search([('id', '=', investor_id)], limit=1)
            if not search_investor:
                raise ValidationError(_(f'Can Not Find Investor ID = {investor_id} In System!'))
            vals.update(investor_id=investor_id)
            data_call_api_sap.update(company_code=search_investor.company_code)
            data_call_api_sap.update(business_place_code=search_investor.business_place_code)

        data_call_api_sap.update(contractor_code=None)
        if project.contractor_ids:
            contractor_code = self.env['project.investor'].search([('id', 'in', project.contractor_ids.ids)]).mapped(
                'company_code')
            data_call_api_sap.update(contractor_code=contractor_code)
        contractor_ids = data.get('contractor_ids', False)
        if contractor_ids:
            contractor_code = []
            for con_id in contractor_ids:
                search_contractor = self.env['project.investor'].search([('id', '=', con_id)], limit=1)
                if not search_contractor:
                    raise ValidationError(_(f'Can Not Find Investor ID = {con_id} In System!'))
                contractor_code.append(search_contractor.company_code)
            vals.update(contractor_ids=[(6, 0, contractor_ids)])
            data_call_api_sap.update(contractor_code=contractor_code)

        return vals, data_call_api_sap, project

    def call_api_sap_project(self, name, code, name_sap, level, active, action, parent_id_code=False,
                             company_code=False, business_place_code=False, contractor_code=None):
        url = self.env['ir.config_parameter'].sudo().get_param('sz_project_management.project_sap_url')
        user_name = self.env['ir.config_parameter'].sudo().get_param('sz_project_management.user_name')
        password = self.env['ir.config_parameter'].sudo().get_param('sz_project_management.password')
        auth = HTTPBasicAuth(username=user_name, password=password)

        project_active = ""
        if not active:
            project_active = "X"

        if level == 1:
            data = {
                "status": action,
                "Level1": {
                    "profitcenter": code,
                    "longtext": name
                }}
        elif level == 2:
            data = {
                "status": action,
                "Level2": {
                    "pcgroup": parent_id_code,
                    "profitcenter": code,
                    "longtext": name
                }}
        else:
            key_level = "Level" + str(level)
            contractorid = []
            if contractor_code is not None:
                for contrac in contractor_code:
                    contractorid.append({"contractorid": contrac})
            data = {
                "status": action,
                key_level: {
                    "profitcenter": code,
                    "name": name_sap,
                    "description": name,
                    "pcgroup": parent_id_code,
                    "businessplace": business_place_code,
                    "companycode": company_code,
                    "active": project_active,
                    "contractor": {
                        "Item": contractorid
                    }
                }}

        payload = json.dumps(data)
        headers = {
            'Content-Type': 'application/json',
        }

        response = requests.request("POST", url, headers=headers, data=payload, auth=auth, timeout=60)
        return response.json()

    def create_project(self, data):

        name = data.get('name', False)
        if not name:
            raise MissingError(_('Name is not null!'))
        code = data.get('code', False)
        if not code:
            raise MissingError(_('Code is not null!'))
        check_project_code = self.env['project.management'].search([('code', '=', code)], limit=1)
        if check_project_code:
            raise ValidationError(_('Project Code is available in system!'))
        name_sap = data.get('name_sap', False)
        if not name_sap:
            raise MissingError(_('Name SAP is not null!'))
        investor_id = data.get('investor_id', False)
        if not investor_id:
            raise MissingError(_('Investor is not null!'))
        region = data.get('region', False)
        if not region:
            raise MissingError(_('Region is not null!'))
        level = data.get('level', 1)
        if not (isinstance(level, int)):
            raise ValidationError(_('Level is must be integer!'))
        if level < 1:
            raise ValidationError(_('Level is must be greater than 0!'))

        active = data.get('active', None)
        if active is None:
            active = True
        project_type = data.get('type', False)
        parent_id = data.get('parent_id', False)
        contractor_ids = data.get('contractor_ids', False)
        fund_center = data.get('fund_center', False)
        check_cms = data.get('check_cms', False)

        parent_id_code = ''
        contractor_code = []

        if parent_id:
            parent_project = self.env['project.management'].search([('id', '=', parent_id)], limit=1)
            if not parent_project:
                raise ValidationError(_(f'Can Not Find Parent Project ID = {parent_id} In System!'))
            parent_id_code = parent_project.code

        search_investor = self.env['project.investor'].search([('id', '=', investor_id)], limit=1)
        if not search_investor:
            raise ValidationError(_(f'Can Not Find Investor ID = {investor_id} In System!'))
        company_code = search_investor.company_code
        business_place_code = search_investor.business_place_code

        if contractor_ids:
            for con_id in contractor_ids:
                search_contractor = self.env['project.investor'].search([('id', '=', con_id)], limit=1)
                if not search_contractor:
                    raise ValidationError(_(f'Can Not Find Investor ID = {con_id} In System!'))
                contractor_code.append(search_contractor.company_code)
        # else:
        #     if level >= 3:
        #         raise MissingError(_(f'When the project level is >= 3, contractor is required!'))

        if fund_center:
            search_project = self.env['project.management'].search([('fund_center', '=', fund_center)], limit=1)
            if search_project:
                raise ValidationError(_('Fund center is available in system!'))

        self._check_rule_project_code(code, level)

        action = 'I'
        call_api_sap = self.call_api_sap_project(name=name,
                                                 code=code,
                                                 name_sap=name_sap,
                                                 level=level,
                                                 active=active,
                                                 action=action,
                                                 parent_id_code=parent_id_code,
                                                 company_code=company_code,
                                                 business_place_code=business_place_code,
                                                 contractor_code=contractor_code)
        code_call_api_sap = call_api_sap.get('Code', False)
        message_call_api_sap = call_api_sap.get('Message', False)
        if code_call_api_sap == 'S':
            data = self._prepare_project_vals(name, code, name_sap, parent_id, project_type, level, active, investor_id,
                                              contractor_ids, region, fund_center, check_cms)
            create_project = self.env['project.management'].create(data)
            create_project.sync_sap = 'sync'
            self.env['bas.push.noti'].action_push_noti(action_type='create_project_management',
                                                       res_id=create_project.id,
                                                       )
            return _("Create Project Successful.")
        else:
            raise ValidationError(_(message_call_api_sap))

    def get_list_project(self, filter_conditions=None, limit=None, page=1, sort='create_date desc'):
        domain = self._prepare_domain_for_list(filter_conditions)
        if limit is not None:
            projects = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        else:
            projects = self.search(domain, order=sort)
        count = self.search_count(domain)
        return {
            'records': [pro._get_info() for pro in projects],
            'total_records': count
        }

    def get_detail_project(self):
        self.ensure_one()
        return self._get_info()

    def update_project(self, ids, data):
        action = 'U'
        active_many_records = False
        info_project_ids = []
        for rec in ids:
            vals, data_call_api_sap, project = self._check_data_update_project(rec, data)
            if len(data) == 1 and 'active' in data:
                active_many_records = True
                if project.level > 2:
                    call_api_sap = self.call_api_sap_project(name=data_call_api_sap["name"],
                                                             code=data_call_api_sap["code"],
                                                             name_sap=data_call_api_sap["name_sap"],
                                                             level=data_call_api_sap["level"],
                                                             active=data_call_api_sap["active"],
                                                             action=action,
                                                             parent_id_code=data_call_api_sap["parent_id_code"],
                                                             company_code=data_call_api_sap["company_code"],
                                                             business_place_code=data_call_api_sap[
                                                                 "business_place_code"],
                                                             contractor_code=data_call_api_sap["contractor_code"])
                    code_call_api_sap = call_api_sap.get('Code')
                    message_call_api_sap = call_api_sap.get('Message', False)
                    if code_call_api_sap == 'S':
                        vals.update(last_sync_sap_time=datetime.now())
                    else:
                        raise ValidationError(_(message_call_api_sap))
                project.write(vals)
                info_project = self.env['information.project.change.status.wizard'].create([{
                    'project_id': project.id,
                    'project_code': project.code,
                    'project_name': project.name,
                    'project_name_sap': project.name_sap,
                    'project_link': project.get_project_detail_url()
                }])
                info_project_ids.append(info_project.id)
            else:
                call_api_sap = self.call_api_sap_project(name=data_call_api_sap["name"],
                                                         code=data_call_api_sap["code"],
                                                         name_sap=data_call_api_sap["name_sap"],
                                                         level=data_call_api_sap["level"],
                                                         active=data_call_api_sap["active"],
                                                         action=action,
                                                         parent_id_code=data_call_api_sap["parent_id_code"],
                                                         company_code=data_call_api_sap["company_code"],
                                                         business_place_code=data_call_api_sap["business_place_code"],
                                                         contractor_code=data_call_api_sap["contractor_code"])
                code_call_api_sap = call_api_sap.get('Code')
                message_call_api_sap = call_api_sap.get('Message', False)
                if code_call_api_sap == 'S':
                    vals.update(last_sync_sap_time=datetime.now())
                    project.write(vals)
                    self.env['bas.push.noti'].action_push_noti(action_type='update_project_management',
                                                               res_id=project.id,
                                                               )
                else:
                    raise ValidationError(_(message_call_api_sap))
        if active_many_records:
            self.env['send.mail.noti.project.wizard'].create([{
                'project_ids': [(6, 0, ids)],
                'type_action': 'active' if data['active'] else 'inactive',
                'count_project': len(ids),
                'info_project_ids': [(6, 0, info_project_ids)]
            }])

        return _("Update Project Successful.")

    def delete_project(self, project_ids):
        for rec in project_ids:
            project = self.env['project.management'].search(
                [('id', '=', rec), '|', ('active', '=', True), ('active', '=', False)], limit=1)
            if not project:
                raise ValidationError(_(f'Can Not Find Project ID = {rec} In System!'))
            project.unlink()
        return _("Delete Projects Successful.")

    def get_all_project_group_by_parent(self, filter_conditions=None, limit=20, page=1, sort='level asc'):
        domain = self._prepare_domain_for_list(filter_conditions)

        is_check_cms = filter_conditions.get('is_check_cms', None)

        offset = limit * (page - 1)

        projects = self.search(domain, limit=limit, offset=offset, order=sort)
        count = self.search_count(domain)
        list_projects, total_records = self._group_tree_project(records=projects, total_records=count,
                                                                is_check_cms=is_check_cms, domain=domain)

        return_data = {
            'records': list_projects,
            'total_records': count,
        }

        return return_data

    def _group_tree_project(self, records, total_records, is_check_cms, domain):
        list_projects = []
        check_project_ids = []
        for rec in records:
            #
            # project_val, domain, check_project_ids = rec._get_brief_info(domain=domain,
            #                                                              is_check_cms=is_check_cms,
            #                                                              check_project_ids=check_project_ids)
            if rec.id in check_project_ids:
                total_records = total_records - 1
            else:
                project_val, domain, check_project_ids = rec._get_brief_info(domain=domain,
                                                                             is_check_cms=is_check_cms,
                                                                             check_project_ids=check_project_ids)
                list_projects.append(project_val)

        return list_projects, total_records

    def get_all_level_project(self):
        self.env.cr.execute("""
                        SELECT DISTINCT level
                        FROM project_management
                        ORDER BY level
                                              """)
        data_sql = self.env.cr.fetchall()
        return_data = []

        for data in data_sql:
            return_data.append({
                "id": data[0],
                "value": data[0]
            })

        return {
            'records': return_data,
            'total_records': len(return_data)
        }

    def _create_export_excel_file(self, data):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self.env['request.utils'].get_cell_format(workbook=workbook, font_name='Times New Roman',
                                                               normal_font_size=13)
        self._create_project_management_file(data, sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def _create_project_management_file(self, data, sheet, style_dict):
        sheet.set_column(1, 1, 15)
        sheet.set_column(2, 2, 50)
        sheet.set_column(3, 3, 50)
        sheet.set_column(4, 4, 50)
        sheet.set_column(5, 5, 15)
        sheet.set_column(6, 6, 20)
        sheet.set_column(7, 7, 35)
        sheet.set_column(8, 8, 25)
        sheet.set_column(9, 9, 50)
        sheet.set_column(10, 10, 20)
        sheet.set_column(11, 11, 25)
        sheet.set_column(12, 12, 25)
        sheet.set_column(13, 13, 25)
        sheet.set_column(14, 14, 30)
        sheet.set_column(15, 15, 30)

        sheet.set_row(1, 30)

        sheet.merge_range(1, 1, 1, 12, 'DANH MỤC DỰ ÁN', style_dict['eighteen_normal_header_center'])

        sheet.write(3, 1, 'Mã dự án', style_dict['table_header_center'])
        sheet.write(3, 2, 'Tên dự án', style_dict['table_header_center'])
        sheet.write(3, 3, 'Tên dự án trên SAP', style_dict['table_header_center'])
        sheet.write(3, 4, 'Dự án cấp trên', style_dict['table_header_center'])
        sheet.write(3, 5, 'Cấp dự án', style_dict['table_header_center'])
        sheet.write(3, 6, 'Loại dự án', style_dict['table_header_center'])
        sheet.write(3, 7, 'Chủ đầu tư', style_dict['table_header_center'])
        sheet.write(3, 8, 'Mã chi nhánh', style_dict['table_header_center'])
        sheet.write(3, 9, 'Tổng thầu', style_dict['table_header_center'])
        sheet.write(3, 10, 'Khu vực', style_dict['table_header_center'])
        sheet.write(3, 11, 'Fund Center', style_dict['table_header_center'])
        sheet.write(3, 12, 'Dùng cho trình hồ sơ', style_dict['table_header_center'])
        sheet.write(3, 13, 'Trạng thái đồng bộ', style_dict['table_header_center'])
        sheet.write(3, 14, 'Trạng thái hiệu lực', style_dict['table_header_center'])
        sheet.write(3, 15, 'Ngày tạo', style_dict['table_header_center'])

        row = 4
        col = 1

        for record in data:

            contractors_name = []
            type = ""
            parent_name = ""
            investor_name = ""
            business_place_code = ""
            if record['type']:
                type = record['type'].get('name', '')
            if record['parent_id']:
                parent_name = record['parent_id'].get('name', '')
            if record['investor_id']:
                investor_name = record['investor_id'].get('name', '')
                business_place_code = record['investor_id'].get('business_place_code', '')
            if record['contractor_ids']:
                for rec in record['contractor_ids']:
                    contractors_name.append(rec['name'])

            sheet.write(row, col, record['code'], style_dict['table_normal_left'])
            col = col + 1
            sheet.write(row, col, record['name'], style_dict['table_normal_left'])
            col = col + 1
            sheet.write(row, col, record['name_sap'], style_dict['table_normal_left'])
            col = col + 1
            sheet.write(row, col, parent_name, style_dict['table_normal_left'])
            col = col + 1
            sheet.write(row, col, str(record['level']), style_dict['table_normal_center'])
            col = col + 1
            sheet.write(row, col, type, style_dict['table_normal_center'])
            col = col + 1
            sheet.write(row, col, investor_name, style_dict['table_normal_left'])
            col = col + 1
            sheet.write(row, col, business_place_code, style_dict['table_normal_left'])
            col = col + 2
            sheet.write(row, col, record['region']['name'] if 'name' in record['region'] else '',
                        style_dict['table_normal_center'])
            col = col + 1
            sheet.write(row, col, record['fund_center'], style_dict['table_normal_left'])
            col = col + 1
            sheet.write(row, col, "x" if record['check_cms'] else '', style_dict['table_normal_center'])
            col = col + 1
            sheet.write(row, col, "Đã đồng bộ SAP" if record['sync_sap'] else "Chưa đồng bộ SAP",
                        style_dict['table_normal_center'])
            col = col + 1
            sheet.write(row, col, "Hiệu lực" if record['active'] else "Hết hiệu lực",
                        style_dict['table_normal_center'])
            col = col + 1
            sheet.write(row, col, common.convert_utc_to_local_datetime(record['create_date'], '%d/%m/%Y %H:%M'),
                        style_dict['table_normal_center'])

            if contractors_name:
                for contract in contractors_name:
                    sheet.write(row, 9, '', style_dict['table_normal_left'])
                    sheet.write(row, col - 6, contract, style_dict['table_normal_left'])
                    row = row + 1
            else:
                sheet.write(row, 9, '', style_dict['table_normal_left'])
                row = row + 1
            col = 1

    def export_excel_project(self, **kwargs):
        filter_condition = json.loads(kwargs.get('params', '{}')).get('filter_conditions', {})
        if not isinstance(filter_condition, dict):
            filter_condition = json.loads(filter_condition)
            if not isinstance(filter_condition, dict):
                filter_condition = {}
        domain = self._prepare_domain_for_list(filter_condition)
        data = []
        project = self.search(domain)
        for pro in project:
            data.append(pro._get_info())
        file = self._create_export_excel_file(data)
        file_name = "Danh sách dự án.xlsx"
        return file.read(), file_name

