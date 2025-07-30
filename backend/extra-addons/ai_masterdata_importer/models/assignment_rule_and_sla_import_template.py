import datetime

from odoo import models, fields, _, modules
import xlrd
from . import common

from openpyxl import load_workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill, NamedStyle
from openpyxl.utils import get_column_letter
import os
from odoo.tools.config import config
import secrets


class WizardAssignmentRuleSLAImportTemplate(models.TransientModel):
    _name = "assignment.rule.sla.import.template"
    _description = 'Assignment Rule Sla Import Template'

    def _get_model_action_permissions(self):
        published_action_permissions = super(WizardAssignmentRuleSLAImportTemplate, self)._get_model_action_permissions()
        published_action_permissions.update({
            'import_data_from_file': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],

        })
        return published_action_permissions

    def get_department_request_type_category(self):
        department_domain = [
            '|', ('parent_id', 'child_of', [self.env.user.current_department_id.id]),
            ('id', '=', self.env.user.current_department_id.id)
        ]

        departments = self.env['hr.department'].search(department_domain)

        type_domain = [('r_department_ids', 'in', departments.ids)]
        category_types = self.env['request.type'].search(type_domain)

        category_domain = [('request_type_ids', 'in', category_types.ids)]

        categories = self.env['request.category'].search(category_domain)
        return departments, category_types, categories

    def write_categories(self, categories, workbook, header_style, body_style):
        workbook.create_sheet('DM Mã Công Việc')
        sheet = workbook['DM Mã Công Việc']

        row = 2

        sheet.column_dimensions[get_column_letter(2)].width = 20
        sheet.column_dimensions[get_column_letter(3)].width = 50

        header1_cell = sheet.cell(row, 2, "Mã Công Việc")
        header1_cell.style = header_style
        header2_cell = sheet.cell(row, 3, "Tên Công Việc")
        header2_cell.style = header_style

        header1_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')
        header2_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')

        for category in categories:
            row += 1

            body1_cell = sheet.cell(row, 2, category.code or '')
            body1_cell.style = body_style

            body2_cell = sheet.cell(row, 3, category.name or '')
            body2_cell.style = body_style

    def write_category_types(self, category_types, workbook, header_style, body_style):
        workbook.create_sheet('DM Mã Chủ Đề')
        sheet = workbook['DM Mã Chủ Đề']

        row = 2

        sheet.column_dimensions[get_column_letter(2)].width = 20
        sheet.column_dimensions[get_column_letter(3)].width = 50
        sheet.column_dimensions[get_column_letter(4)].width = 50

        header1_cell = sheet.cell(row, 2, "Mã Chủ Đề")
        header1_cell.style = header_style
        header2_cell = sheet.cell(row, 3, "Tên Chủ Đề")
        header2_cell.style = header_style
        header3_cell = sheet.cell(row, 3, "Mã Nhóm chức năng")
        header3_cell.style = header_style

        header1_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')
        header2_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')
        header2_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')

        for category_type in category_types:
            row += 1

            body1_cell = sheet.cell(row, 2, category_type.code or '')
            body1_cell.style = body_style

            body2_cell = sheet.cell(row, 3, category_type.name or '')
            body2_cell.style = body_style

            service_ids = category_type.service_ids
            service = service_ids and service_ids[0] or False
            service_code = service and service.code or ''

            body3_cell = sheet.cell(row, 4, service_code or '')
            body3_cell.style = body_style

    def write_departments(self, departments, workbook, header_style, body_style):
        workbook.create_sheet('DM Mã phòng ban')
        sheet = workbook['DM Mã phòng ban']

        row = 2

        sheet.column_dimensions[get_column_letter(2)].width = 20
        sheet.column_dimensions[get_column_letter(3)].width = 50
        sheet.column_dimensions[get_column_letter(4)].width = 25
        sheet.column_dimensions[get_column_letter(5)].width = 25

        header1_cell = sheet.cell(row, 2, "Mã Phòng Ban")
        header1_cell.style = header_style
        header2_cell = sheet.cell(row, 3, "Tên Phòng ban")
        header2_cell.style = header_style
        header3_cell = sheet.cell(row, 4, "Tên Viết Tắt")
        header3_cell.style = header_style
        header4_cell = sheet.cell(row, 5, "Mã đơn vị trực thuộc")
        header4_cell.style = header_style

        header1_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')
        header2_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')
        header3_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')
        header4_cell.fill = PatternFill(start_color='fcb103', end_color='fcb103', fill_type='solid')

        for department in departments:
            row += 1

            body1_cell = sheet.cell(row, 2, department.code or '')
            body1_cell.style = body_style

            body2_cell = sheet.cell(row, 3, department.name or '')
            body2_cell.style = body_style

            body3_cell = sheet.cell(row, 4, department.name_short or '')
            body3_cell.style = body_style

            body4_cell = sheet.cell(row, 5, department.company_code or '')
            body4_cell.style = body_style

    def get_template_file(self):
        static_template_path = modules.module.get_resource_path('ai_masterdata_importer', 'static', 'import_template' ,
                                                                'quy-tac-giao-viec-sla-template.xlsx')

        f = open(static_template_path, 'rb')

        data = f.read()
        f.close()

        file_id = '{}-{}-{}'.format(common.generate_random_string(8), self.env.user.id,
                                    datetime.datetime.now().strftime('%Y%m%d%H%M%S'))
        path = os.path.join(config.get('data_dir'), "tmp")
        if not os.path.exists(path):
            os.mkdir(path, 0o777)

        filename = f"{file_id}.xlsx"
        filepath = os.path.join(path, filename)

        with open(filepath, 'wb') as d:
            d.write(data)

        workbook = load_workbook(filename=filepath)

        departments, category_types, categories = self.get_department_request_type_category()

        header_style = NamedStyle(name="header")
        header_style.alignment = Alignment(horizontal="center", vertical="top")
        header_style.border = Border(left=Side(style='hair'), right=Side(style='hair'),
                               top=Side(style='hair'), bottom=Side(style='hair'))
        header_style.font = Font(bold=True, size="12")

        body_style = NamedStyle(name="body")
        body_style.alignment = Alignment(horizontal="center", vertical="top")
        body_style.border = Border(left=Side(style='hair'), right=Side(style='hair'),
                                   top=Side(style='hair'), bottom=Side(style='hair'))
        body_style.font = Font(size="11")

        std = workbook.get_sheet_by_name('Sheet2')
        workbook.remove_sheet(std)
        std = workbook.get_sheet_by_name('Sheet3')
        workbook.remove_sheet(std)

        self.write_categories(categories, workbook, header_style, body_style)
        self.write_category_types(category_types, workbook, header_style, body_style)
        self.write_departments(departments, workbook, header_style, body_style)

        workbook.save(filename=filepath)

        return file_id
