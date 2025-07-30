# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression


class HrDepartment(models.Model):
    _inherit = 'hr.department'

    service_id = fields.Many2one('generic.service')
    service_ids = fields.Many2many(comodel_name='generic.service', relation='generic_service_department_rel',
                                   column1='department_id', column2='service_id', string=_('Service Category'))

    org_level = fields.Integer(string="Org level", default=1)
    name_short = fields.Char(string='Abbreviations')
    company_code = fields.Char(string='Company code')
    company_code_name = fields.Char(string='Company code name')
    group_code = fields.Char(string='Group Code')
    group_code_name = fields.Char(string='Group Name')
    attribute_value_ids = fields.Many2many('bas.attribute.value', 'department_attribute_value_rel', 'department_id', 'value_id', string='Submission group')

    @api.model
    def name_search(self, name='', args=None, operator='ilike', limit=100):
        name1 = super(HrDepartment, self).name_search(name=name, args=args, operator=operator, limit=limit)
        name2 = list()
        if name:
            name2 = self.search([('code', 'ilike', name)], limit=limit).name_get()
        return list(set(name1) | set(name2))[:limit]

    @api.model
    def create(self, vals):
        # if 'parent_id' in vals:Ba
        #     parent_department = self.browse(vals['parent_id'])
        #     vals['service_id'] = parent_department.service_id.id
        res = super(HrDepartment, self).create(vals)
        return res

    def write(self, val):
        # if 'parent_id' in val:
        #     parent_department = self.browse(val['parent_id'])
        #     val['service_id'] = parent_department.service_id.id
        return super(HrDepartment, self).write(val)

    def update_nhomtrinh(self):
        def get_all_childs(department_id):
            res = self.env['hr.department']
            root_department_id = department_id
            while root_department_id.sudo().mapped('child_ids'):
                res |= root_department_id.sudo().mapped('child_ids')
                root_department_id = root_department_id.sudo().mapped('child_ids')
            return res

        department_ids = self.env['hr.department'].sudo().search([('org_level', '=', 4), ('child_ids', '!=', False)])
        if department_ids:
            for r in department_ids:
                get_all_childs(r).sudo().write({'attribute_value_ids': [(6, False, r.attribute_value_ids.ids)]})

    def _get_all_childs(self):
        departments = self
        for r in self:
            departments |= r.child_ids._get_all_childs()
        return departments

    def _get_all_parent(self):
        departments = self
        for r in self:
            departments |= r.parent_id._get_all_parent()
        return departments

    def get_name_above_tow_levels(self):
        name = self.name
        if self.parent_id:
            name = '{}/{}'.format(self.parent_id.name, name)
            if self.parent_id.parent_id:
                name = '{}/{}'.format(self.parent_id.parent_id.name, name)
        return name
