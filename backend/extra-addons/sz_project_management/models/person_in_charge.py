from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from datetime import datetime, timedelta
from odoo.osv import expression
from dateutil.relativedelta import relativedelta

import json


class PersonInCharge(models.Model):
    _name = 'person.in.charge'
    _description = _('Person In Charge')

    name = fields.Char(string='Tên người phụ trách')
    user_id = fields.Many2one('res.users', string = 'Người Phụ trách')
    email = fields.Char(string='Email')
    active = fields.Boolean(string='Trạng thái', default=True)

    def _get_published_model_action(self):
        published_model_action = super(PersonInCharge, self)._get_published_model_action()
        published_model_action.extend([
            'create_person_in_charge',
            'update_person_in_charge',
            'get_list_person_in_charge',
            'get_detail_person_in_charge',
            'update_active',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(PersonInCharge, self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_person_in_charge': ['sz_project_management.res_permissions_project_manage_project'],
            'update_person_in_charge': ['sz_project_management.res_permissions_project_manage_project'],
            'get_list_person_in_charge': ['sz_project_management.res_permissions_project_manage_project'],
            'get_detail_person_in_charge': ['sz_project_management.res_permissions_project_manage_project'],
            'update_active': ['sz_project_management.res_permissions_project_manage_project']
        })
        return published_action_permissions

    def _get_info(self):
        return {
            'id': self.id,
            'user': {
                "id": self.user_id.id,
                "name": self.user_id.name,
                "email": self.user_id.partner_id.email or None,
                "login": self.user_id.login,
                "avatar": self.user_id.get_avatar_url() or None
            },
            'email': self.email or None,
            'create_date': self.create_date,
            'active': self.active
        }

    def _get_domain(self, filter_conditions):
        domain = []
        if 'keyword' in filter_conditions:
            user_ids = self.env['res.users'].search([('name', 'ilike', filter_conditions['keyword'].strip())]).ids
            domain.extend(['|', ('user_id', 'in', user_ids), ('email', 'ilike', filter_conditions['keyword'].strip())])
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

    def get_list_person_in_charge(self, filter_conditions=None, limit=20, page=1, sort='create_date desc'):
        domain = self._get_domain(filter_conditions)
        person_in_charges = self.search(domain, limit=limit, offset=limit * (page-1), order=sort)
        count = self.search_count(domain)
        records = []
        for person_in_charge in person_in_charges:
            records.append(person_in_charge._get_info())
        return {
            'records': records,
            'total_record': count
        }

    def get_detail_person_in_charge(self):
        self.ensure_one()
        if not self.search([('id', '=', self.id), ('active', 'in', [True, False])]):
            raise MissingError(f"Người phụ trách với ID {self.id} không tồn tại trong hệ thống!")
        return self._get_info()

    def create_person_in_charge(self, data):
        vals = {}
        if not 'user_id' in data:
            raise MissingError('Chọn người phụ trách!')
        vals.update({'user_id': data['user_id']})
        if 'email' in data:
            vals.update({'email': data['email']})
        if not self.env['res.users'].search([('id', '=', data['user_id']), ('partner_id.email', '=', data['email'])]):
            raise MissingError(f"Sai thông tin email cho User ID {data['user_id']}!")
        if self.search([('user_id', '=', data['user_id']), ('active', '=', True)]):
            raise ValidationError('Người phụ trách đã tồn tại!')
        create = self.create(vals)
        if create:
            return 'Tạo mới người phụ trách thành công!'

    def update_person_in_charge(self, data):
        self.ensure_one()
        vals = {}
        # if not self.search([('id', '=', self.id), ('active', 'in', [True, False])]):
        #     raise MissingError(f"Người phụ trách với ID {self.id} không tồn tại trong hệ thống!")

        if 'user_id' in data:
            vals.update({'user_id': data['user_id']})

        if 'user_id' in data and not 'email' in data:
            raise MissingError('Chưa nhập thông tin email!')
        vals.update({'email': data['email']})

        if self.search([('id', '!=', self.id), ('user_id', '=', data['user_id']), ('active', 'in', [True, False])]):
            raise MissingError(f"Đã tồn tại Người phụ trách với ID {self.id} trong hệ thống!")

        if not self.env['res.users'].search([('id', '=', data['user_id']), ('partner_id.email', '=', data['email'])]):
            raise MissingError(f"Sai thông tin email cho User ID {data['user_id']}!")

        if 'active' in data:
            vals.update({'active': data['active']})

        return self.write(vals)

    def update_active(self, datas):
        if not 'active' in datas:
            raise MissingError('Chưa nhập thông tin active!')
        if not 'id' in datas:
            raise MissingError('Chưa nhập thông tin id!')
        for user_id in datas['id']:
            if not isinstance(user_id, int):
                raise MissingError('Sai kiểu dữ liệu id!')
            record = self.search([('id', '=', user_id), ('active', 'in', [True, False])])
            if not record:
                raise ValidationError(f"Người phụ trách với ID {user_id} không tồn tại trong hệ thống!")
            record.write({'active': datas['active']})
        return True

