# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError
from odoo.tools import float_is_zero
from odoo.osv import expression


class VocAssessmentHdr(models.Model):
    _name = 'voc.assessment.hdr'
    _description = 'Voc Assessment Hdr'
    _order = 'id desc'

    name = fields.Char(string=_('Name'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'), required=True)
    period_name = fields.Char(related='period_id.name', store=True)
    target_department_id = fields.Many2one(comodel_name='hr.department',
                                           string=_('Target Department'), required=True)
    target_department_name = fields.Char(related='target_department_id.name', store=True)
    response_department_id = fields.Many2one(comodel_name='hr.department',
                                             string=_('Response Department'), required=True)
    response_department_name = fields.Char(related='response_department_id.name', store=True)
    score_quality = fields.Float(string=_('Quality'), compute='_compute_score', store=True, digits=(10, 10))
    score_performance = fields.Float(string=_('Performance'), digits=(10, 10))
    score_attitude = fields.Float(string=_('Attitude'), digits=(10, 10))
    score_total = fields.Float(string=_('Total'), digits=(10, 10))
    score_average = fields.Float(string=_('Average'), digits=(10, 10))
    good_request_type_codes = fields.Char(string=_('Good Request Types Codes'))
    bad_request_type_codes = fields.Char(string=_('Bad Request Types Codes'))
    good_service_ids = fields.Many2many(comodel_name='hr.department.service',
                                        relation='assessment_hdr_good_department_service_rel',
                                        column1='assessment_hdr_id', column2='service_id',
                                        string='Good Department Services')
    bad_service_ids = fields.Many2many(comodel_name='hr.department.service',
                                       relation='assessment_hdr_bad_department_service_rel',
                                       column1='assessment_hdr_id', column2='service_id',
                                       string='Bad Department Services')
    assessment_detail_ids = fields.One2many(comodel_name='voc.assessment.detail', inverse_name='assessment_hdr_id',
                                            string=_('Assessment HDR'))
    computed = fields.Boolean(default=False)
    assessment_hdr_type = fields.Selection(selection=lambda self: self.env['voc.config'].assessment_hdr_type,
                                           string=_('Assessment Type'))

    def _get_published_model_action(self):
        published_model_action = super(VocAssessmentHdr, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_assessment_hdrs',
            'get_detail_assessment_hdr'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocAssessmentHdr, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_assessment_hdrs': ['sz_voc.res_permissions_voc_view_hdr'],
            'get_detail_assessment_hdr': ['sz_voc.res_permissions_voc_view_hdr']
        })
        return published_action_permissions

    def _recompute_scores(self):
        self.ensure_one()
        scores = {}
        scores_in_level = {}
        important_level_id = False
        for ass in self.assessment_detail_ids:
            level = ass.assessment_id.level_id
            # Phiếu chính
            if level.level == '1':
                important_level_id = level.id
            elif level.level == '2' and ass.ignore:
                # Phiếu phụ + bỏ phiếu trắng => bỏ qua
                continue

            if level.id in scores_in_level:
                scores_in_level[level.id].update(
                    total_score_quality=scores_in_level[level.id].get('total_score_quality', 0.0) + ass.score_quality,
                    total_score_performance=scores_in_level[level.id].get('total_score_performance', 0.0) + ass.score_performance,
                    total_score_attitude=scores_in_level[level.id].get('total_score_attitude', 0.0) + ass.score_attitude,
                    count=scores_in_level[level.id].get('count', 0) + 1
                )
            else:
                scores_in_level[level.id] = {
                    'total_score_quality': ass.score_quality,
                    'total_score_performance': ass.score_performance,
                    'total_score_attitude': ass.score_attitude,
                    'count': 1,
                    'ratio': ass.assessment_id.level_id.ratio or 100
                }
        # category = self.env['voc.ass_category.detail'].search([('period_id', '=', self.period_id.id),
        #                                                        ('department_id', '=', self.response_department_id.id),
        #                                                        ('status_adjusted', '=', '1')],
        #                                                       limit=1).category_id
        # if not category:
        #     raise ValidationError(_('Department %s not in any category in period %s') %
        #                           (self.response_department_id.name, self.period_id.name))
        # delegate_levels = self.env['voc.delegate.level'].search([('period_id', '=', self.period_id.id),
        #                                                          ('category_id', '=', category.id)])
        # delegate_level_ratios = {d.level: d.ratio for d in delegate_levels}

        # total_ratio = sum([delegate_level_ratios[level] for level in scores_in_level])
        total_ratio = sum([scores_in_level[level]['ratio'] for level in scores_in_level])
        shortage_ratio = 100.0 - total_ratio

        # if float_is_zero(total_ratio, precision_digits=2):
        #     yield_percent = 1
        # else:
        #     yield_percent = 100.0 / total_ratio

        for level in scores_in_level:
            # scores.update(
            #     score_quality=scores.get('score_quality', 0.0) +
            #                   (scores_in_level[level]['total_score_quality'] / scores_in_level[level]['count']) * (delegate_level_ratios[level] / 100.0) * yield_percent,
            #     score_performance=scores.get('score_performance', 0.0) +
            #                       (scores_in_level[level]['total_score_performance'] / scores_in_level[level]['count']) * (delegate_level_ratios[level] / 100.0) * yield_percent,
            #     score_attitude=scores.get('score_attitude', 0.0) +
            #                    (scores_in_level[level]['total_score_attitude'] / scores_in_level[level]['count']) * (delegate_level_ratios[level] / 100.0) * yield_percent
            # )
            additional_ratio = shortage_ratio if level == important_level_id else 0.0
            scores.update(
                score_quality=scores.get('score_quality', 0.0) +
                              (scores_in_level[level]['total_score_quality'] / scores_in_level[level]['count']) * (scores_in_level[level]['ratio'] + additional_ratio) / 100.0,
                score_performance=scores.get('score_performance', 0.0) +
                                  (scores_in_level[level]['total_score_performance'] / scores_in_level[level]['count']) * (scores_in_level[level]['ratio'] + additional_ratio) / 100.0,
                score_attitude=scores.get('score_attitude', 0.0) +
                               (scores_in_level[level]['total_score_attitude'] / scores_in_level[level]['count']) * (scores_in_level[level]['ratio'] + additional_ratio) / 100.0
            )
        total_score = scores.get('score_quality', 0.0) + scores.get('score_performance', 0.0) + scores.get('score_attitude', 0.0)
        scores.update(computed=True,
                      score_total=total_score,
                      score_average=total_score / 3)
        return self.write(scores)

    def compute_scores(self):
        """

        @return:
        """
        for r in self:
            r._recompute_scores()

    def _prepare_assessment_hdr_vals(self, response_department, target_department, assessments, period):
        """

        @param response_department: hr.department()
        @param target_department: hr.department()
        @param assessments:
        @param period:
        @return:
        """
        return {
            'name': _('Average score of %s evaluated by %s') % (target_department.name, response_department.name),
            'period_id': period.id,
            'response_department_id': response_department.id,
            'target_department_id': target_department.id,
            'assessment_detail_ids': [(6, 0, assessments.ids)],
            'good_service_ids': [(6, 0, assessments.good_service_ids.ids)],
            'bad_service_ids': [(6, 0, assessments.bad_service_ids.ids)]
        }

    def create_assessment_hdr(self, period):
        """
        @param period: voc.period()
        @return:
        """
        assessment_details = self.env['voc.assessment.detail'].search([
            ('period_id', '=', period.id),
            ('locked', '=', True),
            ('ignore', '=', False)
        ])
        hdr = {}
        for ass in assessment_details:
            key = (ass.response_department_id, ass.target_department_id)
            if key in hdr:
                hdr[key] |= ass
            else:
                hdr[key] = ass
        # groups that allow to rank internal
        internal_groups = []
        voc_groups = self.env['voc.ranking_group'].search([('period_id', '=', period.id), ('internal_ranking', '=', True)])
        for gr in voc_groups:
            tmp = []
            for grd in gr.detail_ids:
                tmp.append(grd.confirmed_department_id.id)
            internal_groups.append(tmp)
        hdr_vals = []
        for k in hdr:
            tmp_val = self._prepare_assessment_hdr_vals(k[0], k[1], hdr[k], period)
            internal = False
            for dept in internal_groups:
                if k[0].id in dept and k[1].id in dept:
                    internal = True
                    break
            # Internal
            if  internal or k[0].org_level_4.id == k[1].org_level_4.id:
                tmp_val['assessment_hdr_type'] = 'internal'
            else:
                # Cross
                tmp_val['assessment_hdr_type'] = 'cross'
            hdr_vals.append(tmp_val)
        return self.create(hdr_vals)

    def _get_general_info(self):
        self.ensure_one()
        return {
            'id': self.id,
            'period_id': {
                'id': self.period_id.id,
                'name': self.period_id.name,
                'code': self.period_id.code
            },
            'response_department_id': {
                'id': self.response_department_id.id,
                'name': self.response_department_id.name,
                'code': self.response_department_id.code,
                'parent_name': self.response_department_id.parent_id.name,
                'parent_code': self.response_department_id.parent_id.code,
            },
            'target_department_id': {
                'id': self.target_department_id.id,
                'name': self.target_department_id.name,
                'code': self.target_department_id.code,
                'parent_name': self.target_department_id.parent_id.name,
                'parent_code': self.target_department_id.parent_id.code,
            },
            'score_quality': self.score_quality,
            'score_performance': self.score_performance,
            'score_attitude': self.score_attitude,
            'score_total': self.score_total,
            'score_average': self.score_average
        }

    def _get_info(self):
        """

        @return:
        """
        self.ensure_one()
        info = self._get_general_info()
        info.update(details=[d._get_score_employee_info() for d in self.assessment_detail_ids])
        return info

    def _prepare_domain_for_list(self, filter_conditions=None):
        """

        @param filter_conditions:
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}

        domain = []
        response_department_id = filter_conditions.get('response_department_id')
        if response_department_id:
            domain = expression.AND([domain, [('response_department_id', '=', response_department_id)]])

        target_department_id = filter_conditions.get('target_department_id')
        if target_department_id:
            domain = expression.AND([domain, [('target_department_id', '=', target_department_id)]])

        period_id = filter_conditions.get('period_id')
        if period_id:
            domain = expression.AND([domain, [('period_id', '=', period_id)]])

        return domain

    def get_list_assessment_hdrs(self, filter_conditions=None, limit=20, page=1, sort='id desc'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        domain = self._prepare_domain_for_list(filter_conditions)
        hdrs = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)
        return {
            'records': [h._get_general_info() for h in hdrs],
            'total_records': count
        }

    def get_detail_assessment_hdr(self):
        """

        @return:
        """
        self.ensure_one()
        return self._get_info()
