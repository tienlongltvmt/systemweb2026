# -*- coding: utf-8 -*-
# from odoo.osv import expression
from odoo.exceptions import ValidationError, MissingError
# import pytz
# import base64
from odoo import fields, models, api, _
# from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
# from odoo.tools.mail import is_html_empty
import json
import xlsxwriter
from io import BytesIO

# from datetime import datetime, timedelta, date
# import calendar
# from collections import OrderedDict
# from odoo.tools.misc import get_lang
# from odoo.addons.ai_common_api.models.base import has_authorize
from odoo.addons.ai_masterdata_importer.models import common


def convert_human_readable_size(size, decimal_places=2):
    """
    Convert file size in bytes to human-readable text
    :param size:
    :param decimal_places:
    :return:
    """
    for unit in ['Bytes', 'KB', 'MB', 'GB', 'TB']:
        if size < 1024.0:
            break
        size /= 1024.0
    return f"{round(size, decimal_places)} {unit}"


class RequestRequest(models.Model):
    _inherit = "request.request"

    # _readonly_fields_started = ['type_id', 'category_id', 'attribute_ids', 'attribute_value_ids']
    # _allow_fields_update = ['type_id', 'category_id', 'attribute_ids', 'attribute_value_ids', 'default_impact' 'default_urgency',
    #                         'short_name', 'name_request', 'request_text', 'partner_name', 'contract_department_sign']

    def _get_published_model_action(self):
        published_model_action = super(RequestRequest, self)._get_published_model_action()
        published_model_action.extend([
            'export_request_request_excel'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequest, self)._get_model_action_permissions()
        published_action_permissions.update({
            'export_request_request_excel': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'action_reject': ['sz2_servicedesk_customize.res_permissions_request_general'],
            'upload_request_attachment': ['sz2_servicedesk_customize.res_permissions_request_general']
        })
        return published_action_permissions

    def _readonly_fields_started(self):
        readonly_fields_started = ['type_id', 'category_id', 'attribute_ids', 'attribute_value_ids']
        return readonly_fields_started

    def _allow_fields_update(self):
        allow_fields_update = ['type_id', 'category_id', 'attribute_ids', 'attribute_value_ids',
                                'default_impact', 'default_urgency', 'returned_request_ids',
                                'short_name', 'name_request', 'request_text', 'partner_name',
                                'contract_department_sign', 'urgency_reason', 'is_private']
        return allow_fields_update
    def _create_export_excel_file(self, data_request, data_attribute, hidden_columns):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self.env['request.utils'].get_cell_format(workbook)
        self.create_request_request_file(data_request, data_attribute, hidden_columns, sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def export_request_request_excel(self, **kwargs):
        filter_condition = json.loads(kwargs.get('params', '{}')).get('filter_conditions', {})
        if not isinstance(filter_condition, dict):
            filter_condition = json.loads(filter_condition)
            if not isinstance(filter_condition, dict):
                filter_condition = {}
        sort = json.loads(kwargs.get('params', '{}')).get('sort', 'create_date desc')
        attribute_ids = json.loads(kwargs.get('params', '{}')).get('attribute_ids', [])
        hidden_columns = filter_condition.get('hidden_columns', [])
        data_request, data_attribute = self.build_data_request_request_for_excel(attribute_ids, filter_condition, sort)
        file = self._create_export_excel_file(data_request, data_attribute, hidden_columns)
        filename = "Báo cáo danh sách công việc.xlsx"
        return file.read(), filename

    def build_data_request_request_for_excel(self, attribute_ids, filter_condition=None, sort='create_date desc'):

        tracking_request_group = filter_condition.get('tracking_request_group', False)
        if not tracking_request_group:
            get_requests = self.env['request.request'].with_context(export_excel=True,
                                                                    export_attributes=attribute_ids).get_data_for_list_api(
                filter_conditions=filter_condition, page=1, limit=None, sort=sort)
        else:
            get_requests = self.env['request.request'].with_context(export_excel=True,
                                                                    export_attributes=attribute_ids).get_list_requests_for_inspector(
                filter_conditions=filter_condition, page=1, limit=None, sort=sort)

        if not get_requests:
            raise ValidationError("Không có bản ghi nào để xuất Excel!")
        data_request = get_requests['data']

        data_attribute = []
        list_attributes = self.env['bas.attribute'].search([('id', 'in', attribute_ids)])
        if not list_attributes:
            return data_request, data_attribute

        for attr in list_attributes:
            data_attribute.append({
                "id": attr.id,
                "name": attr.name,
                "code": attr.code
            })

        return data_request, data_attribute

    def insert_value_into_sheet(self, sheet, row, col, data, style):
        sheet.write(row, col, data, style)
        return col + 1

    def fill_date_in_file(self, record, info_attribute, sheet, row, col, style_dict):
        rate_done_request = ''
        if (record['request_done_count'] and record['request_count']) or ((record['request_done_count'] == 0)):
            rate_done_request = str(record['request_done_count']) + '/' + str(record['request_count'])

        col = self.insert_value_into_sheet(sheet, row, col, record['type']['name'], style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, record['name'], style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, str(record['name_request']), style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, record['category_id']['name'], style_dict)

        if len(info_attribute):
            for i in range(0, len(info_attribute)):
                sheet.write(row, col + i, '', style_dict)
            for attr in record['attributes']:
                sheet.write(row, info_attribute[attr['code']],
                            '[' + str(attr['attribute_values']['code']) + '] ' + str(attr['attribute_values']['name']),
                            style_dict)

        col = self.insert_value_into_sheet(sheet, row, col + len(info_attribute),
                                           record['author_department']['name'] if 'name' in record[
                                               'author_department'] else '', style_dict)
        col = self.insert_value_into_sheet(sheet, row, col,
                                           common.convert_utc_to_local_datetime(record['deadline_date'],
                                                                                '%d/%m/%Y %H:%M'), style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, record['assign_department']['name'] if 'name' in record[
            'author_department'] else '', style_dict)
        col = self.insert_value_into_sheet(sheet, row, col,
                                           record['state']['name'] if 'name' in record['state'] else '', style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, rate_done_request, style_dict)
        col = self.insert_value_into_sheet(sheet, row, col,
                                           common.convert_utc_to_local_datetime(record['date_modified'],
                                                                                '%d/%m/%Y %H:%M'), style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, common.convert_utc_to_local_datetime(record['create_date'],
                                                                                                 '%d/%m/%Y %H:%M'),
                                           style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, record['create_uid']['name'], style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, record['user_id']['name'], style_dict)
        # col = self.insert_value_into_sheet(sheet, row, col, record['default_urgency']['name'], style_dict)
        col = self.insert_value_into_sheet(sheet, row, col, record['default_impact']['name'], style_dict)

    def create_request_request_file(self, data_request, data_attribute, hidden_columns, sheet, style_dict):
        n = 4
        info_attribute = {}

        sheet.set_column(1, 1, 15)
        sheet.set_column(2, 2, 20)
        sheet.set_column(3, 3, 60)
        sheet.set_column(4, 4, 25)

        sheet.set_row(1, 30)

        sheet.merge_range(1, 1, 1, 12, 'TRA CỨU CÔNG VIỆC', style_dict['eighteen_normal_header_center'])

        sheet.write(3, 1, 'Loại', style_dict['table_header_center'])
        sheet.write(3, 2, 'Mã hồ sơ/ công việc', style_dict['table_header_center'])
        sheet.write(3, 3, 'Tiêu đề', style_dict['table_header_center'])
        sheet.write(3, 4, 'Tên loại công việc', style_dict['table_header_center'])

        if len(data_attribute):
            for attr_id in data_attribute:
                name_column = '[' + str(attr_id['code']) + '] - ' + str(attr_id['name'])
                sheet.write(3, n + 1, name_column, style_dict['table_header_center'])
                info_attribute.update({
                    attr_id['code']: n + 1
                })
                sheet.set_column(n + 1, n + 1, 30)
                n = n + 1

        sheet.set_column(n + 1, n + 1, 35)
        sheet.set_column(n + 2, n + 2, 25)
        sheet.set_column(n + 3, n + 3, 35)
        sheet.set_column(n + 4, n + 4, 20)
        sheet.set_column(n + 5, n + 5, 25)
        sheet.set_column(n + 6, n + 6, 30)
        sheet.set_column(n + 7, n + 7, 25)
        sheet.set_column(n + 8, n + 8, 25)
        sheet.set_column(n + 9, n + 9, 25)
        sheet.set_column(n + 10, n + 10, 25)
        # sheet.set_column(n + 11, n + 11, 25)

        sheet.write(3, n + 1, 'Phòng ban yêu cầu', style_dict['table_header_center'])
        sheet.write(3, n + 2, 'Deadline', style_dict['table_header_center'])
        sheet.write(3, n + 3, 'Phòng ban thực hiện', style_dict['table_header_center'])
        sheet.write(3, n + 4, 'Trạng thái', style_dict['table_header_center'])
        sheet.write(3, n + 5, 'Số công việc đã xử lý', style_dict['table_header_center'])
        sheet.write(3, n + 6, 'Ngày xử lý', style_dict['table_header_center'])
        sheet.write(3, n + 7, 'Thời gian tạo', style_dict['table_header_center'])
        sheet.write(3, n + 8, 'Người yêu cầu', style_dict['table_header_center'])
        sheet.write(3, n + 9, 'Người nhận', style_dict['table_header_center'])
        # sheet.write(3, n + 10, 'Mức độ ưu tiên', style_dict['table_header_center'])
        sheet.write(3, n + 10, 'Phân loại thông tin', style_dict['table_header_center'])

        row = 4
        col = 1

        for rec in data_request:
            self.fill_date_in_file(rec, info_attribute, sheet, row, col, style_dict['table_bold_left'])
            if rec['children']:
                for child in rec['children']:
                    col = 1
                    row += 1
                    self.fill_date_in_file(child, info_attribute, sheet, row, col, style_dict['table_normal_left'])

            col = 1
            row += 1

        if hidden_columns:
            dict_columns_excel = self.build_columns_export_excel(n)
            for hidden_col in hidden_columns:
                if hidden_col in dict_columns_excel:
                    self.hidden_columns_export_excel(sheet, dict_columns_excel[hidden_col])

    def hidden_columns_export_excel(self, sheet, col):
        sheet.set_column(col, col, None, None, {'hidden': True})

    def build_columns_export_excel(self, col):
        return {
            'type': 1,
            'name': 2,
            'name_request': 3,
            'category_id': 4,
            'author_department': col + 1,
            'deadline_date': col + 2,
            'assign_department': col + 3,
            'state': col + 4,
            'rate_done_request': col + 5,
            'date_modified': col + 6,
            'create_date': col + 7,
            'create_uid': col + 8,
            'user_id': col + 9,
            # 'default_urgency': col + 10,
            'default_impact': col + 10
        }


