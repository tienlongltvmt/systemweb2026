from odoo import models, fields, api, _


class HrEmployeeRank(models.Model):
    _name = "hr.employee.rank"
    _description = 'Hr Employee Rank'
    _order = 'priority'

    _response_fields = ['id', 'name', 'code']

    name = fields.Char(string='Cấp', compute='_compute_name', store=True)
    code = fields.Char(string='Code')
    rank_group_id = fields.Many2one('hr.employee.rank.group')
    priority = fields.Integer(string='Priority')

    @api.depends('code')
    def _compute_name(self):
        for rec in self:
            if not rec.code or not rec.rank_group_id:
                rec.name = False
                continue

            rec.name = "{}".format(rec.rank_group_id.code + rec.code)


class HrEmployeeRankGroup(models.Model):
    _name = "hr.employee.rank.group"
    _description = 'Hr Employee Rank Group'
    _order = 'name'

    _response_fields = ['id', 'name', 'code']

    name = fields.Char(string='Cấp nhân sự', compute='_compute_name', store=True)
    code = fields.Char(string='Code')
    rank_ids = fields.One2many('hr.employee.rank', 'rank_group_id', string='Cấp bậc')

    def _get_published_model_action(self):
        published_model_action = super(HrEmployeeRankGroup, self)._get_published_model_action()
        published_model_action.extend([
            'list_rank_group',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(HrEmployeeRankGroup, self)._get_model_action_permissions()
        published_action_permissions.update({
            'list_rank_group': ['sz_user_roles.res_permissions_general_general'],

        })
        return published_action_permissions

    @api.depends('code')
    def _compute_name(self):
        for rec in self:
            if not rec.code:
                rec.name = False
                continue

            rec.name = "Cấp {}".format(rec.code)

    def list_rank_group(self, filter_conditions, limit=20, page=1, sort=False):
        domain = []
        keyword = filter_conditions.get('keyword', False)
        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('code', 'ilike', keyword.strip())])
        offset = limit * (page - 1)

        rankgroups = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search(domain, count=True)

        data = []
        for r_g in rankgroups:
            data.append({
                'id': r_g.id,
                'name': r_g.name,
                'code': r_g.code
            })
        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
        }