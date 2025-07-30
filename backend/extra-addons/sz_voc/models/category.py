# Created by trananhdung on 06/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _
from odoo.exceptions import ValidationError, MissingError
from dateutil.relativedelta import relativedelta
from odoo.osv import expression
from datetime import date, datetime, timedelta


class VocCategory(models.Model):
    """
    Lớp đánh giá
    """
    _name = 'voc.ass_category'
    _description = _('Assessment Category')

    name = fields.Char(string=_('Name'), required=True)
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'), required=True)
    category_type = fields.Selection(selection=lambda self: self.env['voc.config'].category_types,
                                     required=True, string=_('Category Type'))
    org_department_id = fields.Many2one(comodel_name='hr.department', string=_('Parent Department'))
    org_department_ids = fields.Many2many(comodel_name='hr.department', string=_('Parent Department'))
    org_id = fields.Char(string=_('Org ID'), related='org_department_id.code')
    org_level = fields.Integer(string=_('Org Level'))
    active_month = fields.Integer(string=_('Active Month(s)'))
    locked = fields.Boolean(string=_('Locked'), default=False)
    detail_ids = fields.One2many(comodel_name='voc.ass_category.detail', inverse_name='category_id')

    def _get_published_model_action(self):
        published_model_action = super(VocCategory, self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
            'create_assessment_category',
            'update_category',
            'get_detail',
            'delete_assessment_category'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocCategory, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['sz_voc.res_permissions_voc_manage_master_data'],
            'create_assessment_category': ['sz_voc.res_permissions_voc_manage_master_data'],
            'update_category': ['sz_voc.res_permissions_voc_manage_master_data'],
            'get_detail': ['sz_voc.res_permissions_voc_manage_master_data'],
            'delete_assessment_category': ['sz_voc.res_permissions_voc_manage_master_data'],
        })
        return published_action_permissions

    def _prepare_category_detail_vals(self, department, valid_from_date):
        """

        @param department:
        @param valid_from_date: date()
        @return:
        """
        if department.active_from and department.active_from <= valid_from_date:
            if department.active_to:
                if department.active_to >= date.today():
                    status = "1"
                else:
                    status = "0"
            else:
                status = "1"
        else:
            status = "0"

        return {
            "period_id": self.period_id.id,
            'category_id': self.id,
            'department_id': department.id,
            'status': status,
            'status_adjusted': status
        }

    def _check_permission_generate_details(self):
        """

        @return:
        """
        if self.period_id.state != 'setting':
            raise ValidationError(_('This period is not in setting up times!'))
        if self.locked:
            raise ValidationError(_('This Category is locked and cannot be modified!'))

    def button_generate_details(self):
        """
        TODO: Implement function to generate category details
        @return:
        """
        self.ensure_one()
        self._check_permission_generate_details()
        self.detail_ids.unlink()
        departments = []
        valid_from_date = fields.Date.context_today(self) - relativedelta(months=self.active_month)
        category_detail_model = self.env['voc.ass_category.detail']
        detail_vals = []
        for org_department_id in self.org_department_ids:
            if self.org_level == 4:
                if org_department_id.org_level >= 4:
                    departments = departments
                elif org_department_id.org_level == 3:
                    departments.extend(org_department_id.child_ids)
                elif org_department_id.org_level == 2:
                    for i in org_department_id.child_ids:
                        departments.extend(i.child_ids)
                elif org_department_id.org_level == 1:
                    for i in org_department_id.child_ids:
                        for j in i.child_ids:
                            departments.extend(j.child_ids)
            elif self.org_level == 5:
                if org_department_id.org_level >= 5:
                    departments = departments
                elif org_department_id.org_level == 4:
                    departments.extend(org_department_id.child_ids)
                elif org_department_id.org_level == 3:
                    for i in org_department_id.child_ids:
                        departments.extend(i.child_ids)
                elif org_department_id.org_level == 2:
                    for i in org_department_id.child_ids:
                        for j in i.child_ids:
                            departments.extend(j.child_ids)
                elif org_department_id.org_level == 1:
                    for i in org_department_id.child_ids:
                        for j in i.child_ids:
                            for k in j.child_ids:
                                departments.extend(k.child_ids)
            elif self.org_level == 6:
                if org_department_id.org_level >= 6:
                    departments = []
                elif org_department_id.org_level == 5:
                    departments = org_department_id.child_ids
                elif org_department_id.org_level == 4:
                    for i in org_department_id.child_ids:
                        departments.extend(i.child_ids)
                elif org_department_id.org_level == 3:
                    for i in org_department_id.child_ids:
                        for j in i.child_ids:
                            departments.extend(j.child_ids)
                elif org_department_id.org_level == 2:
                    for i in org_department_id.child_ids:
                        for j in i.child_ids:
                            for k in j.child_ids:
                                departments.extend(k.child_ids)
                elif org_department_id.org_level == 1:
                    for i in org_department_id.child_ids:
                        for j in i.child_ids:
                            for k in j.child_ids:
                                for l in k.child_ids:
                                    departments.extend(l.child_ids)
        for department in departments:
            detail_vals.append(self._prepare_category_detail_vals(department, valid_from_date))
        return category_detail_model.create(detail_vals)

    def action_lock(self):
        """

        @return:
        """
        return self.write({'locked': True})

    def action_unlock(self):
        """

        @return:
        """
        return self.write({'locked': False})

    def _get_general_info(self):
        """

        @return:
        """
        self.ensure_one()

        org_department_ids = []
        if self.org_department_ids:
            for depart in self.org_department_ids:
                org_department_ids.append({
                    "id": depart.id,
                    "name": depart.name,
                    "code": depart.code,
                    "parent_name": depart.parent_id.name,
                    "parent_code": depart.parent_id.code
                })
        return {
            'id': self.id,
            'name': self.name,
            'org_department_id': {
                'id': self.org_department_id.id,
                'name': self.org_department_id.name,
                'code': self.org_department_id.code,
                'parent_name': self.org_department_id.parent_id.name,
                'parent_code': self.org_department_id.parent_id.code
            },
            'category_type': {
                "id": self.category_type,
                "name": self._get_selection_field_string('category_type', self.category_type)
            },
            'locked': self.locked,
            'org_level': self.org_level,
            'org_department_ids': org_department_ids,
            'period_id': {
                'id': self.period_id.id,
                'name': self.period_id.name,
                'code': self.period_id.code
            },
            'active_month': self.active_month
        }

    def _prepare_domain_for_list(self, filter_conditions=None):
        """

        @param filter_conditions:
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}

        domain = []

        period_id = filter_conditions.get('period_id')
        if period_id:
            domain = expression.AND([domain, [('period_id', '=', period_id)]])

        keyword = filter_conditions.get('keyword')
        if keyword:
            domain = expression.AND((domain, [('name', 'ilike', keyword)]))

        category_type = filter_conditions.get('category_type')
        if category_type:
            domain = expression.AND((domain, [('category_type', '=', category_type)]))

        active_month = filter_conditions.get('active_month')
        if active_month:
            domain = expression.AND((domain, [('active_month', '=', int(active_month))]))

        org_level = filter_conditions.get('org_level')
        if org_level:
            domain = expression.AND((domain, [('org_level', '=', int(org_level))]))

        org_department_id = filter_conditions.get('org_department_id')
        if org_department_id:
            domain = expression.AND((domain, [('org_department_ids', 'child_of', org_department_id)]))

        return domain

    def get_list(self, filter_conditions=None, limit=20, page=1, sort='name'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """

        domain = self._prepare_domain_for_list(filter_conditions)

        categories = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)
        return {
            'records': [cate._get_general_info() for cate in categories],
            'total_records': count
        }

    def create_assessment_category(self, data):
        """
        @param data:
        @return:
        """
        if not len(data):
            raise MissingError(_("Data Input Is Not Enough To Create Assessment Category!"))

        name = data.get('name', False)
        if not name:
            raise MissingError(_("Name Category Is Blank!"))

        period_id = data.get('period_id', False)
        search_period = self.env['voc.ass_period'].search([('id', '=', period_id)], limit=1)
        if not search_period:
            raise ValidationError(_('Can Not Find Period In System!'))

        category_type = data.get('category_type', False)
        if not category_type:
            raise MissingError(_("Category Type Is Blank!"))

        org_level = data.get('org_level', False)
        if org_level:
            if not isinstance(org_level, int):
                raise ValidationError(_('Org Level must be integer!'))
        else:
            raise MissingError(_("Org Level Is Blank!"))

        active_month = data.get('active_month', False)
        if active_month:
            if not isinstance(active_month, int):
                raise ValidationError(_('Period Sequence must be integer!'))
        else:
            raise MissingError(_("Active Month Is Blank!"))

        org_department_ids = data.get('org_department_ids', False)
        if not org_department_ids:
            raise MissingError(_("Org Department IDs Is Blank!"))
        for depart_id in org_department_ids:
            search_depart = self.env['hr.department'].search([('id', '=', depart_id)], limit=1)
            if not search_depart:
                raise ValidationError(_(f"Can Not Find Department ID {depart_id} In System!"))

        create_ass_category = self.env['voc.ass_category'].create({
            'name': name,
            'period_id': period_id,
            'category_type': str(category_type),
            'org_level': org_level,
            'active_month': active_month,
            'org_department_ids': [(6, 0, org_department_ids)]
        })

        create_ass_category.button_generate_details()

        return create_ass_category.id

    def update_category(self, data):
        self.ensure_one()
        vals = {}
        if 'name' in data:
            vals.update(name=data['name'])
        if 'category_type' in data:
            vals.update(category_type=data['category_type'])
        if 'org_level' in data:
            vals.update(org_level=data['org_level'])
        if 'active_month' in data:
            vals.update(active_month=data['active_month'])
        if 'period_id' in data:
            if not self.env['voc.ass_period'].search([('id', '=', data['period_id'])]):
                raise MissingError(f"Không tồn tại kỳ đánh giá với ID {data['period_id']}!")
            vals.update(period_id=data['period_id'])
        self.detail_ids.unlink()
        if 'detail_ids' in data:
            for detail_id in data['detail_ids']:
                if not self.env['hr.department'].search([('id', '=', detail_id['department_id'])]):
                    raise MissingError(f"Không tồn tại phòng ban với ID {detail_id['department_id']}!")
                self.env['voc.ass_category.detail'].create({
                    'category_id': self.id,
                    'department_id': detail_id['department_id'],
                    'status': detail_id['status'],
                    'status_adjusted': detail_id['status_adjusted']
                })
        return self.write(vals)

    def get_detail(self):
        self.ensure_one()
        detail_list = []
        org_department_list = []
        for detail_id in self.detail_ids:
            status = False
            status_adjusted = False
            if detail_id.status == '1':
                status = True
            if detail_id.status_adjusted == '1':
                status_adjusted = True
            detail_list.append({
                'department': {
                    'id': detail_id.department_id.id,
                    'name': detail_id.department_id.name,
                    'code': detail_id.department_id.code
                },
                'status': status,
                'status_adjusted': status_adjusted
            })

        for org_department_id in self.org_department_ids:
            org_department_list.append({
                'id': org_department_id.id,
                'name': org_department_id.name,
                'code': org_department_id.code
            })

        return {
            'name': self.name,
            'period': {
                'id': self.period_id.id,
                'name': self.period_id.name,
                'code': self.period_id.code
            },
            'locked': self.locked,
            'category_type': {
                "id": self.category_type,
                "name": self._get_selection_field_string('category_type', self.category_type)
            },
            'org_department_ids': org_department_list,
            'org_id': self.org_id,
            'org_level': self.org_level,
            'active_month': self.active_month,
            'detail_ids': detail_list
        }

    def delete_assessment_category(self, category_ids):
        if not len(category_ids):
            raise MissingError(_("Category IDs Is Blank!"))

        for cate_id in category_ids:
            ass_category = self.env['voc.ass_category'].search([('id', '=', cate_id)], limit=1)
            if not ass_category:
                raise ValidationError(_(f"Can Not Find Category ID = {cate_id} In System."))
            ass_category.detail_ids.unlink()
            ass_category.unlink()

        return True


class VocCategoryDetail(models.Model):
    _name = 'voc.ass_category.detail'
    _description = 'Voc Ass Category Detail'

    category_id = fields.Many2one(comodel_name='voc.ass_category', string=_('Assessment Category'), required=True)
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'),
                                related='category_id.period_id', store=True, readonly=True)
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'), required=True)
    department_name = fields.Char(string=_('Department Name'), related='department_id.name')
    department_code = fields.Char(string=_('Department Code'), related='department_id.code')
    status = fields.Selection(selection=[('1', _('Eligible')),
                                         ('0', _('Non-eligible'))],
                              string=_('Status'))
    status_adjusted = fields.Selection(selection=[('1', _('Eligible')),
                                                  ('0', _('Non-eligible'))],
                                       string=_('Adjusted Status'), required=True)
