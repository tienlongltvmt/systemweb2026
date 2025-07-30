# Created by trananhdung on 06/10/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _
from odoo.exceptions import ValidationError, MissingError
from odoo.exceptions import AccessDenied


class VocAssGroup(models.Model):
    """
    Nhóm đánh giá
    """
    _name = 'voc.ass_group'
    _parent_name = 'parent_id'
    _description = 'Survey Department Group'

    name = fields.Char(string=_('Name'))
    code = fields.Char(string=_('Code'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'), required=True)
    parent_id = fields.Many2one(comodel_name='voc.ass_group', string=_('Parent Group'))
    child_ids = fields.One2many(comodel_name='voc.ass_group', string=_('Sub-Groups'), inverse_name='parent_id')
    org_department_id = fields.Many2one(comodel_name='hr.department', string=_('Parent Department'))
    org_id = fields.Char(string=_('Org ID'), related='org_department_id.code')
    detail_ids = fields.One2many(comodel_name='voc.ass_group.detail', inverse_name='group_id', string=_('Details'))
    state = fields.Selection(selection=[('processing', _('Processing')), ('done', _('Done'))],
                             string=_('Status'), default='processing')

    def _get_published_model_action(self):
        published_model_action = super(VocAssGroup, self)._get_published_model_action()
        published_model_action.extend([
            'clone_groups',
            # 'get_assessment_assignments',
            # "save_assessment_assignments"
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(VocAssGroup, self)._get_model_action_permissions()
        published_action_permissions.update({
            'clone_groups': ['sz_voc.res_permissions_voc_manage_master_data'],
            # 'get_assessment_assignments': ['sz_voc.res_permissions_voc_assess_assessment'],
            # 'save_assessment_assignments': ['sz_voc.res_permissions_voc_manage_master_data']
        })
        return published_action_permissions

    def action_done(self):
        """

        @return:
        """
        return self.write({'state': 'done'})

    def action_back(self):
        """

        @return:
        """
        return self.write({'state': 'processing'})

    def _prepare_assessment_group_detail_vals(self, department):
        return {
            'group_id': self.id,
            'recommended_department_id': department.id,
            'confirmed_department_id': department.id
        }

    def button_generate_group_details(self):
        """

        @return:
        """
        self.ensure_one()
        group_detail_model = self.env['voc.ass_group.detail']
        departments = self.period_id._get_available_departments() & self.org_department_id.child_ids
        detail_vals = []
        for department in departments:
            existed_detail = group_detail_model.search(
                [('group_id', '=', self.id),
                 ('recommended_department_id', '=', department.id)]
            )
            if existed_detail.ids:
                continue
            detail_vals.append(self._prepare_assessment_group_detail_vals(department))

        details = self.env['voc.ass_group.detail'].create(detail_vals)
        if details.ids:
            details.create_assignment_rules()
        return details

    def action_generate_assignment_rules(self):
        """

        @return:
        """
        return self.detail_ids.create_assignment_rules()

    def button_generate_assignment_rules(self):
        """

        @return:
        """
        return self.action_generate_assignment_rules()

    def create_assessment_group(self, data):
        """
        For api
        @return:
        """
        period_id = data.get('period_id', False)
        if not period_id or not isinstance(period_id, int):
            raise ValueError(_('Period ID for searching assessment must be integer!'))
        ass_period = self.env['voc.ass_period'].search([('id', '=', period_id)], limit=1)
        if not ass_period:
            raise ValidationError(_("Can Not Find Assessment Period In System!"))

        # Model: Voc.ass_group
        group_assessment = data.get('group_assessment', False)
        if not group_assessment:
            raise MissingError(_("Data Input Is Not Enough To Create Assessment Group!"))

        for ass_rec in group_assessment:
            ass_name = ass_rec.get('name', False)
            if not ass_name:
                raise MissingError(_("Name Assessment Group Is Blank!"))

            ass_code = ass_rec.get('code', False)
            if not ass_code:
                raise MissingError(_("Code Assessment Group Is Blank!"))

            ass_org_department_id = ass_rec.get('org_department_id', False)
            if ass_org_department_id:
                search_ass_org_department_id = self.env['hr.department'].search([('id', '=', ass_org_department_id)],
                                                                                limit=1)
                if not search_ass_org_department_id:
                    raise ValidationError(_("Can Not Find Parent Department Assessment Group In System!"))

            ass_detail_ids = []
            ass_department_ids = ass_rec.get('department_ids', False)
            if ass_department_ids:
                ass_depart_ids = self.env['hr.department'].search([('id', 'in', ass_department_ids)])
                if not ass_depart_ids or len(ass_department_ids) != len(ass_depart_ids):
                    raise ValidationError(_("Can Not Find Department Details Assessment Group In System!"))
                for rec in ass_depart_ids.ids:
                    ass_group_detail = self.env['voc.ass_group.detail'].create({
                        'recommended_department_id': rec,
                        'confirmed_department_id': rec
                    })
                    ass_detail_ids.append(ass_group_detail.id)

            ass_group = self.env['voc.ass_group'].create({
                'name': ass_name,
                'code': ass_code,
                'period_id': period_id,
                'org_department_id': ass_org_department_id if ass_org_department_id else None,
                'detail_ids': [(6, 0, ass_detail_ids)] if ass_department_ids else None
            })
            if not ass_group:
                raise ValidationError("Create New Assessment Group Is Failed!")

    def update_assessment_group(self, data):
        """
        For api
        @param data:
        @return:
        """
        domain = {}
        if 'name' in data:
            domain.update(name=data['name'])
        if 'code' in data:
            if self.search([('id', '!=', self.id), ('code', '=', data['code'])]):
                raise MissingError(f"Mã nhóm đánh giá {data['code']} đã tồn tại trong hệ thống!")
            domain.update(code=data['code'])
        if 'org_department_id' in data:
            domain.update(org_department_id=data['org_department_id'])
        if 'department_ids' in data:
            self.search([('id', '=', self.id)]).detail_ids.unlink()
            for department_id in data['department_ids']:
                department = self.env['hr.department'].search([('id', '=', department_id)])
                if not department:
                    raise MissingError(f"Mã phòng ban với ID {department_id} không tồn tại trong hệ thống!")
                if not self.env['voc.ass_group.detail'].search([('group_id', '=', self.id), ('confirmed_department_id.id', '=', department_id)]):
                    self.env['voc.ass_group.detail'].create(self._prepare_assessment_group_detail_vals(department))
                else:
                    self.write({'confirmed_department_id': department_id})
        return self.search([('id', '=', self.id)]).write(domain)

    def get_list(self, filter_conditions=None, limit=20, page=1, order='date_from desc'):
        """
        Using for API list all assessment group or filter with filter_conditions
        @param filter_conditions:
               ex: {
                       "keyword": string,
                       "period_id": int,
                       "state"
                    }
        @param limit:
        @param page:
        @param order:
        @return:
        """
        pass

    def _get_info(self):
        pass

    def get_detail_assessment_group(self, group):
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
                'id': None,
                'name': None,
            },
            'department_ids': department_ids,
        }

    def clone_groups(self, ass_period_id, ranking_group_ids, assessment_group_ids):
        """

        @param:
            params: {ass_period_id: id ,ranking_group_ids: [], assessment_group_ids: []}

        @return:
        """
        ass_period = self.env['voc.ass_period'].search([('id', '=', ass_period_id)])
        ranking_groups = self.env['voc.ranking_group'].search([('id', 'in', ranking_group_ids)])
        assessment_groups = self.env['voc.ass_group'].search([('id', 'in', assessment_group_ids)])
        data_ranking_groups = []
        data_assessment_groups = []
        for ranking_group in ranking_groups:
            data_ranking_groups.append({
                    'id': ranking_group.id,
                    'name': ranking_group.name,
                    'code': ranking_group.code,
                    'departments': ranking_group.org_department_id.get_subdepartment_tree(ass_period_id, ranking_group.org_department_id.id, ranking_group.category_id.id) if ranking_group.org_department_id else []

            })
        for assessment_group in assessment_groups:
            data_assessment_groups.append({
                'id': assessment_group.id,
                'name': assessment_group.name,
                'code': assessment_group.code,
                'departments': assessment_group.org_department_id.get_subdepartment_tree(ass_period_id, assessment_group.org_department_id.id) if assessment_group.org_department_id else []

            })
        return {
            'period': {
                'id': ass_period.id,
                'name': ass_period.name,
                'code': ass_period.code
            },
            'group_rankings': data_ranking_groups,
            'group_assessments': data_assessment_groups
        }

    def get_assessment_assignments(self, group_id):
        """
        @param:
            "group_id": int,
        @return:
            response: [{
             "id": int, // id của bản ghi assignment
             "response_department_id": {id, name, code},
             "target_department_id": {id, name, code},
             "employee_id": {id, name, email},
             "level": {value, string}
             "allow": boolean  // nếu status == 'allow' thì giá trị = True
            ]
        """
        group = self.env['voc.group'].search([('id', '=', group_id)])
        if not group.id:
            raise MissingError(_('Assessment Group with ID %s not found in system!') % group_id)

        # To update assignment rules with new config when show in FE
        # Don't worry about calling the function multiple times because it's good enough to handle this case
        assessment_group = group.group_assessment_id
        assessment_group.detail_ids.create_assignment_rules()
        # assessment_group = self.env['voc.ass_group'].search([('id', '=', group_id)])
        # assessment_group.detail_ids.create_assignment_rules()

        data = []
        for detail in assessment_group.detail_ids:
            for i in detail.assignment_ids:
                data.append({
                    'id': i.id,
                    'response_department_id': {
                        'id': i.response_department_id.id,
                        'code': i.response_department_id.code,
                        'name': i.response_department_id.name,
                        'parent': {
                            'id': i.response_department_id.parent_id.id,
                            'code': i.response_department_id.parent_id.code,
                            'name': i.response_department_id.parent_id.name
                        } if i.response_department_id else False
                    },
                    'target_department_id': {
                        'id': i.target_department_id.id,
                        'code': i.target_department_id.code,
                        'name': i.target_department_id.name,
                        'parent': {
                            'id': i.target_department_id.parent_id.id,
                            'code': i.target_department_id.parent_id.code,
                            'name': i.target_department_id.parent_id.name
                        } if i.target_department_id else False
                    },
                    'employee_id': {
                        'id': i.employee_id.id,
                        'code': i.employee_id.barcode,
                        'name': i.employee_id.name
                    },
                    'level': {'value': i.level,
                              'string': 'Phiếu chính' if i.level == '1' else 'Phiếu thành phần'},
                    # 'level': {'value': i.voters_id.id,
                    #           'string': i.voters_id.name},
                    'allow': True if i.status == 'allow' else False
                })
        return data

    def save_assessment_assignments(self, group_id, data):
        if not len(data):
            raise MissingError(_("Data Input Is Not Enough To Save Assessment Assignments!"))

        group = self.browse(group_id)
        if not group:
            raise ValidationError(_("Can Not Find Group In System!"))

        for assignment in data:
            assign_id = assignment.get('id', False)
            if not assign_id:
                raise ValidationError(_("Assessment Assignments ID Is Blank!"))
            ass_assign = self.env['voc.ass_assignment'].search([('id', '=', assign_id)], limit=1)
            if not ass_assign:
                raise ValidationError(_("Assessment Assignments with ID %s is not found in system!") % assign_id)
            allow = assignment.get('allow', None)
            ass_assign.write({'status': "allow" if allow else "deny"})
        return "Assessment Assignments Successful."


class VocAssGroupDetail(models.Model):
    _name = 'voc.ass_group.detail'
    _description = 'Voc Ass Group Detail'

    group_id = fields.Many2one(comodel_name='voc.ass_group', string=_('Assessment Group'))
    period_id = fields.Many2one(comodel_name='voc.ass_period', string=_('Assessment Period'),
                                related='group_id.period_id')
    recommended_department_id = fields.Many2one(comodel_name='hr.department', required=False,
                                                string=_('Recommended Department'))
    confirmed_department_id = fields.Many2one(comodel_name='hr.department', required=True,
                                              string=_('Confirmed Department'))
    assignment_ids = fields.Many2many(comodel_name='voc.ass_assignment',
                                      relation='voc_ass_group_detail_assignment_rel',
                                      column1='group_detail_id', column2='assignment_id',
                                      string=_('Assignment Details'))

    def create_assignment_rules(self):
        """

        @return:
        """
        group = self.mapped('group_id')
        if len(group.ids) > 1:
            raise ValidationError(_('Cannot generate assignment for more than one assessment groups at time'))

        departments = group.detail_ids.mapped('confirmed_department_id')
        assignment_rules = self.env['voc.ass_assignment']

        for d in self:
            assignment_rules |= d._create_assignment_rules(departments)
        return assignment_rules

    def _prepare_new_assignment_vals(self, target_department, delegate_detail):
        """

        @param target_department: hr.department()
        @param delegate_detail: voc.delegate.detail()
        @return:
        """
        return {
            'group_detail_ids': [(4, self.id)],
            'period_id': self.period_id.id,
            'employee_id': delegate_detail.confirmed_employee_id.id,
            'level': delegate_detail.level,
            'voters_id': delegate_detail.voters_id.id,
            'response_department_id': self.confirmed_department_id.id,
            'target_department_id': target_department.id
        }

    def _create_assignment_rules(self, target_departments):
        """
        Create assignment rules for each detail
        @return:
        """
        self.ensure_one()
        target_departments = target_departments - self.confirmed_department_id
        assignment_model = self.env['voc.ass_assignment']
        delegate_details = self.period_id._get_delegates_by_department(self.confirmed_department_id)
        # if not any([d.level == '1' for d in delegate_details]):
        #     raise ValidationError(_('You must config at least one important voter for department %s')
        #                           % self.confirmed_department_id.name)
        new_rule_vals = []
        existed_rules = self.env['voc.ass_assignment']
        for d in delegate_details:
            for target_department in target_departments:
                existed_rule = assignment_model.search([
                    ('period_id', '=', self.period_id.id),
                    ('employee_id', '=', d.confirmed_employee_id.id),
                    ('response_department_id', '=', self.confirmed_department_id.id),
                    ('target_department_id', '=', target_department.id)]
                )
                if existed_rule.id:
                    # If another group's detail have defined a rule for this case,
                    # we just link it to this group's detail
                    if existed_rule.id not in self.assignment_ids.ids:
                        existed_rules |= existed_rule
                else:
                    new_rule_vals.append(
                        self._prepare_new_assignment_vals(
                            target_department=target_department,
                            delegate_detail=d
                        )
                    )

        if existed_rules.ids:
            self.write({'assignment_ids': [(4, eid.id) for eid in existed_rules]})

        if new_rule_vals:
            existed_rules |= assignment_model.create(new_rule_vals)

        return existed_rules
