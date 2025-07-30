# Created by trananhdung on 07/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError


class VocRankingGroup(models.Model):
    _name = 'voc.ranking_group'
    _description = 'VOC Ranking Group'

    name = fields.Char(string=_('Name'))
    code = fields.Char(string=_('Code'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Period'))
    category_type = fields.Selection(selection=lambda self: self.env['voc.config'].category_types,
                                     string=_('Category'), related='category_id.category_type')
    category_id = fields.Many2one(comodel_name='voc.ass_category', string=_('Category'))
    org_department_id = fields.Many2one(comodel_name='hr.department', string=_('Parent Department'))
    org_id = fields.Char(string=_('Org ID'), related='org_department_id.code')
    # ass_group_ids = fields.Many2many(comodel_name='voc.ass_group', relation='voc_ranking_group_ass_group_rel',
    #                                  column1='ranking_group_id', column2='ass_group_id',
    #                                  string=_('ASS Group'))
    # ass_group_codes = fields.Char(string=_('ASS Group Codes'))
    detail_ids = fields.One2many(comodel_name='voc.ranking_group.detail',
                                 inverse_name='group_id', string=_('Details'))
    state = fields.Selection(selection=[('processing', _('Processing')), ('done', _('Done'))],
                             string=_('Status'), default='processing')

    internal_ranking = fields.Boolean(_("Allow internal ranking"), default=False)
    
    def _get_published_model_action(self):
        published_model_action = super(VocRankingGroup, self)._get_published_model_action()
        published_model_action.extend([
            'get_list'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocRankingGroup, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['sz_voc.res_permissions_voc_manage_result']
        })
        return published_action_permissions


    def action_done(self):
        """

        @return:
        """
        return self.write({'state': 'done'})
    
    def get_list(self, filter_conditions=None, limit=20, page=1, sort='create_date desc'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """

        domain = self._prepare_domain_for_list(filter_conditions)
        groups = self.search(domain, limit=limit, offset=(page - 1) * limit, order=sort)
        count = self.search_count(domain)
        return {
            'records': [g._get_general_info() for g in groups],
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
            'code': self.code,
            'period_id': {
                'id': self.period_id.id,
                'name': self.period_id.name,
                'code': self.period_id.code
            }
        }

        
    def _prepare_domain_for_list(self, filter_conditions=None):
        """

        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}

        domain = []
        period_id = filter_conditions.get('period_id')
        if period_id is not None:
            domain = models.expression.AND([domain, [('period_id', '=', period_id)]])

        return domain

    def _prepare_ranking_group_detail_vals(self, department):
        return {
            'group_id': self.id,
            'recommended_department_id': department.id,
            'confirmed_department_id': department.id
        }

    def update_ranking_group(self, data):
        domain = {}
        if 'name' in data:
            domain.update(name=data['name'])
        if 'code' in data:
            if self.search([('id', '!=', self.id), ('code', '=', data['code'])]):
                raise MissingError(f"Mã nhóm đánh giá {data['code']} đã tồn tại trong hệ thống!")
            domain.update(code=data['code'])
        if 'org_department_id' in data:
            domain.update(org_department_id=data['org_department_id'])
        if 'category_id' in data:
            domain.update(category_id=data['category_id'])
        if 'department_ids' in data:
            self.search([('id', '=', self.id)]).detail_ids.unlink()
            for department_id in data['department_ids']:
                department = self.env['hr.department'].search([('id', '=', department_id)])
                if not department:
                    raise MissingError(f"Mã phòng ban với ID {department_id} không tồn tại trong hệ thống!")
                if not self.env['voc.ranking_group.detail'].search([('group_id', '=', self.id), ('confirmed_department_id.id', '=', department_id)]):
                    self.env['voc.ranking_group.detail'].create(self._prepare_ranking_group_detail_vals(department))
                else:
                    self.write({'confirmed_department_id': department_id})
        return self.search([('id', '=', self.id)]).write(domain)

    def create_ranking_group(self, data):
        period_id = data.get('period_id', False)
        if not period_id or not isinstance(period_id, int):
            raise ValueError(_('Period ID for searching assessment must be integer!'))
        ass_period = self.env['voc.ass_period'].search([('id', '=', period_id)], limit=1)
        if not ass_period:
            raise ValidationError(_("Can Not Find Assessment Period In System!"))

        # Model: Voc.ranking_group
        group_ranking = data.get('group_ranking', False)
        if not group_ranking:
            raise MissingError(_("Data Input Is Not Enough To Create Ranking Group!"))

        for rank_rec in group_ranking:
            rank_name = rank_rec.get('name', False)
            if not rank_name:
                raise MissingError(_("Name Ranking Group Is Blank!"))

            rank_code = rank_rec.get('code', False)
            if not rank_code:
                raise MissingError(_("Code Ranking Group Is Blank!"))

            rank_org_department_id = rank_rec.get('org_department_id', False)
            if rank_org_department_id:
                search_rank_org_department_id = self.env['hr.department'].search([('id', '=', rank_org_department_id)],
                                                                                 limit=1)
                if not search_rank_org_department_id:
                    raise ValidationError(_("Can Not Find Parent Department Ranking Group In System!"))

            rank_category_id = rank_rec.get('category_id', False)
            if not rank_category_id:
                raise MissingError(_("Category ID Ranking Group Is Blank!"))
            search_rank_category_id = self.env['voc.ass_category'].search([('id', '=', rank_category_id)], limit=1)
            if not search_rank_category_id:
                raise ValidationError(_("Can Not Find Category ID Ranking Group In System!"))

            rank_detail_ids = []
            rank_department_ids = rank_rec.get('department_ids', False)
            if rank_department_ids:
                rank_depart_ids = self.env['hr.department'].search([('id', 'in', rank_department_ids)])
                if not rank_depart_ids or len(rank_department_ids) != len(rank_depart_ids):
                    raise ValidationError(_("Can Not Find Department Details Ranking Group In System!"))
                for rec in rank_depart_ids.ids:
                    rank_group_detail = self.env['voc.ranking_group.detail'].create({
                        'recommended_department_id': rec,
                        'confirmed_department_id': rec
                    })
                    rank_detail_ids.append(rank_group_detail.id)

            ranking_group = self.env['voc.ranking_group'].create({
                'name': rank_name,
                'code': rank_code,
                'period_id': period_id,
                'category_id': rank_category_id,
                'org_department_id': rank_org_department_id if rank_org_department_id else None,
                'detail_ids': [(6, 0, rank_detail_ids)] if rank_department_ids else None,
            })

            if not ranking_group:
                raise ValidationError("Create New Ranking Group Is Failed!")

    def get_detail_ranking_group(self, group):
        """
                @param group_id:
                @return:
        """

        department_ids = group.detail_ids.mapped('confirmed_department_id').ids
        return {
            'name': group.name,
            'code': group.code,
            'period_id': {
                'id': group.period_id.id,
                'name': group.period_id.name,
                'code': group.period_id.code,
            },
            'category_id': {
                'id': group.category_id.id,
                'name': group.category_id.name,
            },
            'department_ids': department_ids,
        }


class VocRankingGroupDetail(models.Model):
    _name = 'voc.ranking_group.detail'
    _description = 'Voc Ranking Group Detail'

    group_id = fields.Many2one(comodel_name='voc.ranking_group', string=_('voc.ranking_group.detail'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'),
                                related='group_id.period_id')
    recommended_department_id = fields.Many2one(comodel_name='hr.department',
                                                string=_('Recommended Department'), required=False)
    confirmed_department_id = fields.Many2one(comodel_name='hr.department',
                                              string=_('Confirmed Department'), required=True)
