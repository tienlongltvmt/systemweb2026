from odoo import models, fields, api
from datetime import datetime
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
import xlsxwriter
from io import BytesIO
import json
import base64

class ReportExportAttribute(models.TransientModel):
    _name = "report.export.attribute"
    _description = 'Report Export Attribute'

    name = fields.Char(default='Export attribute')
    department_code = fields.Char(string='Mã phòng ban')
    ma_chu_de = fields.Char(string='Mã chủ đề')
    ma_loai_cong_viec = fields.Char(string='Mã loại công việc')
    ma_thuoc_tinh = fields.Char(string='Mã thuộc tính')
    state = fields.Selection(selection=[('draft', 'Nháp'), ('done', 'Hoàn thành')], default='draft')
    data = fields.Binary('data')

    def action_export_fix(self):
        #lấy data
        datas = self._get_datas_fix()
        data_attrs = self._get_data_attrs_fix()
        #tạo file excel
        return self._export_excel(datas, data_attrs)

    def _get_datas_fix(self):
        self._cr.execute("""
                    select * from report_attribute where phong_ban = %s order by chu_de, loai_cong_viec, attribute
                """ % ("'" + self.department_code + "'")
            )
        datas = self._cr.dictfetchall()
        return datas

    def _get_data_attrs_fix(self):
        params_sql = self._get_params()
        self._cr.execute("""
                    select distinct(attribute) attr_code from report_attribute where phong_ban = %s
                """ % ("'" + self.department_code + "'")
            )
        data_attrs = self._cr.dictfetchall()
        return data_attrs

    def _get_datas(self):
        params_sql = self._get_params()
        self._cr.execute("""
                    select 
                     rtype.code as chu_de, rtype.name as ten_chu_de,
                     categ.code as loai_cong_viec,  categ.name ten_loai_cong_viec,
                     department.code as phong_ban,
                     attr.code as "attribute",
                     --attr_value.code
                    string_agg(distinct(attr_value.code), ',') as attribute_values
                    from 
                    request_kind_line as wkf 
                    join request_type as rtype on rtype.id = wkf.request_type_id
                    join request_kind_line_tag as wkf_line on wkf.id = wkf_line.kind_line_id
                    join request_category as categ on categ.id = wkf_line.category_id
                    join hr_department as department on department.id = wkf_line.department_id
                    join kind_line_attribute_rel as wkf_attr_rel on wkf_attr_rel.line_id = wkf.id
                    join bas_attribute as attr on attr.id = wkf_attr_rel.attrs_id
                    join bas_attribute_line as attr_line on attr_line.attribute_id = attr.id
                    join bas_attribute_value as attr_value on attr_line.attribute_value_id = attr_value.id
                    join line_tag_attr_value_rel as wkf_attr_value_rel on wkf_attr_value_rel.tag_id = wkf_line.id
                    join bas_attribute_value as attr_value2 on attr_value2.id = wkf_attr_value_rel.attr_id
                    where attr_value2.id = attr_value.id 
                    %s
                    group by wkf.id, rtype.id, categ.id, department.id, attr.id
                    order by wkf.code, rtype.code, categ.code, department.code, attr.code
                """ % (params_sql)
                         )
        datas = self._cr.dictfetchall()
        return datas

    def _get_data_attrs(self):
        params_sql = self._get_params()
        self._cr.execute("""
                    select 
                     distinct(attr.code) attr_code
                    from 
                    request_kind_line as wkf 
                    join request_type as rtype on rtype.id = wkf.request_type_id
                    join request_kind_line_tag as wkf_line on wkf.id = wkf_line.kind_line_id
                    join request_category as categ on categ.id = wkf_line.category_id
                    join hr_department as department on department.id = wkf_line.department_id
                    join kind_line_attribute_rel as wkf_attr_rel on wkf_attr_rel.line_id = wkf.id
                    join bas_attribute as attr on attr.id = wkf_attr_rel.attrs_id
                    join bas_attribute_line as attr_line on attr_line.attribute_id = attr.id
                    join bas_attribute_value as attr_value on attr_line.attribute_value_id = attr_value.id
                    join line_tag_attr_value_rel as wkf_attr_value_rel on wkf_attr_value_rel.tag_id = wkf_line.id
                    join bas_attribute_value as attr_value2 on attr_value2.id = wkf_attr_value_rel.attr_id
                    %s
                    order by attr.code
                """ % (params_sql)
                         )
        data_attrs = self._cr.dictfetchall()
        return data_attrs

    def _get_params(self):
        params_sql = ''
        if self.department_code and self.department_code.strip() != '':
            params_sql = params_sql + " and department.code = '" + str(self.department_code.strip()) + "' "
        if self.ma_chu_de and self.ma_chu_de.strip() != '':
            params_sql = params_sql + " and rtype.code = '" + str(self.ma_chu_de.strip()) + "' "
        if self.ma_loai_cong_viec and self.ma_loai_cong_viec.strip() != '':
            params_sql = params_sql + " and categ.code = '" + str(self.ma_loai_cong_viec.strip()) + "' "
        if self.ma_thuoc_tinh and self.ma_thuoc_tinh.strip() != '':
            params_sql = params_sql + " and attr.code = '" + str(self.ma_thuoc_tinh.strip()) + "' "
        return params_sql

    def action_export(self):
        #lấy data
        datas = self._get_datas()
        data_attrs = self._get_data_attrs()
        #tạo file excel
        return self._export_excel(datas, data_attrs)

    def _export_excel(self, datas, data_attrs):
        buf = BytesIO()
        workbook = xlsxwriter.Workbook(buf, {'in_memory': False})
        sheet = workbook.add_worksheet('Danh sách')
        style = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'font_name': 'Times New Roman',
            'font_size': 11,
            'text_wrap': True,
        })
        self._write_excel(sheet, style, datas, data_attrs)
        # Encode to file
        workbook.close()
        buf.seek(0)
        out = base64.b64encode(buf.getvalue())
        buf.close()
        self.write({'data': out})
        return {
            'type': 'ir.actions.act_url',
            'url': '/web/content/report.export.attribute/%s/%s/%s' % (
                self.id, 'data', 'Quy tắc giao việc - sla'),
            'target': 'new',
        }

    def _write_excel(self, sheet, style, datas, data_attrs):
        sheet.set_column(1, 100, 20)
        sheet.write(1, 1, 'Mã chủ đề', style)
        sheet.write(1, 2, 'Tên chủ đề', style)
        sheet.write(1, 3, 'Mã loại công việc', style)
        sheet.write(1, 4, 'Tên loại công việc', style)
        sheet.merge_range(1, 5, 1, 5 + len(data_attrs) - 1, 'Thuộc tính', style)
        sheet.write(1, 5 + len(data_attrs), 'Mã Phòng Ban/Đơn vị', style)
        sheet.write(1, 6 + len(data_attrs), 'Tên Phòng Ban/Đơn vị', style)
        sheet.write(1, 7 + len(data_attrs), 'Assignment Rule code', style)
        sheet.write(1, 8 + len(data_attrs), 'SLA thường (theo giờ)', style)
        sheet.write(1, 9 + len(data_attrs), 'SLA Khẩn (theo giờ)', style)
        sheet.write(1, 10 + len(data_attrs), 'Admin', style)
        sheet.write(1, 11 + len(data_attrs), 'Hiệu lực', style)

        # đẩy colums attribute và
        for i in range(0, len(data_attrs)):
            sheet.write(2, 5 + i, str(data_attrs[i]['attr_code']), style)
        sheet.write(3, 1, '(*)', style)
        sheet.write(3, 2, '', style)
        sheet.write(3, 3, '(*)', style)
        sheet.write(3, 4, '', style)
        sheet.write(3, 5 + len(data_attrs), '(*)', style)
        sheet.write(3, 6 + len(data_attrs), '', style)
        sheet.write(3, 7 + len(data_attrs), '(*)', style)
        sheet.write(3, 8 + len(data_attrs), '(*)', style)
        sheet.write(3, 9 + len(data_attrs), '(*)', style)
        sheet.write(3, 10 + len(data_attrs), 'x hoặc 1: admin', style)
        sheet.write(3, 11 + len(data_attrs), '0: hết hiệu lực 1: hiệu lực', style)

        # đẩy data attr_values vào
        arr_row = []
        for data in datas:
            if (data['chu_de'], data['loai_cong_viec']) not in arr_row:
                arr_row.append((data['chu_de'], data['ten_chu_de'], data['loai_cong_viec'], data['ten_loai_cong_viec']))
        row = 4
        for i in arr_row:
            sheet.write(row, 1, i[0], style)
            sheet.write(row, 2, i[1], style)
            sheet.write(row, 3, i[2], style)
            sheet.write(row, 4, i[3], style)
            row += 1
        row = 4
        col = 5
        for a_r in arr_row:
            for data in datas:
                if (data['chu_de'], data['ten_chu_de'], data['loai_cong_viec'], data['ten_loai_cong_viec']) == a_r:
                    for i in range(0, len(data_attrs)):
                        if data['attribute'] == data_attrs[i]['attr_code']:
                            sheet.write(row, col + i, data['attribute_values'], style)
            row += 1

