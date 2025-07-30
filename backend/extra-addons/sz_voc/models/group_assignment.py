# Created by trananhdung on 13/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class VoAssessmentGroupAssignment(models.Model):
    _name = 'voc.ass_assignment'
    _description = 'Voc Ass Assignment'

    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'), required=True)
    group_ids = fields.Many2many(comodel_name='voc.ass_group', relation='voc_ass_group_assignment_rel',
                                 column1='assignment_id', column2='group_id', string=_('Assessment Groups'))
    group_detail_ids = fields.Many2many(comodel_name='voc.ass_group.detail',
                                        relation='voc_ass_group_detail_assignment_rel',
                                        column1='assignment_id', column2='group_detail_id',
                                        string=_('Assessment Groups'))
    # delegate_detail_id = fields.Many2one(comodel_name='voc.delegate.detail')
    employee_id = fields.Many2one(comodel_name='hr.employee', string=_('Delegate'), require=True)
    level = fields.Selection(selection=lambda self: self.env['voc.config'].delegate_levels,
                             string=_('Delegate Level'))
    response_department_id = fields.Many2one(comodel_name='hr.department',
                                             string=_('Response Department'),
                                             required=True)
    target_department_id = fields.Many2one(comodel_name='hr.department', string=_('Target Department', required=True))
    status = fields.Selection(selection=[('allow', _('Allowed')), ('deny', _('Denied'))],
                              string=_('Status'), required=True, default='allow')
    voters_id = fields.Many2one('voc.config_voters', string=_('Voters'))

    _sql_constraints = [
        ('department_employee_assignment_unique',
         'unique(period_id, employee_id, response_department_id, target_department_id)',
         _('You just config assignment for employee in department one times'))
    ]

    def _get_info(self):
        self.ensure_one()
        return {
            'id': self.id,
            'employee_id': self.employee_id.id,
            'response_department_id': {
                'id': self.response_department_id.id,
                'name': self.response_department_id.name,
                'code': self.response_department_id.code,
                'parent_name': self.response_department_id.parent_id.name,
                'parent_code': self.response_department_id.parent_id.code
            },
            'target_department_id': {
                'id': self.target_department_id.id,
                'name': self.target_department_id.name,
                'code': self.target_department_id.code,
                'parent_name': self.target_department_id.parent_id.name,
                'parent_code': self.target_department_id.parent_id.code
            },
            'period_id': {
                'id': self.period_id.id,
                'name': self.period_id.name,
                'code': self.period_id.code
            },
            'status': {'value': self.status,
                       'string': dict(self._fields['status']._description_selection(self.env))[self.status]}
        }

    def _prepare_assessment_detail_vals(self, assessment):
        """

        @return:
        """
        self.ensure_one()
        return {
            'name': _('Assessment for %s by %s from %s') %
                    (self.target_department_id.name, self.employee_id.name, self.response_department_id.name),
            'target_department_id': self.target_department_id.id,
            'assessment_id': assessment.id,
        }
