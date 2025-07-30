# -*- coding: utf-8 -*-

import xlrd, base64
from odoo import models, fields, _
from odoo.exceptions import ValidationError


class AttributeImport(models.Model):
    _name = "attribute.import"
    _description = "Attribute Importer"
    _sql_constraints = [
        ('field_unique',
         'unique(name)',
         _('Tên đã tồn tại, xin hãy chọn tên khác!'))
    ]

    name = fields.Char(string=_("Tên"), required=True, copy=False)
    date_action = fields.Datetime(string=_("Ngày tạo"), default=lambda self: fields.Datetime.now(), required=True)
    user_id = fields.Many2one(comodel_name='res.users', string=_('Người tạo'), default=lambda self: self.env.user,
                              readonly=True)
    file = fields.Binary(string=_("File"))
    file_name = fields.Char(_("Tên file"))
    bas_attribute_import_ids = fields.One2many(comodel_name='attribute.import.line', inverse_name="line_id",
                                               string=_("Thông tin thuộc tính"))
    state = fields.Selection([
                ('new', _('Mới')),
                ('posted', _('Đã cập nhật'))
            ], string='Trạng thái', default='new')
    template_file_url = fields.Char(string="Template File", default=lambda self: self.env['ir.config_parameter'].get_param('web.base.url') +
                                        '/ai_masterdata_importer/static/import_template/bas_attribute_import.xlsx')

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
        self.bas_attribute_import_ids = self.read_excel(sheet)

    def read_excel(self, worksheet):
        items = [(5, 0, 0)]
        for row in range(worksheet.nrows):
            if row < 1:
                continue
            name = worksheet.cell_value(row, 0)
            code = worksheet.cell_value(row, 1)
            if row == 1 and not name and not code:
                raise ValidationError(_("File sai định dạng template!"))
            value_code = worksheet.cell_value(row, 2)
            value_name = worksheet.cell_value(row, 3)
            while not name and not code:
                row -= 1
                name = worksheet.cell_value(row, 0)
                code = worksheet.cell_value(row, 1)
            items.append((0, 0, {
                'name': name,
                'code': code,
                'value_code': value_code,
                'value_name': value_name
            }))
        return items

    def update_attribute(self):
        """
            Update attribute with data from bas_attribute_import_ids
        """
        self.ensure_one()
        if self.bas_attribute_import_ids:
            for data in self.bas_attribute_import_ids:
                data.log = ""
                name = data.name
                code = data.code
                value_name = data.value_name
                value_code = data.value_code

                if not all([name, code, value_code, value_name]):
                    data.log += _("Không được bỏ trống thông tin!")
                    continue
                attribute = self.env['bas.attribute'].search([('name', '=', name),
                                                              ('code', '=', code)], limit=1)
                if not attribute:
                    check_attr = self.env['bas.attribute'].search(['|', ('name', '=', name),
                                                                        ('code', '=', code)], limit=1)
                    if check_attr:
                        data.log += _("Tên hoặc mã thuộc tính không chính xác! ")
                    else:
                        attribute = self.env['bas.attribute'].create({
                            'name': name,
                            'code': code
                        })

                attribute_value = self.env['bas.attribute.value'].search([('name', '=', value_name),
                                                                          ('code', '=', value_code)])
                attribute_line = self.env['bas.attribute.line'].search([('attribute_value_id', 'in', attribute_value.ids),
                                                                        ('attribute_id', '=', attribute.id)], limit=1)
                if attribute_line:
                    data.log += _("Bản ghi đã tồn tại!")
                    continue
                check_attr_value_name = self.env['bas.attribute.line'].search(
                    [('attribute_value_id.name', '=', value_name),
                     ('attribute_id', '=', attribute.id)], limit=1)
                check_attr_value_code = self.env['bas.attribute.line'].search(
                    [('attribute_value_id.code', '=', value_code),
                     ('attribute_id', '=', attribute.id)], limit=1)
                if check_attr_value_name:
                    data.log += _("Tên giá trị thuộc tính đã tồn tại trong thuộc tính! ")
                if check_attr_value_code:
                    data.log += _("Mã giá trị thuộc tính đã tồn tại trong thuộc tính! ")

                if data.log:
                    continue

                attribute_value = self.env['bas.attribute.value'].create({
                    'name': value_name,
                    'code': value_code
                })

                self.env['bas.attribute.line'].create({
                    'attribute_value_id': attribute_value.id,
                    'attribute_id': attribute.id
                })
                data.log += _("Nhập dữ liệu thành công!")
            self.state = 'posted'
        else:
            raise ValidationError(_("Chưa có dữ liệu!"))


class AttributeImportLine(models.Model):
    _name = 'attribute.import.line'
    _description = 'Attribute Import Line'

    line_id = fields.Many2one(string=_("Bản nhập"), comodel_name='attribute.import')
    name = fields.Char(string=_("Tên thuộc tính"))
    code = fields.Char(string=_("Mã thuộc tính"))
    value_name = fields.Char(string=_("Tên giá trị thuộc tính"))
    value_code = fields.Char(string=_("Mã giá trị thuộc tính"))
    log = fields.Char(string="Trạng thái")
