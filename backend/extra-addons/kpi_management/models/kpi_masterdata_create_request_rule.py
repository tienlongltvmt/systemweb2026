# -*- coding:utf-8 -*-

from odoo import fields, models, _, api


class KPIMasterDataCreateRequestRule(models.Model):
    _name = 'kpi.masterdata.create.request.rule'
    _description = 'Cấu hình tạo tờ trình'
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
    year = fields.Integer('Year')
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
    attribute_value_ids = fields.Many2many('bas.attribute.value',
                                           'create_request_rule_config_attribute_value_rel',
                                           'config_id',
                                           'value_id',
                                           string='Giá trị thuộc tính')
    expect_work_result = fields.Char(string="Kết quả công việc mong muốn")
    request_text = fields.Html(string="Nội dung")

    @api.model
    def _prepare_rule_config_domain(self, department_id, employee_id, year,
                                    month, type):
        domain = []
        # if year:
        #     domain.append(('year', '=', year))
        # if month:
        #     domain.append(('month', '=', month))
        if type:
            domain.append(('type', '=', type))
        # if employee_id:
        #     domain.append(('responsible_employee_id', '=', employee_id))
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

    def _prepare_base_request_vals(self, edit_type=''):
        assign_user_id = False
        assign_department_id = False
        attribute_ids = []
        attribute_value_ids = []
        if edit_type == 'month':
            attribute_value_code_param = 'monthly_period_edit_type_attribute_code'
        elif edit_type == 'year':
            attribute_value_code_param = 'yearly_period_edit_type_attribute_code'
        else:
            attribute_value_code_param = False
        if attribute_value_code_param:
            attribute_value_code = self.env['ir.config_parameter'].sudo().get_param(attribute_value_code_param, False)
            if attribute_value_code:
                attribute_value = self.env['bas.attribute.value'].search([('code', '=', attribute_value_code)], limit=1)
                if attribute_value:
                    attribute_value_ids = [attribute_value.id]
                    attribute_ids = [attribute_value.attribute_id.id]
        if self.attribute_value_ids:
            attribute_ids += self.attribute_value_ids.mapped('attribute_id').ids
            attribute_value_ids += self.attribute_value_ids.ids
        has_workflow = self.env['request.request'].has_workflow(type_id=self.type_id.id, category_id=self.category_id.id, attribute_ids=attribute_ids, attribute_value_ids=attribute_value_ids)
        if not has_workflow:
            assign_department_id = self.assign_department_id.id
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
            "list_attribute_id": attribute_ids,
            "list_attribute_value_id": attribute_value_ids,
            "assign_department_id": assign_department_id,
            "default_impact": "1",
            "request_text": self.request_text,
            "expect_work_result": self.expect_work_result,
            "default_urgency": "1"
        }
