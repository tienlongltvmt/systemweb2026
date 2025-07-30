# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
import json


class RequestGroup(models.Model):
    _name = 'request.group'
    _description = _('Request Group')

    name = fields.Char(string='Tên loại hồ sơ', required=True)
    code = fields.Char(string='Mã loại hồ sơ', required=True)
    impact = fields.Selection(
        [
            ('1', _('Usually')),
            ('2', _('Important')),
            ('3', _('Extremely Important'))
        ], string=_('Mức độ quan trọng'))
    urgency = fields.Selection(
        [
            ('1', _('Normal')),
            ('2', _('Emergency'))
        ], string=_('Mức độ ưu tiên'))

    generic_service_ids = fields.Many2many('generic.service', 'request_group_service_rel', 'request_group_id',
                                           'service_id', string=_('Nhóm chức năng'))
    request_type_ids = fields.Many2many('request.type', 'request_group_request_type_rel', 'request_group_id', 'type_id',
                                        string=_('Chủ đề'))
    author_department_ids = fields.Many2many('hr.department', 'request_group_author_department_rel', 'request_group_id',
                                      'author_department_id', string=_('Đơn vị trình'))
    assign_department_ids = fields.Many2many('hr.department', 'request_group_assign_department_rel', 'request_group_id',
                                      'assign_department_id', string=_('Đơn vị nhận'))

    _sql_constraints = [
        ('code_uniq', 'unique(code)', 'The Code must be unique !')
    ]
    active = fields.Boolean(string='Trạng thái', default=True)
    create_uid = fields.Many2one(comodel_name='res.users', string='Người tạo')
    create_date = fields.Datetime(string='Ngày tạo')

    def _get_published_model_action(self):
        published_model_action = super(RequestGroup, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_request_group',
            'get_detail_request_group',
            'create_request_group',
            'update_request_group',
            'update_active'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestGroup, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_request_group': ['sz_request_tracking_profile.res_permissions_manage_request_group',
                                       'sz_request_tracking_profile.res_permissions_manage_list_request_tracking'
                                       ],
            'get_detail_request_group': ['sz_request_tracking_profile.res_permissions_manage_request_group'
                                         ],
            'create_request_group': ['sz_request_tracking_profile.res_permissions_manage_request_group'
                                     ],
            'update_request_group': ['sz_request_tracking_profile.res_permissions_manage_request_group'
                                     ],
            'update_active': ['sz_request_tracking_profile.res_permissions_manage_request_group'
                              ],
        })
        return published_action_permissions

    def _get_info(self):
        service_list = []
        type_list = []
        author_department_list = []
        assign_department_list = []
        impact = None
        urgency = None

        if self.impact:
            impact = {
                "name": dict(self._fields['impact']._description_selection(self.env))[self.impact],
                "code": self.impact
            }

        if self.urgency:
            urgency = {
                "name": dict(self._fields['urgency']._description_selection(self.env))[self.urgency],
                "code": self.urgency
            }

        for service in self.generic_service_ids:
            service_list.append({
                'id': service.id,
                'name': service.name,
                'code': service.code
            })
        for type in self.request_type_ids:
            type_service_list = []
            for service in type.service_ids:
                type_service_list.append({
                    'id': service.id,
                    'code': service.code,
                    'name': service.name
                })
            type_list.append({
                'id': type.id,
                'name': type.name,
                'code': type.code,
                'service_ids': type_service_list[0] if type_service_list else None
            })
        for au_department in self.author_department_ids:
            author_department_list.append({
                'id': au_department.id,
                'name': au_department.name,
                'code': au_department.code,
                'complete_name_org_4': au_department.complete_name_org_4
            })
        for as_department in self.assign_department_ids:
            assign_department_list.append({
                'id': as_department.id,
                'name': as_department.name,
                'code': as_department.code,
                'complete_name_org_4': as_department.complete_name_org_4
            })
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'create_date': self.create_date,
            'active': self.active,
            'create_uid': {
                'id': self.create_uid.id,
                'name': self.create_uid.name,
                'login': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url()
            },
            'service': service_list,
            'type': type_list,
            'author_department_ids': author_department_list,
            'assign_department_ids': assign_department_list,
            'impact': impact,
            'urgency': urgency
        }

    def _get_domain_for_request_group(self, filter_conditions):
        domain = []
        if 'keyword' in filter_conditions:
            domain.extend(['|', ('code', 'ilike', filter_conditions['keyword'].strip()),
                           ('name', 'ilike', filter_conditions['keyword'].strip())])
        if 'active' in filter_conditions:
            if filter_conditions['active'] is True:
                domain.append(('active', '=', True))
            elif filter_conditions['active'] is False:
                domain.append(('active', '=', False))
        else:
            domain.append(('active', 'in', [True, False]))
        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        create_date = filter_conditions.get('create_date', False)
        if create_date:
            if len(create_date) == 1:
                from_date = datetime.strptime(create_date[0], "%Y-%m-%d") - diff_tz
                to_date = from_date + relativedelta(days=1)
                domain.extend(['&', ('create_date', '>=', from_date), ('create_date', '<=', to_date)])
            elif len(create_date) == 2:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(create_date[1], '%Y-%m-%d') + relativedelta(days=1) - diff_tz
                if from_date > to_date:
                    raise ValidationError(_('To Date Must Occur After From Date!'))
                domain.extend(['&', ('create_date', '>=', from_date), ('create_date', '<=', to_date)])
        return domain

    def _get_values_for_create_update(self, values, action_type):
        vals = {}
        if 'name' in values:
            vals.update(name=values['name'])
        if 'code' in values:
            if (action_type == 'create' and self.search(
                    [('code', '=', values['code']), ('active', 'in', [True, False])])) or (
                    action_type == 'update' and self.search(
                    [('code', '=', values['code']), ('id', '!=', self.id), ('active', 'in', [True, False])])):
                raise ValidationError('Mã loại hồ sơ đã tồn tại!')
            vals.update(code=values['code'])
        if 'impact' in values:
            vals.update(impact=values['impact'])
        if 'urgency' in values:
            vals.update(urgency=values['urgency'])
        if 'active' in values and action_type == 'update':
            vals.update(active=values['active'])
        if 'author_department_ids' in values:
            for au_department_id in values['author_department_ids']:
                if not self.env['hr.department'].search([('id', '=', au_department_id)]):
                    raise MissingError(f"Không tồn tại phòng ban với ID {au_department_id}")
            vals.update(author_department_ids=[(6, 0, values['author_department_ids'])])
        if 'assign_department_ids' in values:
            for as_department_id in values['assign_department_ids']:
                if not self.env['hr.department'].search([('id', '=', as_department_id)]):
                    raise MissingError(f"Không tồn tại phòng ban với ID {as_department_id}")
            vals.update(assign_department_ids=[(6, 0, values['assign_department_ids'])])
        if 'generic_service_ids' in values:
            for generic_service_id in values['generic_service_ids']:
                if not self.env['generic.service'].search([('id', '=', generic_service_id)]):
                    raise MissingError(f"Không tồn tại nhóm chức năng với ID {generic_service_id}")
            vals.update(generic_service_ids=[(6, 0, values['generic_service_ids'])])
        if 'request_type_ids' in values:
            for request_type_id in values['request_type_ids']:
                if not self.env['request.type'].search([('id', '=', request_type_id)]):
                    raise MissingError(f"Không tồn tại loại công việc với ID {request_type_id}")
            vals.update(request_type_ids=[(6, 0, values['request_type_ids'])])
        return vals

    def get_list_request_group(self, filter_conditions, limit=20, page=1, sort='create_date desc'):
        if not isinstance(filter_conditions, dict):
            filter_conditions = {}
        domain = self._get_domain_for_request_group(filter_conditions)
        request_group = self.search(domain, limit=limit, order=sort, offset=limit * (page - 1))
        total_record = self.search_count(domain)
        list_request_group = []
        for rec in request_group:
            list_request_group.append(rec._get_info())
        return {
            'records': list_request_group,
            'total_record': total_record
        }

    def get_detail_request_group(self):
        self.ensure_one()
        return self._get_info()

    def create_request_group(self, values):
        vals = self._get_values_for_create_update(values, 'create')
        if vals:
            self.create(vals)
            return {'message': 'Tạo mới thành công'}

    def update_request_group(self, values):
        self.ensure_one()
        vals = self._get_values_for_create_update(values, 'update')
        if vals:
            self.write(vals)
            return {'message': 'Cập nhật thành công'}

    def update_active(self, values):
        if 'id' in values and 'active' in values:
            for profile_id in values['id']:
                self.search([('id', '=', profile_id), ('active', 'in', [True, False])]).write(
                    {'active': values['active']})
        return {'message': 'Cập nhật thành công'}

    # Function xu ly mail + noti
    def get_request_group_detail_url(self, base_url=False):
        """

        @return:
        """
        if base_url:
            return f'configmasterdata/request-group/{self.id}'
        frontend_url = self.env['ir.config_parameter'].get_param('web.base.fe_url')
        return f'{frontend_url}/configmasterdata/request-group/{self.id}'
