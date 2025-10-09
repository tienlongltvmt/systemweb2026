# -*- coding:utf-8 -*-

from odoo import fields, models, _, api


class KPIMasterDataCreateRequestRule(models.Model):
    _name = 'kpi.masterdata.create.request.rule'
    _description = 'Cấu hình tạo trình hồ sơ'
    _inherit = ['mail.thread']

    # key filter
    author_department_id = fields.Many2one('hr.department',
                                           string='Author Department',
                                           required=True)
    responsible_department_id = fields.Many2one('hr.department',
                                                string='Responsible Department')
    responsible_employee_id = fields.Many2one('hr.employee',
                                              string='Responsible Employee')
    active = fields.Boolean('Active', default=True)
    valid_from = fields.Date('Valid From')
    valid_to = fields.Date('Valid To')
    year = fields.Integer('Year', required=True)
    month = fields.Selection(selection=[('1', _('Tháng 1')),
                                        ('2', _('Tháng 2')),
                                        ('3', _('Tháng 3')),
                                        ('4', _('Tháng 4')),
                                        ('5', _('Tháng 5')),
                                        ('6', _('Tháng 6')),
                                        ('7', _('Tháng 7')),
                                        ('8', _('Tháng 8')),
                                        ('9', _('Tháng 9')),
                                        ('10', _('Tháng 10')),
                                        ('11', _('Tháng 11')),
                                        ('12', _('Tháng 12')), ],
                             string=_('Tháng'))
    type = fields.Selection(selection=[('objective', _('Mục tiêu')),
                                       ('plan', _('Kế hoạch')),
                                       ('assign', _('Bảng giao')),
                                       ('result', _('Đánh giá'))],
                            string=_('Đối tượng'), required=True)
    # value
    assign_department_id = fields.Many2one('hr.department',
                                           string='Assign Department',
                                           required=True)
    service_id = fields.Many2one('generic.service', string='Nhóm chức năng',
                                 required=True)
    type_id = fields.Many2one('request.type', string='Chức năng nhiệm vụ',
                              required=True)
    category_id = fields.Many2one('request.category', string='Loại công việc',
                                  required=True)
    document_type_id = fields.Many2one('bas.document.type',
                                       string='Loại hồ sơ', required=True)
    request_type = fields.Selection(
        [('cms', 'CMS'), ('service_desk', 'Service Desk'), ('task', 'Task'),
         ('project', 'Project')], default='cms',
        string='Type of request', required=True)
    request_name = fields.Char(string='Request Name')

    @api.model
    def _prepare_rule_config_domain(self, department_id, employee_id, year,
                                    month, type):
        domain = []
        if year:
            domain.append(('year', '=', year))
        if month:
            domain.append(('month', '=', month))
        if type:
            domain.append(('type', '=', type))
        if employee_id:
            domain.append(('responsible_employee_id', '=', employee_id))
        if department_id:
            domain.extend(['|', ('author_department_id', '=', department_id),
                           ('responsible_department_id', '=', department_id)])
        return domain

    def get_name_request(self, year, month, version):
        request_name_items = []
        if self.request_name:
            request_name_items.append(self.request_name)
        if self.type:
            request_name_items.append(self.get_object_type_name(self.type))
        if self.author_department_id:
            request_name_items.append(self.author_department_id.code)
        if year:
            request_name_items.append(str(year))
        if month:
            request_name_items.append(str(month))
        if version:
            request_name_items.append(version)
        return '-'.join(request_name_items)

    def get_object_type_name(self, type):
        if type == 'objective':
            return 'MT'
        elif type == 'plan':
            return 'KH'
        elif type == 'assign':
            return 'BG'
        elif type == 'result':
            return 'ĐG'
        else:
            return ''

    def _prepare_base_request_vals(self):
        assign_user_id = False
        default_assign_config = self.env['request.request'].default_assign_user(self.type_id.id, self.category_id.id, self.assign_department_id.id, [])
        if default_assign_config and isinstance(default_assign_config, dict) and 'user_id' in default_assign_config and isinstance(default_assign_config.get('user_id'), dict):
            assign_user_id = default_assign_config.get('user_id', {}).get('id', False)
        return {
            "category_id": self.category_id.id,
            "service_id": self.service_id.id,
            "type_id": self.type_id.id,
            "user_id": assign_user_id,
            "document_type_id": self.document_type_id.id if self.document_type_id else False,
            "date_created": fields.Datetime.now(),
            "type": self.request_type,
            "author_department_id": self.author_department_id.id,
            "created_by_id": self.env.uid,
            "assign_department_id": self.assign_department_id.id,
            "default_impact": "1",
            "default_urgency": "1"
        }
