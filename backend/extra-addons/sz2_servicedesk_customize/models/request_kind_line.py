# -*- coding: utf-8 -*-

import math
from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import UserError, AccessError, ValidationError, Warning
import collections
import pytz
import calendar


class RequestKindLineTag(models.Model):
    _name = 'request.kind.line.tag'
    _description = 'Request Kind Line Tag'
    _order = 'stage_id,sequence'

    @api.depends('categ_ids', 'stage_id')
    def _compute_domain_categ(self):
        for record in self:
            record.categ_domain_ids = record.kind_line_id.categ_line_ids.categ_ids
            record.stage_domain_ids = record.kind_line_id.categ_line_ids.stage_ids

    name = fields.Char(string='Name', required=False)
    kind_line_id = fields.Many2one('request.kind.line', ondelete='cascade')
    stage_id = fields.Many2one('request.stage', string='Stage')
    child_stage_id = fields.Many2one('request.stage', string='Step')
    department_id = fields.Many2one('hr.department', string='Department')
    active = fields.Boolean(index=True, default=True)
    kind_id = fields.Many2one('request.kind', string='Kind')
    warn_time = fields.Float()
    limit_time = fields.Float(required=True)
    attr_value_ids = fields.Many2many('bas.attribute.value', 'line_tag_attr_value_rel', 'tag_id', 'attr_id', string='Attribute Value')
    r_department_id = fields.Many2one('hr.department', string='Request Department')
    # category_id = fields.Many2one('request.category', string='Category')
    # worklist_id = fields.Many2one('bas.worklist', string='Worklist')  # TODO: Deprecated - Need to remove
    #
    # deliverables_id = fields.Many2one('bas.deliverables', string='Deliverables')  # TODO: Deprecated - Need to remove

    sequence = fields.Integer(index=True, default=1)
    step = fields.Char(string="Step", default="1")
    group = fields.Integer()
    # title_request_id = fields.Many2one('bas.title.request', string="Title Request")  # TODO: Deprecated - Need to remove

    categ_ids = fields.Many2many('request.category', 'kind_line_tag_categ_rel', 'tag_id', 'categ_id', string='Category')
    categ_domain_ids = fields.Many2many('request.category', string="Domain Category", compute=_compute_domain_categ)
    stage_domain_ids = fields.Many2many('request.stage', string="Domain stage", compute=_compute_domain_categ)
    receive_info = fields.Boolean(string="Receive Information", related='stage_id.receive_info', readonly=True, store=True)
    # method_receive_info = fields.Selection([
    #     ('receive_info_generic', 'Receive info generic'),
    #     ('receive_info_full', 'Receive info full')
    # ], string="Method receive info", default='')
    type_id = fields.Many2one('request.type', string='Chủ đề')
    category_id = fields.Many2one('request.category', string='Loại công việc')

    @api.constrains('tag_line_ids')
    def check_tag_line(self):
        for r in self:
            default_urgency = r.tag_line_ids.mapped('default_urgency')
            if default_urgency:
                if len(default_urgency) >= 3:
                    raise ValidationError(_('You can only configure normal and emergency or general application'))
                if '0' in default_urgency and ('1' in default_urgency or '2' in default_urgency):
                    raise ValidationError(_('You can not configure general application with normal , emergency'))
                if default_urgency.count('0') > 1 or default_urgency.count('1') > 1 or default_urgency.count('2') > 1:
                    raise ValidationError(_('Each option can only be configured once'))
                if len(default_urgency) == 1 and ('1' in default_urgency or '2' in default_urgency):
                    raise ValidationError(_('You must configure normal and emergency'))

    @api.onchange('stage_id')
    def onchange_stage_id(self):
        for r in self:
            child_stage_ids = []
            if r.stage_id:
                for child in r.stage_id.child_ids:
                    child_stage_ids.append(child.id)
            return {'domain': {'child_stage_id': [('id', 'in', child_stage_ids)]}}

    @api.onchange('kind_line_id')
    def onchange_kind_line_id(self):
        for r in self:
            # worklist_ids = []
            # if r.kind_line_id.request_type_id:
            #     worklist_obj = self.env['bas.worklist'].search([('request_type_ids', '=', r.kind_line_id.request_type_id.id)])
            #     for list in worklist_obj:
            #         worklist_ids.append(list.id)
            # else:
            #     worklist_obj = self.env['bas.worklist'].search([('request_type_ids', '=', False)])
            #     for list in worklist_obj:
            #         worklist_ids.append(list.id)
            #
            # deliverables_ids = []
            # if r.worklist_id:
            #     deliverables_obj = self.env['bas.deliverables'].search([('request_type_ids', '=', r.kind_line_id.request_type_id.id)])
            #     for deliverable in deliverables_obj:
            #         deliverables_ids.append(deliverable.id)
            # else:
            #     deliverables_obj = self.env['bas.deliverables'].search([('request_type_ids', '=', False)])
            #     for deliverable in deliverables_obj:
            #         deliverables_ids.append(deliverable.id)

            value_ids = []
            if r.kind_line_id.attribute_ids:
                for att in r.kind_line_id.attribute_ids:
                    for line in att.line_ids:
                        value_ids.append(line.attribute_value_id.id)

            categ_ids = []
            if r.kind_line_id.categ_line_ids:
                r.categ_ids = r.kind_line_id.categ_line_ids.mapped('categ_ids')
                categ_ids = r.kind_line_id.categ_line_ids.mapped('categ_ids').ids

            return {'domain': {'attr_value_ids': [('id', 'in', value_ids)], 'categ_ids': [('id', 'in', categ_ids)]}}
            # return {'domain': {'attr_value_ids': [('id', 'in', value_ids)], 'worklist_id': [('id', 'in', worklist_ids)],
            #                    'deliverables_id': [('id', 'in', deliverables_ids)], 'categ_ids': [('id', 'in', categ_ids)]}}

    # @api.onchange('worklist_id')
    # def onchange_worklist_id(self):
    #     for r in self:
    #         deliverables_ids = []
    #         if r.worklist_id:
    #             deliverables_obj = self.env['bas.deliverables'].search([('bas_worklist_ids', '=', r.worklist_id.id)])
    #             for deliverable in deliverables_obj:
    #                 deliverables_ids.append(deliverable.id)
    #         else:
    #             deliverables_obj = self.env['bas.deliverables'].search([('bas_worklist_ids', '=', False)])
    #             for deliverable in deliverables_obj:
    #                 deliverables_ids.append(deliverable.id)
    #         return {'domain': {'deliverables_id': [('id', 'in', deliverables_ids)]}}

    @api.onchange('attr_value_ids')
    def onchange_attr_value(self):
        for r in self:
            if not r.attr_value_ids:
                continue
            value_ids = []
            for att in r.kind_line_id.attribute_ids:
                if r.attr_value_ids:
                    not_line = self.env['bas.attribute.line'].search(
                        [('attribute_id', '=', att.id or att.id.origin), ('attribute_value_id', 'in', r.attr_value_ids.ids)])
                    if not_line:
                        continue
                    else:
                        for line in att.line_ids:
                            value_ids.append(line.attribute_value_id.id)
            return {'domain': {'attr_value_ids': [('id', 'in', value_ids)]}}


class RequestKindLine(models.Model):
    _name = 'request.kind.line'
    _inherit = [
        'mail.thread',
        'generic.mixin.name_with_code',
        'generic.mixin.uniq_name_code',
        'generic.mixin.track.changes',
    ]
    _description = 'Request kind line'
    _order = 'sequence DESC'

    def get_sequence_config(self):
        for r in self:
            if r.sequence:
                return r.sequence

    # Defined in generic.mixin.name_with_code
    name = fields.Char(string='Name', required=False)
    code = fields.Char(string='Code', required=False)

    description = fields.Text(translate=True)
    active = fields.Boolean(index=True, default=True)
    is_private = fields.Boolean(default=False, string=_('is Private'))
    sequence = fields.Integer(index=True, default=1)
    kind_id = fields.Many2one('request.kind', string='Kind')
    request_type_id = fields.Many2one('request.type', string='Type')
    stage_id = fields.Many2one('request.stage', string="Stage")
    tag_ids = fields.One2many('request.kind.line.tag', 'kind_line_id', string='Kind Line Tag')
    department_id = fields.Many2one('hr.department', string='Reception Department')
    r_department_id = fields.Many2one('hr.department', string='Request Department')
    attribute_ids = fields.Many2many('bas.attribute', 'kind_line_attribute_rel', 'line_id', 'attrs_id', string='Attribute')
    attribute_value_ids = fields.Many2many('bas.attribute.value', 'kind_line_attribute_value_rel', 'line_id', 'attrs_value_id', string='Attribute value')
    attribute_value_id = fields.Many2one('bas.attribute.value', string='Attribute Value')
    warn_time = fields.Float(tracking=True)
    limit_time = fields.Float(tracking=True)
    # worklist_id = fields.Many2one('bas.worklist', string='Worklist')
    # deliverables_id = fields.Many2one('bas.deliverables', string='Deliverables')
    categ_line_ids = fields.Many2many('bas.categ.line', 'kind_line_categ_line_rel', 'kind_line_id', 'categ_line_id', string='Category')
    # rule_remind_id = fields.Many2one('bas.rule.remind', string='Rule remind')
    group_noti_ids = fields.Many2many('bas.group.noti', 'kind_line_group_noti_rel', 'line_id', 'group_id', string='Nhóm nhận thông tin')
    user_ids = fields.Many2many('res.users', 'kind_line_user_rel', 'line_id', 'user_id')

    _sql_constraints = [
        ('name_uniq',
         'UNIQUE (name)',
         'Name must be unique.'),
        ('code_uniq',
         'UNIQUE (code)',
         'Code must be unique.'),
    ]

    @api.onchange('group_noti_ids')
    def group_noti_ids_change(self):
        for r in self:
            r.user_ids = [(6, False, r.group_noti_ids.mapped('user_ids').ids)]

    def name_get(self):
        res = []
        for rec in self:
            name = "%s" % (rec.name)
            res.append((rec.id, name))
        return res

    @api.onchange('request_type_id')
    def onchange_request_type_id(self):
        for r in self:
            # worklist_ids = []
            attribute_ids = []
            categ_line_ids = []
            # deliverables_ids = []
            if r.request_type_id:
                # worklist_obj = self.env['bas.worklist'].search([('request_type_ids', '=', r.request_type_id.id)])
                # for list in worklist_obj:
                #     worklist_ids.append(list.id)
                # deliverables_obj = self.env['bas.deliverables'].search([('request_type_ids', '=', r.request_type_id.id)])
                # for deliver in deliverables_obj:
                #     deliverables_ids.append(deliver.id)
                attribute_ids = r.request_type_id.attribute_ids.ids
                categ_line_ids = r.request_type_id.categ_line_ids.ids
            # else:
                # worklist_obj = self.env['bas.worklist'].search([('request_type_ids', '=', False)])
                # for list in worklist_obj:
                #     worklist_ids.append(list.id)
                # deliverables_obj = self.env['bas.deliverables'].search([('request_type_ids', '=', False)])
                # for deliver in deliverables_obj:
                #     deliverables_ids.append(deliver.id)

            return {'domain': {'attribute_ids': [('id', 'in', attribute_ids)], 'categ_line_ids': [('id', 'in', categ_line_ids)]}}
            # return {'domain': {'worklist_id': [('id', 'in', worklist_ids)], 'deliverables_id': [('id', 'in', deliverables_ids)],
            #                    'attribute_ids': [('id', 'in', attribute_ids)], 'categ_line_ids': [('id', 'in', categ_line_ids)]}}

    @api.returns('self', lambda value: value.id)
    def copy(self, default=None):
        default = dict(default or {})
        default.update(
            code=_("%s (copy)") % (self.code or ''),
            name=_("%s (copy)") % (self.name or ''))
        return super(RequestKindLine, self).copy(default)

    @api.onchange('department_id')
    def onchange_department_id(self):
        for r in self:
            member_ids = []
            if r.department_id:
                for member in r.department_id.member_ids:
                    member_ids.append(member.id)
            return {'domain': {'employee_id': [('id', 'in', member_ids)]}}

    @api.constrains('request_type_id', 'department_id', 'categ_line_ids', 'active')
    def check_duplicated_kind_line(self):
        for r in self:
            compare = lambda x, y: set(x) == set(y)
            line_ids = self.search([('request_type_id', '=', r.request_type_id.id), ('department_id', '=', r.department_id.id)]).filtered(lambda l: compare(r.categ_line_ids.mapped('categ_ids').ids, l.categ_line_ids.mapped('categ_ids').ids))
            if len(line_ids) > 1:
                raise ValidationError(u"Workflow đã tồn tại")

    def _get_workflow(self, request_type, request_category, department, attributes, attribute_values):
        """
        Function get configured workflow by passed params

        @param request_type: request.type() - Chu de
        @param request_category: request.category() - Loai cong viec
        @param department: hr.department() - Phong ban
        @param attributes: bas.attribute() - Cac thuoc tinh
        @param attributes: bas.attribute.value() - Cac gia tri thuoc tinh
        @return request.kind.line()
        """

        kind_line_with_minimum_attribute_values = self.env[self._name]
        min_attribute_values_number = 999999

        '''
        Get mapped workflow with rules:
            - Map request type
            - If have request category then map request category, otherwise get workflow without categ_line_ids
              (Old logic from 3s)
            - Map department. (New logic for subtask's workflow)
            - Map all attributes
            - Map: the value of each request's attribute must be cover by workflow's attribute values 
        '''
        # FIX: same logic as workflow
        # Chuẩn hóa input attribute_ids thành set để so sánh
        attribute_ids = attributes.ids
        if not isinstance(attribute_ids, list):
            attribute_ids = [attribute_ids]
        input_attr_set = set(attribute_ids)

        # THÊM: Chuẩn hóa attribute_value_ids
        attribute_value_ids = attribute_values.ids
        if not isinstance(attribute_value_ids, list):
            attribute_value_ids = [attribute_value_ids]
        input_attr_val_set = set(attribute_value_ids)

        # Chuẩn hóa department_id
        input_dept_id = department and department.id or False
        
        # Duyệt qua các cấu hình workflow (kind_line) của loại yêu cầu này
        for kind_line in request_type.kind_line_ids.sorted(key=lambda r: not r.department_id):
            if kind_line.active is False:
                continue
            # 1. Kiểm tra Category (Loại công việc)
            workflow_categ_ids = kind_line.categ_line_ids.mapped('categ_ids').ids
            if request_category:
                if request_category.id not in workflow_categ_ids:
                    continue
            else:
                if kind_line.categ_line_ids:
                    continue

            # 2. Kiểm tra Department (Phòng ban)
            workflow_dept_ids = self._get_department_root_list(kind_line.department_id)
            if not input_dept_id and kind_line.department_id:
                continue
            if workflow_dept_ids and input_dept_id not in workflow_dept_ids.ids:
                continue

            # 3. Kiểm tra Attributes (Các thuộc tính)
            config_attr_set = set(kind_line.attribute_ids.ids)
            if len(input_attr_set) < len(config_attr_set):
                if not input_attr_set.issubset(config_attr_set):
                    continue
            else:
                if input_attr_set != config_attr_set:
                    continue
            
            if min_attribute_values_number <= len(kind_line.attribute_value_ids.ids):
                continue

            # 4. Kiểm tra Attribute Values (Giá trị thuộc tính)
            # Sử dụng attribute_value_ids trực tiếp
            config_attr_val_set = set(kind_line.attribute_value_ids.ids)
            if input_attr_val_set.issubset(config_attr_val_set):
                # Tìm thấy workflow phù hợp (Type, Cat, Dept, Attrs, Values)
                kind_line_with_minimum_attribute_values = kind_line
                min_attribute_values_number = len(kind_line.attribute_value_ids.ids)
        return kind_line_with_minimum_attribute_values

    def get_workflow_lines(self, request_category, attribute_values):
        """

        @param request_category: request.category() - loai cong viec
        @param attribute_values: bas.attribute.value() - gia tri thuoc tinh
        @return:
        """
        input_attr_values_dict = attribute_values.get_attributes()

        mapped_tags = self.env['request.kind.line.tag']
        for tag in self.tag_ids:
            # Check request category
            if (request_category.id not in tag.categ_ids.ids) or not bool(tag.categ_ids.ids):
                continue

            # Check attribute values
            attrs_mapped = True
            if tag.attr_value_ids:
                tag_attrs = tag.attr_value_ids.get_attributes()
                for att_id in tag_attrs:
                    if (att_id in input_attr_values_dict) and not (input_attr_values_dict[att_id].ids[0] in tag_attrs[att_id].ids):
                        attrs_mapped = False
            if not attrs_mapped:
                continue

            mapped_tags |= tag

        return mapped_tags

    @api.model
    def get_workflow_by_request(self, request):
        """
        Using to get workflow for cms request

        @param request: request.request()
        @return: request.kind.line()
        """
        workflows = self._get_workflow(request_type=request.type_id,
                                  request_category=request.category_id,
                                  department=request.assign_department or request.author_department_id,
                                  attributes=request.attribute_ids,
                                  attribute_values=request.attribute_value_ids)
        # SUAP-1527
        if not workflows and request and request.type in ['task', 'service_desk']:
            workflows = self._get_workflow(request_type=request.type_id,
                                           request_category=request.category_id,
                                           department=False,
                                           attributes=request.attribute_ids,
                                           attribute_values=request.attribute_value_ids)
        return workflows
    
    def _get_department_root_list(self, department_id):
        if not department_id:
            return self.env['hr.department']
        result = department_id
        while department_id.parent_id:
            result |= department_id.parent_id
            department_id = department_id.parent_id
        return result

class RequestKind(models.Model):
    _inherit = 'request.kind'

    kind_line_ids = fields.One2many('request.kind.line', 'kind_id', string='Kinds line')
    kind_line_count = fields.Integer(compute='_compute_request_kind_line_count', readonly=True)

    @api.depends('kind_line_ids')
    def _compute_request_kind_line_count(self):
        for record in self:
            record.kind_line_count = len(record.kind_line_ids)


class SlaRuleTagLine(models.Model):
    _name = 'sla.rule.tag.line'
    _description = 'Sla Rule Tag Line'

    sla_rule_id = fields.Many2one('request.sla.rule', required=True, ondelete='cascade')
    stage_id = fields.Many2one('request.stage', string="Stage")
    r_department_id = fields.Many2one('hr.department', string='Request Department')
    categ_ids = fields.Many2many('request.category', 'tag_line_request_category_rel', 'tag_line_id', 'categ_id', string="Category")
    attr_value_ids = fields.Many2many('bas.attribute.value', 'sla_tag_line_attr_value_rel', 'line_id', 'attr_id', string='Attribute Value')
    department_id = fields.Many2one('hr.department', string='Reception Department')
    step = fields.Selection([
        ('1', 1),
        ('2', 2),
        ('3', 3),
        ('4', 4),
        ('5', 5),
        ('6', 6),
        ('7', 7),
        ('8', 8),
        ('9', 9),
        ('10', 10),
        ('11', 11),
    ], string="Step", default="1")
    tag_line_ids = fields.One2many('kind.line.tag.line', 'tag_line_id')
    type_id = fields.Many2one('request.type', 'Chủ đề')

    @api.constrains('tag_line_ids')
    def check_default_urgency(self):
        for r in self:
            if r.tag_line_ids:
                if any(line.default_urgency == '0' for line in r.tag_line_ids) and len(r.tag_line_ids) > 1:
                    raise ValidationError(_('Can not add more line because existed configuration with All'))
                if len(r.tag_line_ids.filtered(lambda l: l.default_urgency == '1')) > 1:
                    raise ValidationError(_('Can not exist more than 1 configuration with Normal'))
                if len(r.tag_line_ids.filtered(lambda l: l.default_urgency == '2')) > 1:
                    raise ValidationError(_('Can not exist more than 1 configuration with Emergency'))

    def open_config_tag_line(self):
        self.ensure_one()
        view_id = self.env.ref('sz2_servicedesk_customize.sla_rule_tag_line_view_form_config').id
        return {
            'type': 'ir.actions.act_window',
            'name': _('Details'),
            'view_mode': 'form',
            'res_model': 'sla.rule.tag.line',
            'target': 'new',
            'res_id': self.id,
            'views': [[view_id, 'form']],
        }


class KindLineTagLine(models.Model):
    _name = 'kind.line.tag.line'
    _description = 'Kind Line Tag Line'
    _rec_name = 'default_urgency'

    default_urgency = fields.Selection(
        [
            ('0', _('All')),
            ('1', _('Normal')),
            ('2', _('Emergency')),
        ],
        required=True, string='Priority Level',
        default='1'
    )
    limit_time = fields.Float(required=True)
    warn_time = fields.Float(required=True)
    tag_line_id = fields.Many2one('sla.rule.tag.line')
    time = fields.Selection([('hour', 'Hour'), ('day', 'Day')], default='hour', required=True)
    day = fields.Float(digits=(16, 1), string='Day')
    compute_time = fields.Selection(
        [('absolute', 'Absolute time'),
         ('calendar', 'Working time')], required=True, default='absolute')
    sla_calendar_id = fields.Many2one('resource.calendar', string='Working time')

    def _get_tz_hours_diff(self):
        """
        Get timezone different with UTC
        @return:
        """
        tz = pytz.timezone(self._context.get('tz') or 'Asia/Ho_Chi_Minh')
        current_time = datetime.now()
        user_time = pytz.utc.localize(current_time).astimezone(tz)
        utc_time = pytz.timezone("UTC").localize(current_time)
        hours_diff = (
                (user_time.utcoffset() - utc_time.utcoffset()) / timedelta(minutes=1) / 60
        )
        return hours_diff

    def _get_minute(self):
        "convert limit time thanh phut"
        res = list()
        for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(self.limit_time * 60, 60)).split(':') or [0, 0]:
            res.append(int(i))
        if len(res) == 2:
            return (res[0] * 60 + res[1])
        else:
            return 0

    @api.onchange('compute_time')
    def compute_time_change(self):
        for r in self:
            if r.compute_time == 'absolute':
                r.sla_calendar_id = False

    @api.onchange('time', 'day')
    def _day_change(self):
        for r in self:
            if r.time == 'day':
                round_day = round(r.day * 2) / 2
                if not math.isclose(r.day, round_day):
                    r.day = round_day
                r.limit_time = r.day * 8
            else:
                r.day = 0

    def _get_bas_limit_time(self, from_date, to_date):
        if not from_date or not to_date:
            return 0
        compute_time = self.compute_time
        if compute_time == 'absolute':
            return (to_date.replace(microsecond=0)-from_date.replace(microsecond=0)).total_seconds() / 60
        elif compute_time == 'calendar':
            worked_time = 0
            def get_hour_minute(time):
                "convert float thanh gio va phut"
                res = list()
                for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
                    res.append(int(i))
                return res

            time_limit = 0
            dict_day = {'Monday': '0', 'Tuesday': '1', 'Wednesday': '2', 'Thursday': '3', 'Friday': '4', 'Saturday': '5', 'Sunday': '6'}
            # sap xep cac ca lam viec theo thu tu cac ngay tu thu 2 den chu nhat va theo moc thoi gian lam viec
            work_line_ids = self.sla_calendar_id.attendance_ids.sorted(lambda l: (int(l.dayofweek), l.bas_from_date))
            work_line_ids_length = len(work_line_ids)
            # dict voi key = line_id va value = line_id ca lam viec gan nhat
            data = dict()
            if not work_line_ids_length:
                raise ValidationError(_('Working Hours'))
            elif work_line_ids_length == 1:
                data = {work_line_ids[0]: work_line_ids[0]}
            else:
                for i in range(work_line_ids_length):
                    if i < work_line_ids_length - 1:
                        data[work_line_ids[i]] = work_line_ids[i + 1]
                    else:
                        data[work_line_ids[i]] = work_line_ids[0]
            # tinh toan xem luc start thi tuong duong line nao o trong lich = today_line_id
            today = from_date
            today_line_ids = work_line_ids.filtered(lambda l: l.dayofweek == dict_day[today.strftime("%A")])
            today_line_id = False
            if not today_line_ids:
                # case nay la ngay bam k co trong lich lam viec, today_line_id se dc tinh la line_id cua ca lam viec gan nhat
                n = int(dict_day[today.strftime("%A")])
                while not today_line_id:
                    n += 1
                    if n >= 6:
                        n = 0
                    for work_line in work_line_ids:
                        if int(work_line.dayofweek) == n:
                            today_line_id = work_line
                            break
                # chuyen line_id thi phai chuyen ca ngay gio bat dau lam, = gio bat dau lam cua today_line_id
                a = int(dict_day[today.strftime("%A")])
                b = int(today_line_id.dayofweek)
                if b > a:
                    today += timedelta(days=b - a)
                else:
                    today += timedelta(days=7 - a + b)
                today = today.replace(hour=get_hour_minute(today_line_id.hour_from)[0], minute=get_hour_minute(today_line_id.hour_from)[1], second=0, microsecond=0)
            else:
                today_line_id_length = len(today_line_ids)
                if today_line_id_length == 1:
                    today_line_id = today_line_ids[0]
                else:
                    for i in range(today_line_id_length):
                        from_time = datetime(today.year, today.month, today.day, get_hour_minute(today_line_ids[i].hour_from)[0],
                                             get_hour_minute(today_line_ids[i].hour_from)[1])
                        to_time = datetime(today.year, today.month, today.day, get_hour_minute(today_line_ids[i].hour_to)[0],
                                           get_hour_minute(today_line_ids[i].hour_to)[1])
                        if from_time > today or from_time <= today <= to_time:
                            today_line_id = today_line_ids[i]
                            break
                    if not today_line_id:
                        today_line_id = today_line_ids[-1]

            if not today_line_id:
                # chi can cau hinh ca lam viec la chac chan se tim ra today_line_id
                raise ValidationError(_('Can not find start date'))
            else:
                def work_day(date, work_line_id):
                    "tham so la ngay cua work_line_id,  tra ve ngay cua ca lam viec gan nhat + gio bat dau lam cua ngay do"
                    if date and work_line_id:
                        # line ca lam viec gan nhat
                        nearest_line_id = data[work_line_id]
                        now = int(work_line_id.dayofweek)
                        near = int(nearest_line_id.dayofweek)
                        hour = get_hour_minute(nearest_line_id.hour_from)[0]
                        minute = get_hour_minute(nearest_line_id.hour_from)[1]
                        if now > near:
                            return (date + (timedelta(days=7 - now + near))).replace(hour=hour, minute=minute, microsecond=0)
                        else:
                            return (date + (timedelta(days=near - now))).replace(hour=hour, minute=minute, microsecond=0)

                def get_worked_time(start_time, work_line_id, time_limit):
                    """
                        tinh toan thoi gian da lam viec
                        start_time: thoi gian bat dau
                        work_line_id: id cua line trong lich

                        ket qua tra ra:
                        start_time: thoi gian bat dau cua ca lam viec gan nhat,
                        time_limit: thoi gian lam viec
                        to_time: thoi gian ket thuc cua ca hien tai
                    """
                    if not start_time or not work_line_id:
                        raise ValidationError(_('Missing parameter start_time and work_line_id'))
                    if start_time and work_line_id:
                        from_time = datetime(start_time.year, start_time.month, start_time.day, get_hour_minute(work_line_id.hour_from)[0],
                                             get_hour_minute(work_line_id.hour_from)[1])
                        to_time = datetime(start_time.year, start_time.month, start_time.day, get_hour_minute(work_line_id.hour_to)[0],
                                           get_hour_minute(work_line_id.hour_to)[1])
                        if from_time <= start_time <= to_time:
                            time_limit += (to_time - start_time).total_seconds() // 60
                        start_time = work_day(start_time, work_line_id).replace(second=0)
                        return start_time, data[work_line_id], time_limit, to_time

                try:
                    # if today >= to_date:
                    #     worked_time = 0
                    # else:
                    exceed_time = False
                    res = get_worked_time(today, today_line_id, time_limit)
                    while res[3] < to_date and not exceed_time:
                        res = get_worked_time(res[0], res[1], res[2])
                        next_time = datetime(res[0].year, res[0].month, res[0].day,
                                             get_hour_minute(res[1].hour_from)[0], get_hour_minute(res[1].hour_from)[1])
                        if next_time > to_date:
                            exceed_time = True
                    if res:
                        if res[3] < to_date:
                            worked_time = res[2]
                        else:
                            worked_time = res[2] - (res[3] - to_date).total_seconds() // 60
                except:
                    worked_time = 0
            return worked_time

    def _get_bas_limit_time1(self, from_date, to_date):
        """ng ham _get_bas_limit_time nhung tra ve don vi giay"""
        if not from_date or not to_date:
            return 0
        compute_time = self.compute_time
        if compute_time == 'absolute':
            return (to_date.replace(microsecond=0)-from_date.replace(microsecond=0)).total_seconds()
        elif compute_time == 'calendar':
            worked_time = 0
            def get_hour_minute(time):
                "convert float thanh gio va phut"
                res = list()
                for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
                    res.append(int(i))
                return res

            time_limit = 0
            dict_day = {'Monday': '0', 'Tuesday': '1', 'Wednesday': '2', 'Thursday': '3', 'Friday': '4', 'Saturday': '5', 'Sunday': '6'}
            # sap xep cac ca lam viec theo thu tu cac ngay tu thu 2 den chu nhat va theo moc thoi gian lam viec
            work_line_ids = self.sla_calendar_id.attendance_ids.sorted(lambda l: (int(l.dayofweek), l.bas_from_date))
            work_line_ids_length = len(work_line_ids)
            # dict voi key = line_id va value = line_id ca lam viec gan nhat
            data = dict()
            if not work_line_ids_length:
                raise ValidationError(_('Working Hours'))
            elif work_line_ids_length == 1:
                data = {work_line_ids[0]: work_line_ids[0]}
            else:
                for i in range(work_line_ids_length):
                    if i < work_line_ids_length - 1:
                        data[work_line_ids[i]] = work_line_ids[i + 1]
                    else:
                        data[work_line_ids[i]] = work_line_ids[0]
            # tinh toan xem luc start thi tuong duong line nao o trong lich = today_line_id
            today = from_date
            today_line_ids = work_line_ids.filtered(lambda l: l.dayofweek == dict_day[today.strftime("%A")])
            today_line_id = False
            if not today_line_ids:
                # case nay la ngay bam k co trong lich lam viec, today_line_id se dc tinh la line_id cua ca lam viec gan nhat
                n = int(dict_day[today.strftime("%A")])
                while not today_line_id:
                    n += 1
                    if n >= 6:
                        n = 0
                    for work_line in work_line_ids:
                        if int(work_line.dayofweek) == n:
                            today_line_id = work_line
                            break
                # chuyen line_id thi phai chuyen ca ngay gio bat dau lam, = gio bat dau lam cua today_line_id
                a = int(dict_day[today.strftime("%A")])
                b = int(today_line_id.dayofweek)
                if b > a:
                    today += timedelta(days=b - a)
                else:
                    today += timedelta(days=7 - a + b)
                today = today.replace(hour=get_hour_minute(today_line_id.hour_from)[0], minute=get_hour_minute(today_line_id.hour_from)[1], microsecond=0)
            else:
                today_line_id_length = len(today_line_ids)
                if today_line_id_length == 1:
                    today_line_id = today_line_ids[0]
                else:
                    for i in range(today_line_id_length):
                        from_time = datetime(today.year, today.month, today.day, get_hour_minute(today_line_ids[i].hour_from)[0],
                                             get_hour_minute(today_line_ids[i].hour_from)[1])
                        to_time = datetime(today.year, today.month, today.day, get_hour_minute(today_line_ids[i].hour_to)[0],
                                           get_hour_minute(today_line_ids[i].hour_to)[1])
                        if from_time > today or from_time <= today <= to_time:
                            today_line_id = today_line_ids[i]
                            break
                    if not today_line_id:
                        today_line_id = today_line_ids[-1]

            if not today_line_id:
                # chi can cau hinh ca lam viec la chac chan se tim ra today_line_id
                raise ValidationError(_('Can not find start date'))
            else:
                def work_day(date, work_line_id):
                    "tham so la ngay cua work_line_id,  tra ve ngay cua ca lam viec gan nhat + gio bat dau lam cua ngay do"
                    if date and work_line_id:
                        # line ca lam viec gan nhat
                        nearest_line_id = data[work_line_id]
                        now = int(work_line_id.dayofweek)
                        near = int(nearest_line_id.dayofweek)
                        hour = get_hour_minute(nearest_line_id.hour_from)[0]
                        minute = get_hour_minute(nearest_line_id.hour_from)[1]
                        if now > near:
                            return (date + (timedelta(days=7 - now + near))).replace(hour=hour, minute=minute, microsecond=0)
                        else:
                            return (date + (timedelta(days=near - now))).replace(hour=hour, minute=minute, microsecond=0)

                def get_worked_time(start_time, work_line_id, time_limit):
                    """
                        tinh toan thoi gian da lam viec
                        start_time: thoi gian bat dau
                        work_line_id: id cua line trong lich

                        ket qua tra ra:
                        start_time: thoi gian bat dau cua ca lam viec gan nhat,
                        time_limit: thoi gian lam viec
                        to_time: thoi gian ket thuc cua ca hien tai
                    """
                    if not start_time or not work_line_id:
                        raise ValidationError(_('Missing parameter start_time and work_line_id'))
                    if start_time and work_line_id:
                        from_time = datetime(start_time.year, start_time.month, start_time.day, get_hour_minute(work_line_id.hour_from)[0],
                                             get_hour_minute(work_line_id.hour_from)[1])
                        to_time = datetime(start_time.year, start_time.month, start_time.day, get_hour_minute(work_line_id.hour_to)[0],
                                           get_hour_minute(work_line_id.hour_to)[1])
                        if from_time <= start_time <= to_time:
                            time_limit += (to_time - start_time).total_seconds()
                        start_time = work_day(start_time, work_line_id).replace(second=0)
                        return start_time, data[work_line_id], time_limit, to_time

                try:
                    # if today >= to_date:
                    #     worked_time = 0
                    # else:
                    exceed_time = False
                    res = get_worked_time(today, today_line_id, time_limit)
                    while res[3] < to_date and not exceed_time:
                        res = get_worked_time(res[0], res[1], res[2])
                        next_time = datetime(res[0].year, res[0].month, res[0].day,
                                             get_hour_minute(res[1].hour_from)[0], get_hour_minute(res[1].hour_from)[1])
                        if next_time > to_date:
                            exceed_time = True
                    if res:
                        if res[3] < to_date:
                            worked_time = res[2]
                        else:
                            worked_time = res[2] - (res[3] - to_date).total_seconds() // 60
                except:
                    worked_time = 0
            return worked_time

    def _get_deadline_date(self, date, type='limit', time=0, number_of_artifacts=1):
        """

        @param date:
        @param type: limit|warn|custom
        @param time:
        @return:
        """
        self.ensure_one()
        if type == 'limit':
            time = self.limit_time * 60
        elif type == 'warn':
            time = self.warn_time * 60

        time = time * number_of_artifacts

        return self.sla_calendar_id.compute_working_day(from_datetime=date, delta=time, compute_time=self.compute_time)

    def _get_deadline_date_old_shit(self, date, type='limit', time=0):
        """
            TODO: Improve this function for better performance
            time de don vi la phut
        """
        self.ensure_one()
        if not date:
            return False

        def get_hour_minute(time):
            "convert float thanh gio va phut"
            res = list()
            for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
                res.append(int(i))
            return res

        if type == 'limit':
            time_limit = timedelta(hours=get_hour_minute(self.limit_time)[0], minutes=get_hour_minute(self.limit_time)[1]).total_seconds() / 60
        elif type == 'warn':
            time_limit = timedelta(hours=get_hour_minute(self.warn_time)[0], minutes=get_hour_minute(self.warn_time)[1]).total_seconds() / 60
        elif type == 'cus' and time:
            time_limit = time
        else:
            raise ValidationError(_('Wrong parameter in function _get_deadline_date'))

        if time_limit:
            if self.compute_time == 'calendar':
                if not self.sla_calendar_id:
                    raise ValidationError(_('Can not find calendar'))
                else:
                    dict_day = {'Monday': '0', 'Tuesday': '1', 'Wednesday': '2', 'Thursday': '3', 'Friday': '4', 'Saturday': '5', 'Sunday': '6'}
                    # sap xep cac ca lam viec theo thu tu cac ngay tu thu 2 den chu nhat va theo moc thoi gian lam viec
                    work_line_ids = self.sla_calendar_id.attendance_ids.sorted(lambda l: (int(l.dayofweek), l.bas_from_date))
                    work_line_ids_length = len(work_line_ids)
                    # dict voi key = line_id va value = line_id ca lam viec gan nhat
                    data = dict()
                    if not work_line_ids_length:
                        raise ValidationError(_('Working Hours'))
                    elif work_line_ids_length == 1:
                        data = {work_line_ids[0]: work_line_ids[0]}
                    else:
                        for i in range(work_line_ids_length):
                            if i < work_line_ids_length - 1:
                                data[work_line_ids[i]] = work_line_ids[i + 1]
                            else:
                                data[work_line_ids[i]] = work_line_ids[0]
                    # tinh toan xem luc start thi tuong duong line nao o trong lich = today_line_id
                    today = date
                    today_line_ids = work_line_ids.filtered(lambda l: l.dayofweek == dict_day[today.strftime("%A")])
                    today_line_id = False
                    if not today_line_ids:
                        # case nay la ngay bam k co trong lich lam viec, today_line_id se dc tinh la line_id cua ca lam viec gan nhat
                        n = int(dict_day[today.strftime("%A")])
                        while not today_line_id:
                            n += 1
                            if n >= 6:
                                n = 0
                            for work_line in work_line_ids:
                                if int(work_line.dayofweek) == n:
                                    today_line_id = work_line
                                    break
                        # chuyen line_id thi phai chuyen ca ngay gio bat dau lam, = gio bat dau lam cua today_line_id
                        a = int(dict_day[today.strftime("%A")])
                        b = int(today_line_id.dayofweek)
                        if b > a:
                            today += timedelta(days=b - a)
                        else:
                            today += timedelta(days=7 - a + b)
                        today = today.replace(hour=get_hour_minute(today_line_id.hour_from)[0], minute=get_hour_minute(today_line_id.hour_from)[1], second=0, microsecond=0)
                    else:
                        today_line_id_length = len(today_line_ids)
                        if today_line_id_length == 1:
                            today_line_id = today_line_ids[0]
                        else:
                            for i in range(today_line_id_length):
                                from_time = datetime(today.year, today.month, today.day, get_hour_minute(today_line_ids[i].hour_from)[0],
                                                     get_hour_minute(today_line_ids[i].hour_from)[1])
                                to_time = datetime(today.year, today.month, today.day, get_hour_minute(today_line_ids[i].hour_to)[0],
                                                   get_hour_minute(today_line_ids[i].hour_to)[1])
                                if from_time > today or from_time <= today <= to_time:
                                    today_line_id = today_line_ids[i]
                                    break
                            if not today_line_id:
                                today_line_id = today_line_ids[-1]

                    if not today_line_id:
                        # chi can cau hinh ca lam viec la chac chan se tim ra today_line_id
                        raise ValidationError(_('Can not find start date'))
                    else:
                        def work_day(date, work_line_id):
                            "tham so la ngay cua work_line_id,  tra ve ngay cua ca lam viec gan nhat + gio bat dau lam cua ngay do"
                            if date and work_line_id:
                                # line ca lam viec gan nhat
                                nearest_line_id = data[work_line_id]
                                now = int(work_line_id.dayofweek)
                                near = int(nearest_line_id.dayofweek)
                                hour = get_hour_minute(nearest_line_id.hour_from)[0]
                                minute = get_hour_minute(nearest_line_id.hour_from)[1]
                                if now > near:
                                    return (date + (timedelta(days=7 - now + near))).replace(hour=hour, minute=minute, microsecond=0)
                                else:
                                    return (date + (timedelta(days=near - now))).replace(hour=hour, minute=minute, microsecond=0)

                        def get_line_id_and_limit_time(start_time, work_line_id, time_limit):
                            """
                            function dau vao la start time  + work_line_id + time_limit sau khi ket thuc ca tai work_line_id
                            tra ve gia tri
                            start time  thoi gian bat dau cua ca lam viec gan nhat
                            work_line_id  line lam viec gan nhat
                            time_limit   time_limit sau khi lam het ca
                            """
                            if start_time and work_line_id and time_limit:
                                from_time = datetime(start_time.year, start_time.month, start_time.day, get_hour_minute(work_line_id.hour_from)[0],
                                                     get_hour_minute(work_line_id.hour_from)[1])
                                to_time = datetime(start_time.year, start_time.month, start_time.day, get_hour_minute(work_line_id.hour_to)[0],
                                                   get_hour_minute(work_line_id.hour_to)[1])
                                if from_time <= start_time <= to_time:
                                    time_limit -= ((to_time - start_time).total_seconds() / 60)
                                if from_time > start_time:
                                    time_limit -= work_line_id.bas_minute
                                start_time = work_day(start_time, work_line_id).replace(second=0)
                                return start_time, data[work_line_id], time_limit, to_time
                            else:
                                raise ValidationError(_('Missing parameter'))
                        try:
                            res = get_line_id_and_limit_time(today, today_line_id, time_limit)
                            target = False
                            while res[2] > 0:
                                target = res
                                res = get_line_id_and_limit_time(res[0], res[1], res[2])
                            if res[2] <= 0 and not target:
                                deadline_date = res[3] + timedelta(minutes=res[2])
                                return deadline_date
                            if target:
                                deadline_date = datetime(target[0].year, target[0].month, target[0].day, get_hour_minute(target[1].hour_from)[0],
                                                         get_hour_minute(target[1].hour_from)[1]) + timedelta(minutes=abs(target[2]))
                                return deadline_date
                        except:
                            return False

        return date
