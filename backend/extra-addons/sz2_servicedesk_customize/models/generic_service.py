# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError


class GenericService(models.Model):
    _inherit = 'generic.service'
    _order = 'code'

    # time_active = fields.Date(string="Time active")
    from_active = fields.Date(string="From active", default=lambda self: fields.Datetime.now())
    to_active = fields.Date(string="To active", default="9998-12-31")
    department_ids = fields.Many2many(comodel_name='hr.department', relation='generic_service_department_rel',
                                      column1='service_id', column2='department_id', string=_('Departments'))
    undefined = fields.Boolean('Other generic service', default=False)

    @api.constrains('from_active', 'to_active')
    def _from_active_lower_to_active(self):
        if self.from_active > self.to_active:
            raise ValidationError(_("The from active must be lower than to active."))
        if self.to_active < fields.Date.today():
            raise ValidationError(_("The to active must be greater than to day."))

    @api.model
    def _scheduler_inactive_by_to_active(self):
        # inactive Nhóm chức năng, Loại công việc, Chủ đề công việc, Worklist, Danh mục kết quả, Giá trị thuộc tính khi hết hiệu lực
        service_ids = self.env['generic.service'].search([
            ('active', '=', True),
            ('to_active', '<', fields.Date.today()),
        ])
        type_ids = self.env['request.type'].search([
            ('active', '=', True),
            ('to_active', '<', fields.Date.today()),
        ])
        category_ids = self.env['request.category'].search([
            ('active', '=', True),
            ('to_active', '<', fields.Date.today()),
        ])
        # worklist_ids = self.env['bas.worklist'].search([
        #     ('active', '=', True),
        #     ('to_active', '<', fields.Date.today()),
        # ])
        # deliverables_ids = self.env['bas.deliverables'].search([
        #     ('active', '=', True),
        #     ('to_active', '<', fields.Date.today()),
        # ])
        attribute_ids = self.env['bas.attribute.value'].search([
            ('active', '=', True),
            ('to_active', '<', fields.Date.today()),
        ])
        reason_ids = self.env['bas.reason'].search([
            ('active', '=', True),
            ('to_active', '<', fields.Date.today()),
        ])

        service_ids.write({'active': False})
        type_ids.write({'active': False})
        category_ids.write({'active': False})
        # worklist_ids.write({'active': False})
        # deliverables_ids.write({'active': False})
        attribute_ids.write({'active': False})
        reason_ids.write({'active': False})