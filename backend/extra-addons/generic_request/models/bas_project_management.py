from odoo import models, fields, api, _
from odoo.exceptions import ValidationError


class BasProjectManagement(models.Model):
    _name = "bas.project.management"
    _description = 'Bas Project Management'
    _inherit = [
        'mail.thread',
        'mail.activity.mixin',
    ]

    code = fields.Char(string='Project Code', required=False, copy=False, help="\n -Mã dự án cấp 1 gồm 4 ký tự: GXXX, trong đó G tương ứng với "
                                                                               "mã cấp 1/Profit Center Group, XXX là 3 số lũy tiến từ 001-999."
                                                                               "\n -Mã cấp 2 (mã tiểu dự án) gồm 4 ký tự:YYYY, từ 0001-9999."
                                                                               " \n -Mã cấp 3 (hạng mục/công trình), quy ước: 08 ký tự dưới dạng AAYYYYZZ"
                                                                               "\n AA: Thuộc tính của dự án, trong đó:"
                                                                               "\n BD: hạng mục hình thành BĐS để bán;"
                                                                               "\n XD: hạng mục hình thành tài sản cố định;"
                                                                               "\n Tx: dự án thực hiện bởi tổng thầu, x là số thứ tự của tổng thầu;"
                                                                               "\n YYYY: Mã tiểu dự án cấp 2 (được lấy theo mã tiếu dự án cấp 2 ở trên)"
                                                                               "\n ZZ: Đánh số thứ tự lần lượt theo từng hạng mục công trình của tiểu dự án cấp 2")
    name = fields.Char(string='Project Name')
    project_level = fields.Selection([('01', '01. Dự án trọng điểm cấp tập đoàn'), ('02', '02. Dự án cấp khối'), ('03', '03. Dự án cấp vùng'), ('04', '04. Dự án cấp đơn vị')],
                                     default='01',
                                     string='Project Level', help="Determines level of project")
    parent_id = fields.Many2one('bas.project.management', string='Parent Project', index=True)
    child_ids = fields.One2many('bas.project.management', 'parent_id', string='Child Project')
    company_id = fields.Many2one('res.company', string='Company', index=True, default=lambda self: self.env.company)
    department_id = fields.Many2one('hr.department', string='Department')
    project_type = fields.Char(string='Project Type')
    type_id = fields.Many2one('request.type', 'Type', index=True, required=False, ondelete="restrict", tracking=True, help="Type of project")
    active_date_from = fields.Date(string='Active Date From', default=lambda self: fields.Datetime.now())
    active_date_to = fields.Date(string='Active Date To', default="9998-12-31")
    estimate_start_date = fields.Date(string='Estimate start date')
    estimate_end_date = fields.Date(string='Estimate end date')
    actual_start_date = fields.Date(string='Actual start date', readonly=True)
    actual_end_date = fields.Date(string='Actual end date', readonly=True)
    active = fields.Boolean(string='Active', default=True)
    parent_domain_ids = fields.Many2many('bas.project.management', compute='get_parent_domain')
    project_employee_ids = fields.One2many('bas.project.employee', 'project_management_id', string='Employee', copy=True)
    employee_domain_ids = fields.Many2many('hr.employee', compute='get_employee_domain_ids', store=True)
    is_dtxdcb_project = fields.Boolean(string='Is ĐTXDCB Project')
    state = fields.Selection([('draft', 'Draft'), ('waiting_approve', 'Waiting Approve'), ('approved', 'Project Approved'), ('completed', 'Project Completed')], string='State',
                             default='draft')
    request_ids = fields.One2many('request.request', 'project_management_id', string='Employee')
    project_count_request = fields.Integer('Request Count', compute='_compute_project_count_request')

    @api.depends('request_ids')
    def _compute_project_count_request(self):
        for rec in self:
            rec.project_count_request = len(rec.request_ids)

    def create_task_from_project(self):
        self.ensure_one()
        ctx = {
            'default_project_management_id': self.id,
        }
        action = self.env['request.request'].get_action_by_xmlid(
            'generic_request.action_request_window',
            context=ctx,
            domain=[('request_id', '=', self.id)])
        action['view_mode'] = 'form'
        action['views'] = [(False, 'form')]
        return action

    def view_request_from_project(self):
        self.ensure_one()
        return {
            'name': 'Requests',
            'type': 'ir.actions.act_window',
            'view_mode': 'tree,form',
            'res_model': 'request.request',
            'domain': [('id', 'in', self.request_ids.ids)],
            'target': 'current',
            # 'view_id': self.env.ref('generic_request.view_request_request_form') and self.env.ref('generic_request.view_request_request_form').id or False,
            # 'context': {'default_project_management_id': self.id},
        }

    def action_confirm(self):
        self.write({'state': 'waiting_approve'})

    def action_approve(self):
        self.write({'state': 'approved', 'actual_start_date': fields.Datetime.now()})

    def action_complete(self):
        self.write({'state': 'completed', 'actual_end_date': fields.Datetime.now()})

    def action_set_draft(self):
        self.write({'state': 'draft'})

    @api.depends('project_employee_ids')
    def get_employee_domain_ids(self):
        employee_ids = []
        for line in self.project_employee_ids:
            if line.employee_id:
                employee_ids.append(line.employee_id.id)
        self.employee_domain_ids = [(6, False, employee_ids)]

    @api.onchange('active')
    def onchange_active(self):
        current_id = self.id
        if current_id:
            list_ids = self.search([('id', '!=', current_id)])
            return {'domain': {'parent_id': [('id', 'in', list_ids.ids)]}}
        else:
            list_ids = self.search([])
            return {'domain': {'parent_id': [('id', 'in', list_ids.ids)]}}

    def get_parent_domain(self):
        current_id = self.id
        if current_id:
            list_ids = self.search([('id', '!=', current_id)])
            self.parent_domain_ids = [(6, False, list_ids.ids)]
        else:
            list_ids = self.search([])
            self.parent_domain_ids = [(6, False, list_ids.ids)]

    @api.depends('name', 'code')
    def name_get(self):
        res = []
        for record in self:
            value = '[' + (record.code or '') + ']' + ' ' + (record.name or '')
            res.append((record.id, value))
        return res

    @api.onchange('project_level')
    def onchange_return_domain_parent_id(self):
        current_ids = self.ids
        if self.project_level and self.code and not self.parent_id:
            self.code = self.project_level + self.code[2:]
        return {'domain': {'parent_id': [('id', 'not in', current_ids)]}}

    @api.onchange('department_id')
    def onchange_department_id(self):
        if self.department_id and self.code and not self.parent_id:
            department_str = self.code[8:]
            c = '.'
            s = self.code
            seq_post = [pos for pos, char in enumerate(s) if char == c]
            if self.department_id.code and seq_post:
                self.code = self.code[:8] + self.department_id.code + self.code[seq_post[-1]:]
            else:
                self.code = self.code[:7] + department_str[department_str.find('.'):]

    @api.onchange('parent_id')
    def onchange_parent_id(self):
        if self.parent_id:
            self.project_level = self.parent_id.project_level
            self.department_id = self.parent_id.department_id
        if self.parent_id and self.code:
            c = '.'
            s = self.code
            seq_post = [pos for pos, char in enumerate(s) if char == c]
            if seq_post:
                self.code = self.parent_id.code + self.code[seq_post[-1]:]

    @api.model
    def create(self, vals):
        if not vals.get('code') or vals.get('code') == '/':
            if not vals['parent_id']:
                project_name = self.env['ir.sequence'].next_by_code('bas.project.management')
                vals['code'] = project_name
            else:
                parent_project = self.browse(vals['parent_id'])
                child_seq = self.env['ir.sequence'].next_by_code('bas.project.management')
                vals['code'] = parent_project.code + '.' + child_seq[-3:]

        if 'parent_id' in vals and vals['parent_id']:
            parent_project = self.browse(vals['parent_id'])
            vals['project_level'] = parent_project.project_level
            vals['department_id'] = parent_project.department_id.id
        res = super(BasProjectManagement, self).create(vals)
        return res

    def write(self, val):
        if 'parent_id' in val and val['parent_id']:
            parent_project = self.browse(val['parent_id'])
            val['project_level'] = parent_project.project_level
            val['department_id'] = parent_project.department_id.id
        res = super(BasProjectManagement, self).write(val)
        return res

    @api.constrains('estimate_start_date', 'estimate_end_date')
    def check_valid_estimate_date(self):
        for r in self:
            estimate_start_date = r.estimate_start_date
            estimate_end_date = r.estimate_end_date
            if estimate_start_date and estimate_end_date and estimate_start_date > estimate_end_date:
                raise ValidationError(_('Thời gian bắt đầu dự kiến phải nhỏ hơn thời gian kết thúc dự kiến!'))

    @api.constrains('actual_start_date', 'actual_end_date')
    def check_valid_actual_date(self):
        for r in self:
            actual_start_date = r.actual_start_date
            actual_end_date = r.actual_end_date
            if actual_start_date and actual_end_date and actual_start_date > actual_end_date:
                raise ValidationError(_('Actual start date must be less than actual end date!'))

    @api.constrains('active_date_from', 'active_date_to')
    def check_valid_active_date(self):
        for r in self:
            active_date_from = r.actual_start_date
            active_date_to = r.actual_end_date
            if active_date_from and active_date_to and active_date_from > active_date_to:
                raise ValidationError(_('Active start date must be less than Active end date!'))
