# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError
from odoo.osv import expression


class VocAssessmentRanking(models.Model):
    _name = 'voc.assessment.ranking'
    _description = 'Voc Assessment Ranking'

    name = fields.Char(string=_('Name'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'))
    category_id = fields.Many2one(comodel_name='voc.ass_category', string=_('Assessment Category'))
    ranking_group_id = fields.Many2one(comodel_name='voc.ranking_group', string=_('Ranking Group'))
    department_id = fields.Many2one(comodel_name='hr.department', string=_('Department'))

    score_quality = fields.Float(string=_('Quality'), digits=(10, 10))
    score_performance = fields.Float(string=_('Performance'), digits=(10, 10))
    score_attitude = fields.Float(string=_('Attitude'), digits=(10, 10))
    score_total = fields.Float(string=_('Total'), digits=(10, 10))
    score_average = fields.Float(string=_('Average'), digits=(10, 10))

    ranking_by_group = fields.Integer(string=_('Ranking by Group'))
    ranking_by_category = fields.Integer(string=_('Ranking by Category'))

    ranking_quality_by_group = fields.Integer(string=_('Ranking Quality by Group'))
    ranking_performance_by_group = fields.Integer(string=_('Ranking Performance by Group'))
    ranking_attitude_by_group = fields.Integer(string=_('Ranking Attitude by Group'))

    ranking_quality_by_category = fields.Integer(string=_('Ranking Quality by Category'))
    ranking_performance_by_category = fields.Integer(string=_('Ranking Performance by Category'))
    ranking_attitude_by_category = fields.Integer(string=_('Ranking Attitude by Category'))

    assessment_hdr_ids = fields.Many2many(comodel_name='voc.assessment.hdr', relation='assessment_ranking_hdr_rel',
                                          column1='assessment_ranking_id', column2='assessment_hdr_id',
                                          string='Assessment HDR(s)')

    assessment_ranking_line_ids = fields.One2many(comodel_name='voc.assessment.ranking.line', inverse_name='ranking_id',
                                                  string='Assessment HDR(s)')

    def _get_published_model_action(self):
        published_model_action = super(VocAssessmentRanking, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_assessment_ranking',
            'get_detail_assessment_ranking',
            'get_report_internal_assessment_ranking',
            'export_assessment_comparison',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocAssessmentRanking, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_assessment_ranking': ['sz_voc.res_permissions_voc_manage_result'],
            'get_detail_assessment_ranking': ['sz_voc.res_permissions_voc_manage_result'],
            'export_assessment_comparison': ['sz_voc.res_permissions_voc_manage_result',
                                                    #    'sz_voc.res_permissions_voc_assess_assessment',
                                                       'sz_voc.res_permissions_voc_view_hdr'],
            'get_report_internal_assessment_ranking': ['sz_voc.res_permissions_voc_manage_result',
                                                    #    'sz_voc.res_permissions_voc_assess_assessment',
                                                       'sz_voc.res_permissions_voc_view_hdr']
        })
        return published_action_permissions

    def _prepare_assessment_ranking_vals(self, period, department_id, hdrs):
        """

        @param period: voc.ass_period()
        @param department_id: int - id of hr.department()
        @param hdrs: voc.assessment.hdr()
        @return:
        """
        number_of_hdr = 0
        total_score_quality = 0.0
        total_score_performance = 0.0
        total_score_attitude = 0.0

        for h in hdrs:
            total_score_quality += h.score_quality
            total_score_performance += h.score_performance
            total_score_attitude += h.score_attitude
            number_of_hdr += 1

        return {
            'period_id': period.id if period else False,
            'department_id': department_id if department_id else False,
            'score_quality': total_score_quality / number_of_hdr,
            'score_performance': total_score_performance / number_of_hdr,
            'score_attitude': total_score_attitude / number_of_hdr,
            'score_total': (total_score_quality + total_score_performance + total_score_attitude) / number_of_hdr,
            'score_average': (total_score_quality + total_score_performance + total_score_attitude) / (
                    3 * number_of_hdr),
            'assessment_hdr_ids': [(6, 0, hdrs.ids)]
        }

    def create_assessment_ranking(self, period, hdrs=None):
        """

        @param period: voc.ass_period()
        @param hdrs: voc.assessment.hdr()
        @return:
        """
        if hdrs is None:
            hdrs = self.env['voc.assessment.hdr'].search([('period_id', '=', period.id)])
        department_hdrs = {}
        for hdr in hdrs:
            target_department = hdr.target_department_id
            if target_department.id in department_hdrs:
                department_hdrs[target_department.id] |= hdr
            else:
                department_hdrs[target_department.id] = hdr

        ass_ranking_vals = []

        for did in department_hdrs:
            ass_ranking_vals.append(self._prepare_assessment_ranking_vals(period, did, department_hdrs[did]))

        return self.create(ass_ranking_vals)

    def _complete_ranking_group_info(self):
        """

        @return:
        """
        self.ensure_one()
        completed_objs = self
        self._cr.execute('''
            SELECT group_id
            FROM voc_ranking_group_detail
            JOIN voc_ranking_group on voc_ranking_group.id=voc_ranking_group_detail.group_id
            WHERE voc_ranking_group.period_id=%s 
                AND voc_ranking_group_detail.confirmed_department_id=%s
            ORDER BY voc_ranking_group.name ASC
            LIMIT 1
        ''', (self.period_id.id, self.department_id.id))
        data = self._cr.fetchone()
        group_id = False
        if data:
            group_id = data[0]
        if self.department_id.id == 643:
            print('test')

        self.write({'ranking_group_id': group_id})

        # for group in groups[1:]:
        #     completed_objs |= self.copy(default={
        #         'ranking_group_id': group.id
        #     })

        return completed_objs

    def _complete_ranking_category_info(self):
        """

        @return:
        """
        self.ensure_one()
        completed_objs = self
        categories = self.env['voc.ass_category.detail'].search([
            ('period_id', '=', self.period_id.id),
            ('department_id', '=', self.department_id.id),
            ('status_adjusted', '=', '1')
        ]).mapped('category_id')
        # if not categories.ids:
        #     raise ValidationError(_('Cannot find category for department %s in period %s')
        #                           % (self.department_id.name, self.period_id.name))

        self.write({'category_id': categories[:1].id})

        # for categ in categories[1:]:
        #     completed_objs |= self.copy(default={
        #         'category_id': categ.id
        #     })

        return completed_objs

    def _complete_ranking_info(self):
        """

        @return:
        """
        completed_objs = self._complete_ranking_category_info()
        return completed_objs._complete_ranking_group_info()

    def ranking(self):
        """

        @return:
        """
        assessment_rankings = self.browse([])
        for r in self:
            assessment_rankings |= r._complete_ranking_info()

        ranking_by_groups = {}
        ranking_by_categories = {}
        for ass in assessment_rankings:
            if ass.ranking_group_id.id:
                if ass.ranking_group_id.id in ranking_by_groups:
                    ranking_by_groups[ass.ranking_group_id.id] |= ass
                else:
                    ranking_by_groups[ass.ranking_group_id.id] = ass
            if ass.category_id.id:
                if ass.category_id.id in ranking_by_categories:
                    ranking_by_categories[ass.category_id.id] |= ass
                else:
                    ranking_by_categories[ass.category_id.id] = ass

        for gid in ranking_by_groups:
            ranking_by_groups[gid]._ranking_group()

        for cid in ranking_by_categories:
            ranking_by_categories[cid]._ranking_category()

        # Compute ranking line
        assessment_rankings.ranking_line()

        return True

    def ranking_line(self):
        period_id = 0
        if self[0] and self[0].period_id:
            period_id = self[0].period_id.id

        self.env.cr.execute(
            """
            WITH ranking_data AS (
                SELECT rnk_line.id                              AS rnk_line_id,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.category_id, rnk_line.type
                            ORDER BY rnk_line.score_quality DESC
                        )                                       AS c_ranking_score_quality,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.category_id, rnk_line.type
                            ORDER BY rnk_line.score_performance DESC
                        )                                       AS c_ranking_score_performance,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.category_id, rnk_line.type
                            ORDER BY rnk_line.score_attitude DESC
                       )                                        AS c_ranking_score_attitude,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.category_id, rnk_line.type
                            ORDER BY rnk_line.score_total DESC
                       )                                        AS c_ranking_score_total,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.ranking_group_id, rnk_line.type
                            ORDER BY rnk_line.score_quality DESC
                        )                                       AS g_ranking_score_quality,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.ranking_group_id, rnk_line.type
                            ORDER BY rnk_line.score_performance DESC
                        )                                       AS g_ranking_score_performance,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.ranking_group_id, rnk_line.type
                            ORDER BY rnk_line.score_attitude DESC
                       )                                        AS g_ranking_score_attitude,
                       ROW_NUMBER () OVER  (
                            PARTITION BY rnk.ranking_group_id, rnk_line.type
                            ORDER BY rnk_line.score_total DESC
                       )                                        AS g_ranking_score_total
                FROM voc_assessment_ranking_line rnk_line
                JOIN voc_assessment_ranking rnk on rnk_line.ranking_id = rnk.id
                WHERE rnk.period_id = %s
            )
            UPDATE voc_assessment_ranking_line SET 
                ranking_quality_by_group = rd.g_ranking_score_quality,
                ranking_performance_by_group = rd.g_ranking_score_performance,
                ranking_attitude_by_group = rd.g_ranking_score_attitude,
                ranking_by_group = rd.g_ranking_score_total,
                ranking_quality_by_category = rd.c_ranking_score_quality,
                ranking_performance_by_category = rd.c_ranking_score_performance,
                ranking_attitude_by_category = rd.c_ranking_score_attitude,
                ranking_by_category = rd.c_ranking_score_total
            FROM ranking_data rd WHERE rd.rnk_line_id = voc_assessment_ranking_line.id;
            """, (period_id, )
        )
        return True

    def _ranking_group(self):
        """

        @return:
        """
        self.mapped('ranking_group_id').ensure_one()
        self.env.cr.execute(
            """
            WITH ranking_data AS (
                SELECT id,
                       row_number() over (order by score_quality desc)      AS ranking_score_quality,
                       row_number() over (order by score_performance desc)  AS ranking_score_performance,
                       row_number() over (order by score_attitude desc)     AS ranking_score_attitude,
                       row_number() over (order by score_total desc)        AS ranking_score_total
                FROM voc_assessment_ranking
                WHERE id IN %s
            )
            UPDATE voc_assessment_ranking SET 
                ranking_quality_by_group = rd.ranking_score_quality,
                ranking_performance_by_group = rd.ranking_score_performance,
                ranking_attitude_by_group = rd.ranking_score_attitude,
                ranking_by_group = rd.ranking_score_total
            FROM ranking_data rd WHERE rd.id=voc_assessment_ranking.id;
            """, (tuple(self.ids),)
        )
        return True

    def _ranking_category(self):
        """

        @return:
        """
        self.mapped('category_id').ensure_one()
        self.env.cr.execute(
            """
            WITH ranking_data AS (
                SELECT id,
                       row_number() over (order by score_quality desc)      AS ranking_score_quality,
                       row_number() over (order by score_performance desc)  AS ranking_score_performance,
                       row_number() over (order by score_attitude desc)     AS ranking_score_attitude,
                       row_number() over (order by score_total desc)        AS ranking_score_total
                FROM voc_assessment_ranking
                WHERE id IN %s
            )
            UPDATE voc_assessment_ranking SET 
                ranking_quality_by_category = rd.ranking_score_quality,
                ranking_performance_by_category = rd.ranking_score_performance,
                ranking_attitude_by_category = rd.ranking_score_attitude,
                ranking_by_category = rd.ranking_score_total
            FROM ranking_data rd WHERE rd.id=voc_assessment_ranking.id;
            """, (tuple(self.ids),)
        )
        return True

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

        ranking_group_id = filter_conditions.get('ranking_group_id')
        if ranking_group_id:
            domain = expression.AND([domain, [('ranking_group_id', '=', ranking_group_id)]])

        group_id = filter_conditions.get('group_id')
        if group_id:
            ranking_group_id = self.env['voc.group'].search([('id', '=', group_id)]).group_ranking_id.id
            domain = expression.AND([domain, [('ranking_group_id', '=', ranking_group_id)]])

        category_id = filter_conditions.get('category_id')
        if category_id:
            domain = expression.AND([domain, [('category_id', '=', category_id)]])

        department_ids = filter_conditions.get('department_id') or filter_conditions.get('department_ids')
        if department_ids:
            if isinstance(department_ids, int):
                department_ids = [department_ids]
            domain = expression.AND([domain, [('department_id', 'in', department_ids)]])

        keyword = filter_conditions.get('keyword')
        if keyword:
            domain = expression.AND([domain, ['|', '|',
                                              ('name', 'ilike', keyword),
                                              ('department_id.name', 'ilike', keyword),
                                              ('department_id.code', 'ilike', keyword)]])

        return domain

    def get_list_assessment_ranking(self, filter_conditions=None, limit=20, page=1, sort='period_id'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """

        domain = self._prepare_domain_for_list(filter_conditions)
        rankings = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)
        return {
            'records': [r._get_general_info() for r in rankings],
            'total_records': count
        }

    def _get_general_info(self):
        """

        @return:
        """
        self.ensure_one()
        return {
            'id': self.id,
            'name': self.name,
            'period_id': {
                'id': self.period_id.id,
                'name': self.period_id.name,
                'code': self.period_id.code,
            },
            'department_id': {
                'id': self.department_id.id,
                'name': self.department_id.name,
                'code': self.department_id.code,
                'parent_name': self.department_id.parent_id.name,
                'parent_code': self.department_id.parent_id.code,
            },
            'category_id': {
                'id': self.category_id.id,
                'name': self.category_id.name,
            },
            'ranking_group_id': {
                'id': self.ranking_group_id.id,
                'name': self.ranking_group_id.name,
                'code': self.ranking_group_id.code,
            },
            'score_quality': self.score_quality,
            'score_performance': self.score_performance,
            'score_attitude': self.score_attitude,
            'score_total': self.score_total,
            'score_average': self.score_average,

            'ranking_quality_by_group': self.ranking_quality_by_group,
            'ranking_performance_by_group': self.ranking_performance_by_group,
            'ranking_attitude_by_group': self.ranking_attitude_by_group,
            'ranking_by_group': self.ranking_by_group,

            'ranking_quality_by_category': self.ranking_quality_by_category,
            'ranking_performance_by_category': self.ranking_performance_by_category,
            'ranking_attitude_by_category': self.ranking_attitude_by_category,
            'ranking_by_category': self.ranking_by_category
        }

    def get_detail_assessment_ranking(self):
        """

        @return:
        """
        return {'message': 'Coming soon'}

    def _get_domain_for_report_assessment_ranking(self, filter_conditions):
        domain = []
        compare_period = self.env['voc.ass_period']
        gr_ranking = self.env['voc.ranking_group']

        #   Loc theo nhom danh gia
        gr_ranking_id = filter_conditions.get('gr_ranking_id', False)
        if gr_ranking_id:
            if not isinstance(gr_ranking_id, int):
                raise ValueError(_('Assessment Raking ID must be Integer!'))
            gr_ranking = self.env['voc.ranking_group'].search([('id', '=', gr_ranking_id)])
            if not gr_ranking:
                raise ValueError(_('Can not find Rank Group in System!'))
            domain = expression.AND([domain, [('ranking_group_id', '=', gr_ranking_id)]])

        ass_type = filter_conditions.get('assessment_type', False)
        if ass_type:
            check_ass_type = False
            for type in self.env['voc.config'].assessment_hdr_type:
                if ass_type in type or ass_type == 'all':
                    check_ass_type = True
                    break
            if not check_ass_type:
                raise ValidationError(_('Assessment Type is Wrong!'))
        else:
            ass_type = 'all'

        #   Loc theo ky hien tai
        period_id = filter_conditions.get('assessment_period_id', 0)
        if period_id:
            if not isinstance(period_id, int):
                raise ValueError(_('Assessment Period ID must be Integer!'))
            period = self.env['voc.ass_period'].search([('id', '=', period_id)])
            if not period:
                raise ValueError(_('Can not find Period in System!'))
        else:
            #   Neu khong truyen thi lay mac dinh theo ky danh gia moi va gan nhat voi dieu kien da dong
            period = self.env['voc.ass_period'].search([('state', '=', 'closed')], order='date_from desc', limit=1)
            if not period:
                domain = expression.AND([domain, [('id', '=', False)]])
                return domain, period, compare_period, ass_type, gr_ranking

        domain = expression.AND([domain, [('period_id', '=', period.id)]])

        #   Loc theo ky so sanh
        compare_period_id = filter_conditions.get('compare_period_id', 0)
        if compare_period_id:
            if not isinstance(compare_period_id, int):
                raise ValueError(_('Comparison Period ID must be Integer!'))
            compare_period = self.env['voc.ass_period'].search([('id', '=', compare_period_id)])
            if not compare_period:
                raise ValueError(_('Can not find Compare Period in System!'))
        else:
            #   Neu khong truyen thi lay theo ky truoc cua ky danh gia moi va gan nhat voi dieu kien da dong
            compare_period = self.env['voc.ass_period'].search(
                [('state', '=', 'closed'), ('id', '!=', period.id), ('sequence', '<', period.sequence)],
                order='date_from desc', limit=1)

        return domain, period, compare_period, ass_type, gr_ranking

    def get_report_internal_assessment_ranking(self, filter_conditions=None, limit=20, page=1, sort='create_date desc'):
        if not filter_conditions:
            filter_conditions = {}

        offset = limit * (page - 1)
        domain, period, compare_period, ass_type, gr_ranking = self._get_domain_for_report_assessment_ranking(
            filter_conditions)

        assessment_details = self.env['voc.assessment.ranking'].search(domain, limit=limit, order=sort,
                                                                       offset=offset)
        total_records = self.env['voc.assessment.ranking'].search_count(domain)

        records = []
        if not assessment_details:
            return {
                'records': records,
                'total_records': total_records
            }

        records = assessment_details.get_comparison_for_assessment_ranking(period=period,
                                                                          compare_period=compare_period,
                                                                          type=ass_type,
                                                                          gr_ranking=gr_ranking,
                                                                          limit=limit,
                                                                          offset=offset)
        res = {
            'records': list(records.values()),
            'total_records': total_records
        }
        return res


class VocAssessmentRankingLine(models.Model):
    _name = 'voc.assessment.ranking.line'
    _description = "Classification of assessment ranking"

    ranking_id = fields.Many2one(comodel_name='voc.assessment.ranking', string=_('Assessment ranking'))
    type = fields.Selection(selection=lambda self: self.env['voc.config'].assessment_hdr_type, string=_('Type'))
    score_quality = fields.Float(string=_('Quality'), digits=(10, 10))
    score_performance = fields.Float(string=_('Performance'), digits=(10, 10))
    score_attitude = fields.Float(string=_('Attitude'), digits=(10, 10))
    score_total = fields.Float(string=_('Total'), digits=(10, 10))
    score_average = fields.Float(string=_('Average'), digits=(10, 10))

    ranking_by_group = fields.Integer(string=_('Ranking by Group'))
    ranking_by_category = fields.Integer(string=_('Ranking by Category'))

    ranking_quality_by_group = fields.Integer(string=_('Ranking Quality by Group'))
    ranking_performance_by_group = fields.Integer(string=_('Ranking Performance by Group'))
    ranking_attitude_by_group = fields.Integer(string=_('Ranking Attitude by Group'))

    ranking_quality_by_category = fields.Integer(string=_('Ranking Quality by Category'))
    ranking_performance_by_category = fields.Integer(string=_('Ranking Performance by Category'))
    ranking_attitude_by_category = fields.Integer(string=_('Ranking Attitude by Category'))

    def create_assessment_ranking_line(self, ranking):
        """

        @param ranking: voc.ass_period()
        @return:
        """
        department_hdrs = {}
        department_hdrs_ranking = {}

        for rnk in ranking:
            for hdr in rnk.assessment_hdr_ids:
                target_department = hdr.target_department_id
                department_hdrs_ranking[(target_department.id, hdr.assessment_hdr_type)] = rnk.id
                if (target_department.id, hdr.assessment_hdr_type) in department_hdrs:
                    department_hdrs[(target_department.id, hdr.assessment_hdr_type)] |= hdr
                else:
                    department_hdrs[(target_department.id, hdr.assessment_hdr_type)] = hdr

        ass_ranking_line_vals = []

        for did in department_hdrs:
            tmp_value = self.env['voc.assessment.ranking']._prepare_assessment_ranking_vals(False, False,
                                                                                            department_hdrs[did])
            tmp_value.update({
                'type': did[1],
                'ranking_id': department_hdrs_ranking[did]
            })
            del tmp_value['period_id']
            del tmp_value['department_id']
            del tmp_value['assessment_hdr_ids']
            ass_ranking_line_vals.append(tmp_value)

        return self.create(ass_ranking_line_vals)
