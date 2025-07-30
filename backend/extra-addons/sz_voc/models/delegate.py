# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError


class VocDelegate(models.Model):
    _name = 'voc.delegate'
    _description = 'Redis'

    name = fields.Char(string=_('Name'))
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'), required=True)
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'), required=True)
    detail_ids = fields.One2many(comodel_name='voc.delegate.detail', inverse_name='delegate_id', string=_('Details'))
    state = fields.Selection(selection=[('processing', _('Processing')),
                                        ('done', _('Done'))], string=_('Status'), default='processing')

    _sql_constraints = [
        ('period_delegate_department_unique',
         'unique(period_id, department_id)',
         _('Delegates for this department are already configured in another one'))
    ]

    def _get_published_model_action(self):
        published_model_action = super(VocDelegate, self)._get_published_model_action()
        published_model_action.extend([
            'create_delegate',
            'update_delegate',
            'get_list',
            'get_detail',
            'delete_delegate',
            'update_state'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocDelegate, self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_delegate': ['sz_voc.res_permissions_voc_manage_master_data'],
            'update_delegate': ['sz_voc.res_permissions_voc_manage_master_data'],
            'get_list': ['sz_voc.res_permissions_voc_manage_master_data'],
            'get_detail': ['sz_voc.res_permissions_voc_manage_master_data'],
            'delete_delegate': ['sz_voc.res_permissions_voc_manage_master_data'],
            'update_state': ['sz_voc.res_permissions_voc_manage_master_data']
        })
        return published_action_permissions

    def _prepare_delegate_detail_vals(self, employee, level):
        """

        @param employee: hr.employee()
        @return:
        """

        return {
            'delegate_id': self.id,
            'recommended_employee_id': employee.id,
            'confirmed_employee_id': employee.id,
            'position': 'N/A',
            'level': level
        }

    def button_generate_delegate_details(self):
        """

        @return:
        """
        return self._action_generate_delegate_details()

    def _action_generate_delegate_details(self):
        """

        @return:
        """
        for r in self:
            employees = r.department_id.member_ids
            delegate_detail_model = self.env['voc.delegate.detail']
            for emp in employees:
                if emp._is_important_delegate(r.department_id):
                    delegate_detail_model.create(r._prepare_delegate_detail_vals(emp, '1'))
                elif emp._is_delegate(r.department_id):
                    delegate_detail_model.create(r._prepare_delegate_detail_vals(emp, '2'))
                else:
                    continue

    def action_clear_delegate_details(self):
        """

        @return:
        """
        return self.detail_ids.unlink()

    def _check_valid_delegates(self):
        self.ensure_one()
        for delegate_detail in self.detail_ids:
            if delegate_detail.level == '1':
                return True
        else:
            raise ValidationError(_('You must config at least one important voter for department %s') % self.department_id.name)

    def _action_done(self):
        """

        @return:
        """
        if self.state == 'done':
            return
        self._check_valid_delegates()
        return self.write({'state': 'done'})

    def action_done(self):
        """

        @return:
        """
        for r in self:
            r._action_done()

    def create_delegate(self, values):
        delegate_vals = {}
        if 'name' in values:
            delegate_vals.update(name=values['name'])
        if not 'period_id' in values:
            raise MissingError('Chưa nhập thông tin kỳ đánh giá!')
        delegate_vals.update(period_id=values['period_id'])
        if not 'department_id' in values:
            raise MissingError('Chưa nhập thông tin đơn vị!')
        delegate_vals.update(department_id=values['department_id'])
        delegate = self.create(delegate_vals)
        if 'details' in values:
            for detail in values['details']:
                if not 'level' in detail:
                    raise MissingError('Chưa nhập thông tin cấp đại biểu!')
                if not 'confirmed_employee_id' in detail:
                    raise MissingError('Chưa nhập thông tin đại biểu được xác nhận!')
                employee = self.env['hr.employee'].search([('id', '=', detail['confirmed_employee_id'])])
                self.env['voc.delegate.detail'].create(delegate._prepare_delegate_detail_vals(employee, detail['level']))
        return delegate.id

    def get_list(self, filter_conditions=None, limit=20, page=1, sort='name'):
        vals_list = []
        domain = []
        if 'keyword' in filter_conditions:
            domain.append(('name', 'ilike', filter_conditions['keyword'].strip()))
        if 'department_id' in filter_conditions:
            if not self.env['hr.department'].search([('id', '=', filter_conditions['department_id'])]):
                raise MissingError(f"Phòng ban với ID {filter_conditions['department_id']} không tồn tại trong hệ thống")
            domain.append(('department_id', '=', filter_conditions['department_id']))
        if 'period_id' in filter_conditions:
            if not self.env['voc.ass_period'].search([('id', '=', filter_conditions['period_id'])]):
                raise MissingError(f"Kỳ đánh giá với ID {filter_conditions['period_id']} không tồn tại trong hệ thống")
            domain.append(('period_id', '=', filter_conditions['period_id']))
        delegates = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        total_records = self.search_count(domain)
        for delegate in delegates:
            detail_list = []
            for detail in delegate.detail_ids:
                detail_list.append({
                    'level': detail.level,
                    'voters': {
                        'id': detail.voters_id.id,
                        'name': detail.voters_id.name,
                        'level': detail.voters_id.level
                    },
                    'position': detail.position,
                    'recommended_employee': {
                        'id': detail.recommended_employee_id.id,
                        'name': detail.recommended_employee_id.name
                    },
                    'confirmed_employee': {
                        'id': detail.confirmed_employee_id.id,
                        'name': detail.confirmed_employee_id.name
                    }
                })
            vals_list.append({
                'id': delegate.id,
                'name': delegate.name,
                'state': delegate.state,
                'period': {
                    'id': delegate.period_id.id,
                    'name': delegate.period_id.name,
                    'code': delegate.period_id.code,
                    'sequence': delegate.period_id.sequence
                },
                'department': {
                    'id': delegate.department_id.id,
                    'name': delegate.department_id.name,
                    'code': delegate.department_id.code,
                    'name_short': delegate.department_id.name_short,
                    'parent_id': delegate.department_id.parent_id.id,
                    'org_level_4': delegate.department_id.org_level_4.id
                },
                'detail': detail_list
            })
        return {
            'records': vals_list,
            'total_records': total_records
        }

    def get_detail(self):
        self.ensure_one()
        detail_list=[]
        for detail in self.detail_ids:
            detail_list.append({
                'level': detail.level,
                'voters': {
                    'id': detail.voters_id.id,
                    'name': detail.voters_id.name,
                    'level': detail.voters_id.level
                },
                'position': detail.position,
                'recommended_employee': {
                    'id': detail.recommended_employee_id.id,
                    'name': detail.recommended_employee_id.name
                },
                'confirmed_employee': {
                    'id': detail.confirmed_employee_id.id,
                    'name': detail.confirmed_employee_id.name
                }
            })
        return {
            'id': self.id,
            'name': self.name,
            'state': self.state,
            'period': {
                'id': self.period_id.id,
                'name': self.period_id.name,
                'code': self.period_id.code,
                'sequence': self.period_id.sequence
            },
            'department': {
                'id': self.department_id.id,
                'name': self.department_id.name,
                'code': self.department_id.code,
                'name_short': self.department_id.name_short,
                'parent_id': self.department_id.parent_id.id,
                'org_level_4': self.department_id.org_level_4.id
            },
            'details': detail_list
        }

    def delete_delegate(self):
        self.ensure_one()
        if self.state != 'processing':
            raise MissingError('Chỉ được xóa đại biểu ở trạng thái đang cấu hình!')
        self.detail_ids.unlink()
        self.unlink()
        return True

    def update_delegate(self, values):
        self.ensure_one()
        if self.state != 'processing':
            raise MissingError('Chỉ được chính sửa đại biểu ở trạng thái đang cấu hình!')
        vals = {}
        if 'name' in values:
            vals.update(name=values['name'])
        if 'period_id' in values:
            vals.update(period_id=values['period_id'])
        if 'department_id' in values:
            vals.update(department_id=values['department_id'])
        if 'details' in values:
            self.detail_ids.unlink()
            for detail in values['details']:
                if not 'level' in detail:
                    raise MissingError('Chưa nhập thông tin cấp đại biểu!')
                if not 'confirmed_employee_id' in detail:
                    raise MissingError('Chưa nhập thông tin đại biểu được xác nhận!')
                employee = self.env['hr.employee'].search([('id', '=', detail['confirmed_employee_id'])])
                self.env['voc.delegate.detail'].create(self._prepare_delegate_detail_vals(employee, detail['level']))
        return self.write(vals)

    def update_state(self):
        self.ensure_one()
        return self.state == 'done'


class VocDelegateDetail(models.Model):
    _name = 'voc.delegate.detail'
    _description = 'Voc Delegate Detail'

    delegate_id = fields.Many2one(comodel_name='voc.delegate', string=_('Delegate'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', related='delegate_id.period_id',
                                store=True, readonly=True, string=_('Assessment Period'))
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'),
                                    related='delegate_id.department_id', store=True, readonly=True)
    level = fields.Selection(selection=lambda self: self.env['voc.config'].delegate_levels,
                             required=True, string=_('Level'))
    position = fields.Char(string=_('Position'))
    recommended_employee_id = fields.Many2one(comodel_name='hr.employee', string=_('Recommended Delegate'))
    confirmed_employee_id = fields.Many2one(comodel_name='hr.employee', string=_('Confirmed Delegate'), required=True)
    state = fields.Selection(selection=[('processing', _('Processing')),
                                        ('done', _('Done'))], string=_('Status'), related='delegate_id.state')
    voters_id = fields.Many2one('voc.config_voters', string=_('Voters'))

    _sql_constraints = [
        ('department_confirmed_employee_unique', 'unique(department_id, confirmed_employee_id, period_id)',
         _('You can only delegate a person for each department one times')),
        ('department_recommend_employee_unique', 'unique(department_id, recommended_employee_id, period_id)',
         _('You can only delegate a person for each department one times'))
    ]
