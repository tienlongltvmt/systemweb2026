# -*- coding: utf-8 -*-

import xlrd, base64
from odoo import models, fields, _
from odoo.exceptions import ValidationError
import ast


class ImportMasterDataHRPortal(models.Model):
    _name = "import.masterdata.hr.portal"
    _description = "Import master data hr portal"

    name = fields.Char(string=_("Tên"), required=True, copy=False)
    file = fields.Binary(string=_("File"))
    file_name = fields.Char(_("Tên file"))
    request_type_ids = fields.One2many(comodel_name='import.masterdata.hr.portal.request.type',
                                       inverse_name="parent_id",
                                       string=_("Chủ đề"))
    attribute_ids = fields.One2many(comodel_name='import.masterdata.hr.portal.attribute', inverse_name="parent_id",
                                    string=_("Thuộc tính"))
    attribute_value_ids = fields.One2many(comodel_name='import.masterdata.hr.portal.attribute.value',
                                          inverse_name="parent_id",
                                          string=_("Giá trị thuộc tính"))
    rule_ids = fields.One2many(comodel_name='import.masterdata.hr.portal.rule', inverse_name="parent_id",
                               string=_("Quy tắc giao việc"))
    type = fields.Selection([
        ('request_type', _('Chủ đề')),
        ('attribute', _('Thuộc tính')),
        ('attribute_value', _('Giá trị thuộc tính')),
        ('rule', _('Quy tắc giao việc')),
    ], string='Loại', default='')

    state = fields.Selection([
        ('new', _('Mới')),
        ('posted', _('Đã cập nhật'))
    ], string='Trạng thái', default='new')
    template_file_url = fields.Char(string="Template File",
                                    default=lambda self: self.env['ir.config_parameter'].get_param('web.base.url') +
                                                         '/sz_masterdata_hr_portal/static/Masterdata.xlsx')

    def generate_data_file(self):
        """
            Import data from excel file
        """
        if not self.file:
            raise ValidationError("Please import file!")
        try:
            book = xlrd.open_workbook(file_contents=base64.decodebytes(self.file))
        except Exception as e:
            raise ValidationError(u'ERROR: {}'.format(e))

        sheet = book.sheet_by_index(0)
        if self.type == 'request_type':
            self.request_type_ids = self.get_data_request_type(sheet)
        elif self.type == 'attribute':
            self.attribute_ids = self.get_data_attribute(sheet)
        elif self.type == 'attribute_value':
            self.attribute_value_ids = self.get_data_attribute_value(sheet)
        elif self.type == 'rule':
            self.rule_ids = self.get_data_rule(sheet)

    def get_data_request_type(self, worksheet):
        items = [(5, 0, 0)]
        for row in range(worksheet.nrows):
            if row > 2:
                code = worksheet.cell_value(row, 1)
                name = worksheet.cell_value(row, 2)
                if not name or not code:
                    raise ValidationError(_("Thiếu thông tin dòng " + str(row)))
                items.append((0, 0, {
                    'name': name,
                    'code': code
                }))
        return items

    def get_data_attribute(self, worksheet):
        items = [(5, 0, 0)]
        for row in range(worksheet.nrows):
            if row > 2:
                code = worksheet.cell_value(row, 1)
                name = worksheet.cell_value(row, 2)
                if not name or not code:
                    raise ValidationError(_("Thiếu thông tin dòng " + str(row)))
                items.append((0, 0, {
                    'name': name,
                    'code': code
                }))
        return items

    def get_data_attribute_value(self, worksheet):
        items = [(5, 0, 0)]
        for row in range(worksheet.nrows):
            if row > 2:
                code_attribute = worksheet.cell_value(row, 1)
                name_attribute = worksheet.cell_value(row, 2)
                code = worksheet.cell_value(row, 3)
                name = worksheet.cell_value(row, 4)
                if not name or not code or not code_attribute:
                    raise ValidationError(_("Thiếu thông tin dòng " + str(row)))
                items.append((0, 0, {
                    'name_attribute': name_attribute,
                    'code_attribute': code_attribute,
                    'name': name,
                    'code': code
                }))
        return items

    def get_data_rule(self, worksheet):
        items = [(5, 0, 0)]
        attribute_rage = []
        for row in range(worksheet.nrows):
            if row == 1:
                for col in range(worksheet.ncols):
                    if worksheet.cell_value(row, col) == 'Thuộc tính' or (
                            len(attribute_rage) > 0 and worksheet.cell_value(row, col) == ''):
                        code_attribute = worksheet.cell_value(2, col).strip()
                        attribute_rage.append(code_attribute)

            if row > 3:
                code_request_type = worksheet.cell_value(row, 1)
                name_request_type = worksheet.cell_value(row, 2)
                code_attribute_values = []
                for i in range(0, len(attribute_rage)):
                    code_attribute_values.append(worksheet.cell_value(row, 2 + i + 1))

                code_department = worksheet.cell_value(row, 3 + len(attribute_rage))
                name_department = worksheet.cell_value(row, 4 + len(attribute_rage))
                assignment_rule_code = worksheet.cell_value(row, 5 + len(attribute_rage))
                if not code_attribute_values or not code_department or not code_request_type or not assignment_rule_code:
                    raise ValidationError(_("File sai định dạng template!"))
                items.append((0, 0, {
                    'name_request_type': name_request_type,
                    'code_request_type': code_request_type,
                    'code_attribute': str(attribute_rage),
                    'code_department': code_department,
                    'name_department': name_department,
                    'code_attribute_values': str(code_attribute_values),
                    'assignment_rule_code': assignment_rule_code
                }))
        return items

    def update_data(self):
        if self.type == 'request_type':
            self.update_request_type()
        elif self.type == 'attribute':
            self.update_attribute()
        elif self.type == 'attribute_value':
            self.update_attribute_value()
        elif self.type == 'rule':
            self.update_rule()

    def update_request_type(self):
        self.ensure_one()
        if self.request_type_ids:
            for data in self.request_type_ids:
                data.log = ""
                if not all([data.name, data.code]):
                    data.log += _("Không được bỏ trống thông tin!" + '\n')
                    continue
                request_type = self.env['request.type'].search([('code', '=', data.code.strip())], limit=1)
                if not request_type:
                    self.env['request.type'].create({
                        'name': data.name.strip(),
                        'code': data.code.strip()
                    })
                    data.log += _("Nhập dữ liệu thành công!" + '\n')
                else:
                    data.log += _("Bản ghi đã tồn tại!" + '\n')
                    continue

            self.state = 'posted'
        else:
            raise ValidationError(_("Chưa có dữ liệu!"))

    def update_attribute(self):
        self.ensure_one()
        if self.attribute_ids:
            for data in self.attribute_ids:
                data.log = ""
                if not all([data.name, data.code]):
                    data.log += _("Không được bỏ trống thông tin!" + '\n')
                    continue
                attribute = self.env['bas.attribute'].search([('code', '=', data.code.strip())], limit=1)
                if not attribute:
                    self.env['bas.attribute'].create({
                        'name': data.name.strip(),
                        'code': data.code.strip()
                    })
                    data.log += _("Nhập dữ liệu thành công!" + '\n')
                else:
                    data.log += _("Bản ghi đã tồn tại!" + '\n')
                    continue

            self.state = 'posted'
        else:
            raise ValidationError(_("Chưa có dữ liệu!"))

    def update_attribute_value(self):
        self.ensure_one()
        if self.attribute_value_ids:
            for data in self.attribute_value_ids:
                data.log = ""
                if not all([data.name, data.code, data.code_attribute]):
                    data.log += _("Không được bỏ trống thông tin!" + '\n')
                    continue
                attribute_value = self.env['bas.attribute.value'].search([('code', '=', data.code.strip())], limit=1)
                if not attribute_value:
                    attribute_value = self.env['bas.attribute.value'].create({
                        'name': data.name.strip(),
                        'code': data.code.strip(),
                        'from_active': '2022-01-01',
                        'to_active': '9998-01-01'
                    })

                attribute = self.env['bas.attribute'].search([('code', '=', data.code_attribute.strip())], limit=1)
                if not attribute:
                    data.log += _("Không tìm thấy thuộc tính!" + '\n')
                    continue
                else:
                    if attribute_value.id in attribute.line_ids.mapped('attribute_value_id').ids:
                        data.log += _("Giá trị thuộc tính đã có!" + '\n')
                        continue
                    else:
                        self.env['bas.attribute.line'].create({
                            'attribute_id': attribute.id,
                            'attribute_value_id': attribute_value.id
                        })
                        data.log += _("Nhập dữ liệu thành công!" + '\n')
            self.state = 'posted'
        else:
            raise ValidationError(_("Chưa có dữ liệu!"))

    def update_rule(self):
        self.ensure_one()
        if self.rule_ids:
            for data in self.rule_ids:
                data.log = ""
                if not all([data.code_department, data.code_attribute, data.code_request_type,
                            data.code_attribute_values]):
                    data.log += _("Không được bỏ trống thông tin!" + '\n')
                    continue

                request_type = self.env['request.type'].search([('code', '=', data.code_request_type.strip())], limit=1)
                if not request_type:
                    data.log += _("Không tìm thấy chủ đề!" + '\n')
                    continue

                arr_code_attrs = ast.literal_eval(data.code_attribute)
                check_attr = False
                for attr in arr_code_attrs:
                    attribute = self.env['bas.attribute'].search([('code', '=', attr)], limit=1)
                    if not attribute:
                        check_attr = True
                        data.log += _("Không tìm thấy thuộc tính " + str(attr) + '\n')
                if check_attr:
                    continue
                department = self.env['hr.department'].search([('code', '=', data.code_department.strip())], limit=1)
                if not department:
                    data.log += _("Không tìm thấy phòng ban!" + '\n')
                    continue
                employee = self.env['hr.employee'].search([('barcode', '=', data.assignment_rule_code.strip())],
                                                          limit=1)
                if not employee:
                    data.log += _("Không tìm thấy nhân viên!" + '\n')
                    continue
                assignment_rule_code = self.env['assignment.rule.code'].search(
                    [('department_id', '=', department.id), ('employee_id', '=', employee.id)], limit=1)
                if not assignment_rule_code:
                    data.log += _("Không tìm thấy mã assignment rule code!" + '\n')
                    raise ValidationError(
                        _("Không tìm thấy mã assignment rule code của nhân viên " + str(employee.barcode or '')))
                arr_code_attr_values = ast.literal_eval(data.code_attribute_values)
                check_attr_value = False
                attr_lines = []
                for i in range(0, len(arr_code_attr_values)):
                    if arr_code_attr_values[i] and arr_code_attr_values[i] != '':
                        attribute_value = self.env['bas.attribute.value'].search(
                            [('code', '=', arr_code_attr_values[i].strip())], limit=1)
                        if not attribute_value:
                            check_attr_value = True
                            data.log += _(
                                "Không tìm thấy giá trị thuộc tính " + str(arr_code_attr_values[i].strip()) + '\n')

                        attr_line = self.env['bas.attribute.line'].search(
                            [('attribute_id.code', '=', arr_code_attrs[i]),
                             ('attribute_value_id.code', '=', arr_code_attr_values[i])], limit=1)
                        if not attr_line:
                            data.log += _("Giá trị thuộc tính " + str(
                                arr_code_attr_values[i].strip()) + ' không nằm trong thuộc tính ' + str(
                                arr_code_attrs[i]) + '\n')
                        else:
                            attr_lines.append(attr_line.id)
                if check_attr_value:
                    continue
                attr_lines.sort()
                policy_rules = self.env['generic.assign.policy.rule'].search(
                    [('type_id', '=', request_type.id), ('department_id', '=', department.id)])
                check_policy_rule = False
                for p_r in policy_rules:
                    ids = p_r.attribute_value_ids.ids
                    if ids.sort() == attr_lines:
                        check_policy_rule = True
                if check_policy_rule:
                    data.log += _("Quy tắc đã tồn tại" + '\n')
                    continue
                model_request_request = self.env['ir.model'].search([('model', '=', 'request.request')], limit=1)
                if not model_request_request:
                    raise ValidationError(_('Can not find model request.request in system!'))
                policy = self.env['generic.assign.policy'].search(
                    [('type_id', '=', request_type.id), ('model_id', '=', model_request_request.id)], limit=1)
                if not policy:
                    policy = self.env['generic.assign.policy'].create({
                        'name': f'[{request_type.code}] {request_type.name}',
                        'type_id': request_type.id,
                        'model_id': model_request_request.id,
                    })
                policy_rule = self.env['generic.assign.policy.rule'].create({
                    'name': assignment_rule_code.code,
                    'policy_id': policy.id,
                    'active': True,
                    'department_id': department.id,
                    'assignment_code_id': assignment_rule_code.id,
                    'attribute_value_ids': [(6, 0, attr_lines)],
                    'sla_normal': 8,
                    'sla_emergency': 4,
                })
                data.log += _("Tạo thành công" + '\n')

            self.state = 'posted'
        else:
            raise ValidationError(_("Chưa có dữ liệu!"))


class ImportMasterDataHRPortalRequestType(models.Model):
    _name = 'import.masterdata.hr.portal.request.type'
    _description = 'Import Masterdata Hr Portal Request Type'

    parent_id = fields.Many2one(string=_("Bản nhập"), comodel_name='import.masterdata.hr.portal')
    name = fields.Char(string=_("Tên Chủ đề"))
    code = fields.Char(string=_("Mã Chủ đề"))
    log = fields.Char(string="Trạng thái")


class ImportMasterDataHRPortalAttribute(models.Model):
    _name = 'import.masterdata.hr.portal.attribute'
    _description = 'Import Masterdata Hr Portal Attribute'

    parent_id = fields.Many2one(string=_("Bản nhập"), comodel_name='import.masterdata.hr.portal')
    name = fields.Char(string=_("Tên Thuộc tính"))
    code = fields.Char(string=_("Mã Thuộc tính"))
    log = fields.Char(string="Trạng thái")


class ImportMasterDataHRPortalAttributeValue(models.Model):
    _name = 'import.masterdata.hr.portal.attribute.value'
    _description = 'Import Masterdata Hr Portal Attribute Value'

    parent_id = fields.Many2one(string=_("Bản nhập"), comodel_name='import.masterdata.hr.portal')
    name_attribute = fields.Char(string=_("Tên Thuộc tính"))
    code_attribute = fields.Char(string=_("Mã Thuộc tính"))
    name = fields.Char(string=_("Tên giá trị thuộc tính"))
    code = fields.Char(string=_("Mã Giá trị thuộc tính"))
    log = fields.Char(string="Trạng thái")


class ImportMasterDataHRPortalRule(models.Model):
    _name = 'import.masterdata.hr.portal.rule'
    _description = 'Import Masterdata Hr Portal Rule'

    parent_id = fields.Many2one(string=_("Bản nhập"), comodel_name='import.masterdata.hr.portal')
    name_request_type = fields.Char(string=_("Tên Chủ đề"))
    code_request_type = fields.Char(string=_("Mã Chủ đề"))
    code_attribute = fields.Char(string=_("Mã Thuộc tính"))
    code_department = fields.Char(string=_("Mã phòng ban"))
    name_department = fields.Char(string=_("Tên phòng ban"))
    code_attribute_values = fields.Char(string=_("Giá trị thuộc tính"))
    assignment_rule_code = fields.Char(string=_("Assignment rule code"))
    log = fields.Char(string="Trạng thái")
