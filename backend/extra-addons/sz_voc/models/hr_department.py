# Created by trananhdung on 10/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError
from odoo.exceptions import AccessDenied


class HrDepartment(models.Model):
    _inherit = 'hr.department'

    code = fields.Char(string="Code")
    active_from = fields.Date(string=_('Active From'))
    voc_delegate_detail_ids = fields.One2many(comodel_name='voc.delegate.detail',
                                              string=_('VOC Delegates'),
                                              inverse_name='department_id')
    department_service_ids = fields.One2many(comodel_name='hr.department.service', inverse_name='department_id',
                                             string='Internal Services')

    def _get_published_model_action(self):
        published_model_action = super(HrDepartment, self)._get_published_model_action()
        published_model_action.extend([
            'get_subdepartment_tree'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(HrDepartment, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_subdepartment_tree': ['sz_voc.res_permissions_voc_assess_assessment']
        })
        return published_action_permissions

    def get_delegates_by_period(self, assessment_period):
        """

        @param assessment_period:
        @return: {employee_id: level, ...}
        """
        self.ensure_one()
        delegates = self.env['voc.delegate'].search([('period_id', '=', assessment_period.id),
                                                     ('department_id', '=', self.id),
                                                     ('state', '=', 'done')])
        return {delegate.confirmed_employee_id.user_id.id: delegate.level for delegate in delegates.detail_ids}

    def _get_child_detail(self, category_department_ids, disable_department_ids):
        """

        @param category_department_ids:
        @param available_department_ids:
        @return:
        """
        default = self.id in category_department_ids
        enable = self.id not in disable_department_ids
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'parent_name': self.parent_id.name,
            'parent_code': self.parent_id.code,
            'default': default,
            'enable': enable,
            'child_ids': [child._get_child_detail(category_department_ids,
                                                  disable_department_ids) for child in self.child_ids]
        }

    def get_subdepartment_tree(self, department_id=None, category_id=None, period_id=None):
        """
            payload: {
                "login": string,
                "params": {
                     "department_id": int
                }
            }

            response: [{
                 "id": int,
                 "name": string,
                 "code": string
                 "child_ids": [{id, name, code, child_ids}]
            }]
        """

        if category_id is not None:
            category = self.env['voc.ass_category'].search([('id', '=', category_id)])
            if not category.id:
                raise MissingError(_('Category with ID %s not found in system!') % category_id)
            # department = category.org_department_id
            department = self.env['hr.department']
            period = category.period_id
        else:
            category = self.env['voc.ass_category']

            if not period_id:
                raise ValidationError(_('Cannot detect current period, please passing category or period to API params'))
            period = self.env['voc.ass_period'].search([('id', '=', period_id)])
            if not period.id:
                raise MissingError(_('Period with ID %s not found in system') % period_id)

            if department_id is not None:
                department = self.env['hr.department'].search([('id', '=', department_id)])
                if not department.id:
                    raise MissingError(_('Department with ID %s not found in system!') % department_id)
            else:
                department = self.env['hr.department']

        category_department_ids = self.env['voc.ass_category.detail'].search([
            ('period_id', '=', period.id),
            ('category_id', '=', category.id),
            ('status_adjusted', '=', '1')
        ]).mapped('department_id').ids

        disable_department_ids = self.env['voc.ass_category.detail'].search([
            ('period_id', '=', period.id),
            ('status_adjusted', '!=', '1')
        ]).mapped('department_id').ids

        childs = self.env['hr.department'].search([('parent_id', '=', department.id)])
        return [child._get_child_detail(category_department_ids, disable_department_ids) for child in childs]
