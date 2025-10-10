# -*- coding: utf-8 -*-

from openpyxl import load_workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill, NamedStyle
from openpyxl.utils import get_column_letter
import os
from odoo.tools.config import config
import secrets
import xlsxwriter
from odoo.tools.misc import get_lang
from datetime import datetime, timedelta
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
from bs4 import BeautifulSoup

PROJECT_TITLE_LIST = [
    {'label': 'Mã dự án', 'width': 15, 'text_format': 'text1', 'value': 'rec.code'},
    {'label': 'Tên dự án', 'width': 20, 'text_format': 'text1', 'value': 'rec.name'},
    {'label': 'Mô tả', 'width': 40, 'text_format': 'text1',
     'value': 'BeautifulSoup(rec.description).get_text() if rec.description else ""'},
    {'label': 'Cấp dự án', 'width': 15, 'text_format': 'text4', 'value': 'rec.project_level'},
    {'label': 'Loại dự án', 'width': 20, 'text_format': 'text1', 'value': 'rec.project_type_id.name or ""'},
    {'label': 'Mã dự án cấp trên', 'width': 15, 'text_format': 'text4', 'value': 'rec.parent_id.code or ""'},
    {'label': 'Mã phòng ban thực hiện', 'width': 15, 'text_format': 'text4', 'value': 'rec.department_id.code or ""'},
    {'label': 'Tên phòng ban thực hiện', 'width': 30, 'text_format': 'text4', 'value': 'rec.department_id.name or ""'},
    {'label': 'Nhà thầu', 'width': 20, 'text_format': 'text4', 'value': 'rec.partner_id.name or ""'},
    {'label': 'Tổng ngân sách', 'width': 20, 'text_format': 'text5', 'value': 'rec.fund_amount_total or ""'},
    {'label': 'Tổng giá trị thực tế', 'width': 20, 'text_format': 'text5',
     'value': 'rec.actual_fund_amount_total or ""'},
    {'label': 'Mã nhóm chức năng', 'width': 15, 'text_format': 'text4', 'value': 'rec.service_id.code or ""'},
    {'label': 'Tên nhóm chức năng', 'width': 25, 'text_format': 'text4', 'value': 'rec.service_id.name or ""'},
    {'label': 'Email Giám đốc', 'width': 30, 'text_format': 'text4',
     'value': 'rec.director_id.employee_id.work_email or ""'},
    {'label': 'Email Quản lý', 'width': 30, 'text_format': 'text4',
     'value': 'rec.manager_id.employee_id.work_email or ""'},
    {'label': 'Ngày dự kiến bắt đầu', 'width': 20, 'text_format': 'text3', 'value': 'rec.estimate_start_date or ""'},
    {'label': 'Ngày kết thúc dự kiến', 'width': 20, 'text_format': 'text3', 'value': 'rec.estimate_end_date or ""'},
    {'label': 'Thành viên\n(Email | Vai trò)', 'width': 50, 'text_format': 'text4', 'value': 'employee_str'},
    {'label': 'Cột mốc\n(Tiêu đề | Mục tiêu | Thời hạn)', 'width': 50, 'text_format': 'text4', 'value': 'milestone_str'}
]


def generate_random_string(n):
    """Generate random string with length is n"""
    return secrets.token_hex(n)


def convert_utc_to_local_datetime(source, option=DEFAULT_SERVER_DATETIME_FORMAT):
    if not source:
        return ''
    difference = 7
    utc_date = datetime.strptime(source, '%Y-%m-%d %H:%M:%S')
    local_date = utc_date + timedelta(hours=difference)
    return local_date.strftime(option)


def import_error(error_dict, row, msg):
    if row in error_dict:
        error_dict[row] += "\n" + msg
    else:
        error_dict[row] = msg


def generate_error_id_name(user_id):
    error_id = generate_random_string(8)
    if not isinstance(user_id, int):
        return error_id
    else:
        return '{}_{}'.format(user_id, error_id)


def create_error_excel(data, content, end_column, error_id=False):
    """
        Create error excel file
    """
    if not error_id:
        error_id = generate_random_string(8)
    path = os.path.join(config.get('data_dir'), "tmp")
    if not os.path.exists(path):
        os.mkdir(path, 0o777)

    filename = f"{error_id}.xlsx"
    filepath = os.path.join(path, filename)
    with open(filepath, 'wb') as d:
        d.write(data)

    workbook = load_workbook(filename=filepath)
    sheet = workbook.active
    header = NamedStyle(name="header")
    header.alignment = Alignment(horizontal="center", vertical="top")
    header.border = Border(left=Side(style='hair'), right=Side(style='hair'),
                           top=Side(style='hair'), bottom=Side(style='hair'))
    header.font = Font(name='Arial', bold=True, size="12")
    header_cell = sheet.cell(2, end_column, "Lỗi")
    header_cell.style = header
    sheet.cell(3, end_column).style = header
    # color_cell = sheet.cell(2, end_column-1).fill.start_color.index
    # header_cell.fill = PatternFill(start_color=color_cell, end_color=color_cell, fill_type='solid')
    # if end_column > 13:
    #     sheet.cell(3, end_column).fill = PatternFill(start_color=color_cell, end_color=color_cell, fill_type='solid')
    font_style = Font(name='Arial', size="12", color='00FF0000')

    cell_width = 0
    for r, item in content.items():
        cell = sheet.cell(r + 1, end_column, item)
        cell.font = font_style
        cell.alignment = Alignment(wrap_text=True, vertical='top')
        sheet.row_dimensions[r + 1].height = len(item.split('\n')) * 16
        if cell_width < len(max(item.split('\n'), key=len)):
            cell_width = len(max(item.split('\n'), key=len))

    sheet.column_dimensions[get_column_letter(end_column)].width = cell_width + 10
    workbook.save(filename=filepath)

    return error_id


def create_format_file(report_id):
    path = os.path.join(config.get('data_dir'), "tmp")
    if not os.path.exists(path):
        os.mkdir(path, 0o777)

    filename = f"{report_id}.xlsx"
    filepath = os.path.join(path, filename)

    workbook = xlsxwriter.Workbook(filename=filepath)
    sheet = workbook.add_worksheet()

    title1 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'center',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': True,
    })

    title2 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'center',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': True
    })

    title3 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'center',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': True,
        'bg_color': '#FFFF00'
    })

    text1 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'left',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': False
    })

    text1_bold = workbook.add_format({
        'valign': 'vcenter',
        'align': 'left',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': True
    })

    text2 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'right',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': False
    })

    text3 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'right',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': False,
        'num_format': 'dd-mm-yyyy'
    })

    text3_bold = workbook.add_format({
        'valign': 'vcenter',
        'align': 'right',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': True,
        'num_format': 'dd-mm-yyyy'
    })

    text4 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'center',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': False
    })

    text4_bold = workbook.add_format({
        'valign': 'vcenter',
        'align': 'center',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': True
    })

    text5 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'right',
        'border': 1,
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': False,
        'num_format': '#,##0'
    })

    text6 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'left',
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': False
    })

    text7 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'left',
        'font_name': 'Times New Roman',
        'font_size': 12,
        'text_wrap': True,
        'bold': False,
        'num_format': '#,##0'
    })

    return workbook, sheet, title1, title2, text1, text2, text3, text4, text5, text6, text7, title3, text3_bold, text4_bold, text1_bold

def create_assignment_code_file(records, sheet, title1, title2, text1, text2):
    sheet.set_column(1, 1, 20)
    sheet.set_column(1, 2, 30)
    sheet.set_column(1, 3, 30)
    sheet.set_column(1, 4, 20)
    sheet.set_column(1, 5, 30)
    sheet.set_column(1, 6, 45)
    sheet.set_column(1, 7, 25)

    sheet.set_row(1, 69)

    sheet.merge_range(1, 3, 1, 5, 'DANH SÁCH MÃ GIAO VIỆC', title1)

    sheet.write(4, 1, 'Mã giao việc', title1)
    sheet.write(4, 2, 'Bộ phận tiếp nhận', title1)
    sheet.write(4, 3, 'Tên nhân viên', title1)
    sheet.write(4, 4, 'Email', title1)
    sheet.write(4, 5, 'Ghi chú', title1)
    sheet.write(4, 6, 'Ngày hiện lực', title1)
    sheet.write(4, 7, 'Trạng thái', title1)

    row = 5
    col = 1

    lang = get_lang(records.env)

    for rec in records:
        active_from_date = lang.get_format_datetime_for_export(rec.active_from, type='date_format') if rec.active_from else ''
        active_to_date = lang.get_format_datetime_for_export(rec.active_to, type='date_format') if rec.active_to else ''

        sheet.write(row, col, rec.code, text1)
        col += 1
        sheet.write(row, col, rec.department_id.name, text1)
        col += 1
        sheet.write(row, col, rec.employee_id.name, text1)
        col += 1
        sheet.write(row, col, rec.employee_id.work_email if rec.employee_id.work_email else '', text1)
        col += 1
        sheet.write(row, col, rec.note if rec.note else '', text1)
        col += 1
        sheet.write(row, col, str(active_from_date) + ' ~ ' + str(active_to_date), text1)
        col += 1
        sheet.write(row, col, 'Hiệu lực' if rec.active else 'Hết hiệu lực', text1)

        col = 1
        row += 1


def create_request_type_file(records, sheet, title1, text1, text3):
    sheet.set_column(1, 1, 15)
    sheet.set_column(2, 2, 15)
    sheet.set_column(3, 3, 40)
    sheet.set_column(4, 4, 10)
    sheet.set_column(5, 5, 30)
    sheet.set_column(6, 6, 35)
    sheet.set_column(7, 7, 10)
    sheet.set_column(8, 8, 10)
    sheet.set_column(9, 9, 10)
    sheet.set_column(10, 10, 10)
    sheet.set_column(11, 11, 25)
    sheet.set_column(12, 12, 15)
    sheet.set_column(13, 13, 25)
    sheet.set_column(14, 14, 15)

    sheet.set_row(1, 30)

    sheet.merge_range(1, 4, 1, 11, 'DANH SÁCH MÃ CHỨC NĂNG NHIỆM VỤ', title1)

    sheet.write(4, 1, 'Mã chức năng nhiệm vụ cha', title1)
    sheet.write(4, 2, 'Mã chức năng nhiệm vụ', title1)
    sheet.write(4, 3, 'Tên chức năng nhiệm vụ', title1)
    sheet.write(4, 4, 'Mã nhóm chức năng', title1)
    sheet.write(4, 5, 'Tên nhóm chức năng', title1)
    sheet.write(4, 6, 'Mã Loại Công việc', title1)
    sheet.write(4, 7, 'Hồ sơ', title1)
    sheet.write(4, 8, 'Giao việc', title1)
    sheet.write(4, 9, 'Dịch vụ hỗ trợ', title1)
    sheet.write(4, 10, 'Mã Thuộc tính', title1)
    sheet.write(4, 11, 'Ngày hiệu lực', title1)
    sheet.write(4, 12, 'Trạng thái', title1)
    sheet.write(4, 13, 'Người tạo', title1)
    sheet.write(4, 14, 'Ngày tạo', title1)

    row = 5
    col = 1

    lang = get_lang(records.env)

    for rec in records:
        res = {}
        if rec.categ_line_ids:
            for line in rec.categ_line_ids:
                work_list = tuple(line.type_ids.mapped('name'))
                existing_key = work_list in res.keys()
                if not existing_key:
                    res[work_list] = []
                res[work_list].append([i for i in line.categ_ids if line.categ_ids])
        else:
            res[''] = ', '.join(rec.categ_ids.mapped('code'))

        for key, value in res.items():
            work_type_list = key
            if key != '':
                category_ids = get_all_category(value)
                category_list = get_all_type(category_ids)
            else:
                category_list = value

            active_from_date = lang.get_format_datetime_for_export(rec.from_active, type='date_format') if rec.from_active else ''
            active_to_date = lang.get_format_datetime_for_export(rec.to_active, type='date_format') if rec.to_active else ''

            sheet.write(row, col, rec.parent_id.code if rec.parent_id.code else '', text1)
            col += 1
            sheet.write(row, col, rec.code, text1)
            col += 1
            sheet.write(row, col, rec.name, text1)
            col += 1
            sheet.write(row, col, ", ".join(rec.service_ids.mapped('code')), text1)
            col += 1
            sheet.write(row, col, ", ".join(rec.service_ids.mapped('name')), text1)
            col += 1
            sheet.write(row, col, category_list, text1)
            col += 1
            sheet.write(row, col, 'x' if 'Hồ sơ' in work_type_list else '', text1)
            col += 1
            sheet.write(row, col, 'x' if 'Giao việc' in work_type_list else '', text1)
            col += 1
            sheet.write(row, col, 'x' if 'Dịch vụ hỗ trợ' in work_type_list else '', text1)
            col += 1
            sheet.write(row, col, ", ".join(rec.attribute_ids.mapped('code')), text1)
            col += 1
            sheet.write(row, col, str(active_from_date) + ' ~ ' + str(active_to_date), text1)
            col += 1
            sheet.write(row, col, 'Hiệu lực' if rec.active else 'Hết hiệu lực', text1)
            col += 1
            sheet.write(row, col, rec.create_uid.name, text1)
            col += 1
            sheet.write(row, col, rec.create_date, text3)

            col = 1
            row += 1


def get_all_category(data):
    result = []
    for res in range(0, len(data)):
        result += data[res]
    result = list(set(result))

    return result


def get_all_type(data):
    result = []
    for rec in data:
        result.append(rec.code)
    result = ', '.join(set(result))
    return result


def create_generic_assign_policy_file(records, sheet, title2, text1, text3, text4):
    attribute_list = []
    for rec in records:
        for att in rec.attribute_value_ids:
            attribute_name = att.attribute_id.name
            if attribute_name in attribute_list:
                continue
            attribute_list.append(att.attribute_id.name)

    max_attribute_column = len(attribute_list)

    sheet.set_column(1, 1, 15)
    sheet.set_column(2, 2, 40)
    sheet.set_column(3, 3, 15)
    sheet.set_column(4, 4, 35)
    sheet.set_column(5, 5, 25)
    sheet.set_column(6, 6, 25)
    sheet.set_column(7, 7, 20)
    for num in range(0, max_attribute_column):
        sheet.set_column(8 + num, 8 + num, 35)
    sheet.set_column(8 + max_attribute_column, 8 + max_attribute_column, 15)
    sheet.set_column(9 + max_attribute_column, 9 + max_attribute_column, 30)
    sheet.set_column(10 + max_attribute_column, 10 + max_attribute_column, 15)
    sheet.set_column(11 + max_attribute_column, 11 + max_attribute_column, 15)
    sheet.set_column(12 + max_attribute_column, 12 + max_attribute_column, 30)
    sheet.set_column(13 + max_attribute_column, 13 + max_attribute_column, 30)
    sheet.set_column(14 + max_attribute_column, 14 + max_attribute_column, 25)
    sheet.set_column(15 + max_attribute_column, 15 + max_attribute_column, 25)

    sheet.set_row(1, 40)

    sheet.merge_range(1, 4, 1, 10, 'DANH SÁCH QUY TẮC GIAO VIỆC', title2)

    sheet.write(4, 1, 'Mã đơn vị', title2)
    sheet.write(4, 2, 'Tên đơn vị', title2)
    sheet.write(4, 3, 'Mã chức năng nhiệm vụ', title2)
    sheet.write(4, 4, 'Tên chức năng nhiệm vụ', title2)
    sheet.write(4, 5, 'Mã loại công việc', title2)
    sheet.write(4, 6, 'Tên loại công việc', title2)
    sheet.write(4, 7, 'Mã giao việc', title2)
    if max_attribute_column > 1:
        sheet.merge_range(4, 8, 4, 7 + max_attribute_column, 'Thuộc tính', title2)
        sheet.write(4, 8 + max_attribute_column, 'Quy tắc giao việc Admin', title2)
        sheet.write(4, 9 + max_attribute_column, 'Định mức thời gian thực hiện', title2)
        sheet.write(4, 10 + max_attribute_column, 'Định mức hiệu suất', title2)
        sheet.write(4, 11 + max_attribute_column, 'Ngày Hiệu lực', title2)
        sheet.write(4, 12 + max_attribute_column, 'Trạng thái', title2)
        sheet.write(4, 13 + max_attribute_column, 'Người tạo', title2)
        sheet.write(4, 14 + max_attribute_column, 'Ngày tạo', title2)
    else:
        sheet.write(4, 8, 'Thuộc tính', title2)
        sheet.write(4, 9, 'Quy tắc giao việc Admin', title2)
        sheet.write(4, 10, 'Định mức thời gian thực hiện', title2)
        sheet.write(4, 11, 'Định mức hiệu suất', title2)
        sheet.write(4, 12, 'Ngày Hiệu lực', title2)
        sheet.write(4, 13, 'Trạng thái', title2)
        sheet.write(4, 14, 'Người tạo', title2)
        sheet.write(4, 15, 'Ngày tạo', title2)

    sheet.write(5, 1, '', title2)
    sheet.write(5, 2, '', title2)
    sheet.write(5, 3, '', title2)
    sheet.write(5, 4, '', title2)
    sheet.write(5, 5, '', title2)
    sheet.write(5, 6, '', title2)
    sheet.write(5, 7, '', title2)
    if max_attribute_column > 1:
        for num in range(0, len(attribute_list)):
            sheet.write(5, 8 + num, '0' + str(num + 1) + ' ' + str(attribute_list[num]), title2)
        sheet.write(5, 8 + max_attribute_column, '', title2)
        sheet.write(5, 9 + max_attribute_column, '', title2)
        sheet.write(5, 10 + max_attribute_column, '', title2)
        sheet.write(5, 11 + max_attribute_column, '', title2)
        sheet.write(5, 12 + max_attribute_column, '', title2)
        sheet.write(5, 13 + max_attribute_column, '', title2)
        sheet.write(5, 14 + max_attribute_column, '', title2)
    else:
        sheet.write(5, 8, '01' + ' ' + str(attribute_list[0]) if attribute_list else '', title2)
        sheet.write(5, 9, '', title2)
        sheet.write(5, 10, '', title2)
        sheet.write(5, 11, '', title2)
        sheet.write(5, 12, '', title2)
        sheet.write(5, 13, '', title2)
        sheet.write(5, 14, '', title2)
        sheet.write(5, 15, '', title2)

    row = 6
    col = 1

    lang = get_lang(records.env)

    for rec in records:
        active_from_date = lang.get_format_datetime_for_export(rec.active_from, type='date_format') if rec.active_from else ''
        active_to_date = lang.get_format_datetime_for_export(rec.active_to, type='date_format') if rec.active_to else ''

        attribute_sort_list = []

        for att_header in attribute_list:
            has_value = False
            for att_body in rec.attribute_value_ids:
                if att_header == att_body.attribute_id.name:
                    attribute_sort_list.append(att_body)
                    has_value = True
                    break
            if not has_value:
                attribute_sort_list.append(False)

        sheet.write(row, col, rec.department_id.code, text1)
        col += 1
        sheet.write(row, col, rec.department_id.name, text1)
        col += 1
        sheet.write(row, col, rec.policy_id.type_id.code if rec.policy_id.type_id else '', text1)
        col += 1
        sheet.write(row, col, rec.policy_id.type_id.name if rec.policy_id.type_id else '', text1)
        col += 1
        sheet.write(row, col, ", ".join(rec.categ_ids.mapped('code')), text1)
        col += 1
        sheet.write(row, col, ", ".join(rec.categ_ids.mapped('name')), text1)
        col += 1
        sheet.write(row, col, rec.assignment_code_id.code, text1)
        col += 1
        if len(attribute_list) > 0:
            for num in range(0, len(attribute_sort_list)):
                sheet.write(row, col + num, str(attribute_sort_list[num].attribute_value_code) + ' ' + str(attribute_sort_list[num].attribute_value_id.name) if attribute_sort_list[num] else '', text1)
        else:
            sheet.write(row, col, "", text1)
            col += 1
        sheet.write(row, col + max_attribute_column, 'v' if rec.admin else '', text4)
        col += 1
        sheet.write(row, col + max_attribute_column, rec.sla_normal or 0, text4)
        col += 1
        sheet.write(row, col + max_attribute_column, rec.performance_standard or 0, text4)
        col += 1
        sheet.write(row, col + max_attribute_column, str(active_from_date) + ' ~ ' + str(active_to_date), text1)
        col += 1
        sheet.write(row, col + max_attribute_column, 'Hiệu lực' if rec.active else 'Hết hiệu lực', text4)
        col += 1
        sheet.write(row, col + max_attribute_column, rec.create_uid.name, text4)
        col += 1
        sheet.write(row, col + max_attribute_column, rec.create_date.strftime('%d/%m/%Y %H:%M:%S'), text3)

        col = 1
        row += 1


def check_valid_attribute(attribute_ids, attribute_list_ids):
    if len(attribute_ids) != len(attribute_list_ids):
        return False

    for attr in attribute_list_ids:
        if attr not in attribute_ids:
            return False
    return True


def create_bas_project_management_file(records, sheet, title1, text1, text3, text4, text5):
    sheet.set_row(1, 30)
    sheet.set_row(4, 50)

    sheet.merge_range(1, 4, 1, 11, 'DANH SÁCH DỰ ÁN', title1)

    title_row = 1
    title_col = 1
    for title in PROJECT_TITLE_LIST:
        sheet.set_column(title_row, title_col, title['width'])
        sheet.write(4, title_col, title['label'], title1)

        title_row += 1
        title_col += 1

    row = 5
    col = 1
    for rec in records:
        employee_str = ''
        for employee in rec.project_employee_ids:
            work_email = str(employee.email) if employee.email else '---'
            role_name = str(employee.employee_role.name) if employee.employee_role.name else '---'

            employee_str += work_email + ' | ' + role_name
            if employee != rec.project_employee_ids[-1] and len(rec.project_employee_ids) != 1:
                employee_str += ';\n'

        milestone_str = ''
        for milestone in rec.milestone_ids:
            milestone_name = str(milestone.name) if milestone.name else '---'
            milestone_target = str(milestone.target) if milestone.target else '---'
            milestone_deadline = str(milestone.deadline) if milestone.deadline else '---'

            milestone_str += milestone_name + ' | ' + milestone_target + ' | ' + milestone_deadline
            if milestone != rec.milestone_ids[-1] and len(rec.milestone_ids) != 1:
                milestone_str += ';\n'

        for column in PROJECT_TITLE_LIST:
            sheet.set_row(row, 50)
            sheet.write(row, col, eval(column['value']), eval(column['text_format']))
            col += 1

        row += 1
        col = 1


def create_excel_file(records, type, report_id=False):
    """
        Create excel file
    """
    if not report_id:
        report_id = generate_random_string(8)
    workbook, sheet, title1, title2, text1, text2, text3, text4, text5, text6, text7, title3, text3_bold, text4_bold, text1_bold = create_format_file(report_id)

    if type == 'assignment_code':
        create_assignment_code_file(records, sheet, title1, title2, text1, text2)
    elif type == 'request_type':
        create_request_type_file(records, sheet, title1, text1, text3)
    elif type == 'generic_assign_policy':
        create_generic_assign_policy_file(records, sheet, title2, text1, text3, text4)
    elif type == 'bas_project_management':
        create_bas_project_management_file(records, sheet, title2, text1, text3, text4, text5)
    # elif type == 'request_request':
    #     create_request_request_file(records, sheet, title1, text1, text1_bold)

    workbook.close()
    return report_id
