# Created by trananhdung on 19/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo import tools
from odoo.exceptions import ValidationError, MissingError
from odoo.exceptions import AccessDenied


class VocGroup(models.Model):
    _name = 'voc.group'
    _description = 'Voc Group'
    _table = 'voc_group'
    _auto = False

    name = fields.Char()
    code = fields.Char()
    period_id = fields.Many2one(comodel_name='voc.ass_period')
    category_id = fields.Many2one(comodel_name='voc.ass_category', string=_('Category'))
    org_department_id = fields.Many2one(comodel_name='hr.department', string=_('Parent Department'))
    state = fields.Selection(selection=[('processing', _('Processing')), ('done', _('Done'))])
    group_type = fields.Selection([('assessment', _('Assessment Group')),
                                   ('ranking', _('Ranking Group'))])
    group_assessment_id = fields.Many2one(comodel_name='voc.ass_group')
    group_ranking_id = fields.Many2one(comodel_name='voc.ranking_group')
    create_date = fields.Datetime()

    def init(self):
        """
        This function will automatically create a view voc_group when install or upgrade sz_voc module
        To check data, you can run query `SELECT * FROM voc_group` in your database
        @return:
        """
        tools.drop_view_if_exists(self.env.cr, self._table)
        self.env.cr.execute("""
        CREATE OR REPLACE VIEW %s AS (
            SELECT row_number() OVER (ORDER BY create_date) as id,
                   *
            FROM (
                SELECT name                    AS name,
                       code                    AS code,
                       period_id               AS period_id,
                       NULL                    AS category_id,
                       org_department_id       AS org_department_id,
                       'assessment'            AS group_type,
                       id                      AS group_assessment_id,
                       NULL                    AS group_ranking_id,
                       state                   AS state,
                       create_date             AS create_date
                FROM voc_ass_group
                UNION
                SELECT name                    AS name,
                       code                    AS code,
                       period_id               AS period_id,
                       category_id             AS category_id,
                       org_department_id       AS org_department_id,
                       'ranking'               AS group_type,
                       NULL                    AS group_assessment_id,
                       id                      AS group_ranking_id,
                       state                   AS state,
                       create_date             AS create_date
                FROM voc_ranking_group
            ) AS t
            ORDER BY create_date
        )
        """ % (self._table))

    def _get_published_model_action(self):
        published_model_action = super(VocGroup, self)._get_published_model_action()
        published_model_action.extend([
            # for VietBQ
            "create_groups",
            "get_detail_group",
            # for PhucPB
            'update_assessment_group',
            'action_done',

            # for VinhLD

            # for DungTA
            'get_list'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocGroup, self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_groups': ['sz_voc.res_permissions_voc_manage_master_data'],
            'get_detail_group': ['sz_voc.res_permissions_voc_manage_result'],
            'update_assessment_group': ['sz_voc.res_permissions_voc_manage_master_data'],
            'action_done': ['sz_voc.res_permissions_voc_manage_master_data'],
            'get_list': ['sz_voc.res_permissions_voc_manage_result']
        })
        return published_action_permissions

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
            },
            'group_type': {
                'value': self.group_type,
                # 'string': dict(self._fields['group_type']._description_selection(self.env))[self.group_type]
                'string': self._get_selection_field_string('group_type', self.group_type)
            },
            'group_ranking_id': {
                'id': self.group_ranking_id.id,
                'name': self.group_ranking_id.name,
                'code': self.group_ranking_id.code,
            },
            'group_assessment_id': {
                'id': self.group_assessment_id.id,
                'name': self.group_assessment_id.name,
                'code': self.group_assessment_id.code,
            },
            'category_id': {
                'id': self.category_id.id,
                'name': self.category_id.name
            },
            'state': {
                'value': self.state,
                'string': self._get_selection_field_string('state', self.state)
            }
        }

    def _prepare_domain_for_list(self, filter_conditions=None):
        """

        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}

        domain = []
        keyword = filter_conditions.get('keyword')
        if keyword is not None and keyword:
            domain = models.expression.AND([domain, ['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)]])

        period_id = filter_conditions.get('period_id')
        if period_id is not None:
            domain = models.expression.AND([domain, [('period_id', '=', period_id)]])

        category_id = filter_conditions.get('category_id')
        if category_id is not None:
            domain = models.expression.AND([domain, [('category_id', '=', category_id)]])

        state = filter_conditions.get('state')
        if state is not None:
            domain = models.expression.AND([domain, [('state', '=', state)]])

        group_type = filter_conditions.get('group_type')
        if group_type is not None:
            domain = models.expression.AND([domain, [('group_type', '=', group_type)]])

        return domain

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

    def update_assessment_group(self, data, group_id):
        """

        @param data:
        @param group_id:
        @return:
        """
        if group_id is None:
            raise MissingError('Chưa nhập mã nhóm đánh giá!')
        if not 'group_type' in data:
            raise MissingError('Chưa nhập loại nhóm đánh giá!')
        voc_group = None
        if data['group_type'] == 'assessment':
            voc_group = self.sudo().search([('id', '=', group_id)]).group_assessment_id.update_assessment_group(data)
        elif data['group_type'] == 'ranking':
            voc_group = self.sudo().search([('id', '=', group_id)]).group_ranking_id.update_ranking_group(data)
        return voc_group

    def create_groups(self, data):
        """
        For api
        @return:
        """
        if not len(data):
            raise MissingError(_("Data Input Is Not Enough To Create Assessment Group!"))
        self.env['voc.ass_group'].create_assessment_group(data)
        self.env['voc.ranking_group'].create_ranking_group(data)

        return _("Create Groups Successful.")

    def get_detail_group(self, group_id):
        """

        @param group_id:
        @return:
        """
        group = self.browse(group_id)
        if not group:
            raise ValidationError(_("Can Not Find Group In System!"))

        if group.group_type == 'assessment':
            result = self.env['voc.ass_group'].get_detail_assessment_group(group.group_assessment_id)
            result.update(id=group.id, group_type='assessment')
        else:
            result = self.env['voc.ranking_group'].get_detail_ranking_group(group.group_ranking_id)
            result.update(id=group.id, group_type='ranking')

        return result

    def action_done(self, group_id, group_type):
        if not group_id:
            raise MissingError('Chưa nhập mã nhóm đánh giá!')
        if not group_type:
            raise MissingError('Chưa nhập loại nhóm đánh giá!')
        voc_group = None
        if group_type == 'assessment':
            voc_group = self.env['voc.ass_group'].search([('id', '=', group_id)])
        elif group_type == 'ranking':
            voc_group = self.env['voc.ranking_group'].search([('id', '=', group_id)])
        if not voc_group:
            raise MissingError(f"Mã nhóm đánh giá với ID {group_id} không tồn tại trong hệ thống!")
        return voc_group.action_done()
