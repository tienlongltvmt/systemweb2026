from odoo import models, api


class RequestRequest(models.Model):
    _inherit = 'request.request'

    # khanh confirm bo
    # @api.onchange('partner_department_id', 'type_id', 'category_id')
    # def _onchange_partner_department_id(self):
    #     res = super(RequestRequest, self)._onchange_partner_department_id()
    #     for r in self:
    #         if r.partner_department_id:
    #             user_ids = r.partner_department_id.member_ids.mapped('user_id').ids or list()
    #             user_rule_ids = self.env['generic.assign.policy'].search([('type_id', '=', r.type_id.id)]).mapped(
    #                 'rule_ids').filtered(lambda l: l.department_id == r.partner_department_id and l.categ_ids in r.category_id).mapped('assign_user_id').ids
    #             if user_rule_ids:
    #                 r.s_user_id = user_rule_ids[0]
    #                 return {'domain': {'s_user_id': [('id', 'in', user_rule_ids)]}}
    #             elif r.s_user_id and r.s_user_id.id not in user_ids:
    #                 r.s_user_id = False
    #                 return {'domain': {'s_user_id': [('id', 'in', user_ids)]}}
    #             else:
    #                 return {'domain': {'s_user_id': [('id', 'in', user_ids)]}}
    #         else:
    #             return {'domain': {'s_user_id': [('id', '=', 0)]}}
    #     return res
