from odoo import models, fields, api
from datetime import datetime
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
import xlsxwriter
from io import BytesIO
import json


class RequestSchedule(models.Model):
    _inherit = 'request.schedule'

    def _get_published_model_action(self):
        published_model_action = super(RequestSchedule, self)._get_published_model_action()
        published_model_action.extend([
            'export_request_schedule',
        ])
        return published_model_action

    def format_date(self, date):
        date_split = date.split('-')
        date = '{}/{}/{}'.format(date_split[2], date_split[1], date_split[0])
        return date

    def format_datetime(self, date):
        return str(date.strftime('%d/%m/%Y %H:%m'))

    def build_data_request_schedule_for_excel(self, json_value):
        domain = self.prepare_domain_list(json_value)
        request_schedules = self.search(domain, order='create_date desc')
        data = []
        for request in request_schedules:
            create_date = self.env['request.utils'].change_utc_to_local_datetime(datetime.strftime(request.create_date, DEFAULT_SERVER_DATETIME_FORMAT), '%d/%m/%Y %H:%M')
            end_date = ''
            start_date = ''
            if request.start_date:
                start_date = self.env['request.utils'].change_utc_to_local_datetime(datetime.strftime(request.start_date, DEFAULT_SERVER_DATETIME_FORMAT), '%d/%m/%Y %H:%M')
            if request.end_date:
                end_date = self.env['request.utils'].change_utc_to_local_datetime(datetime.strftime(request.end_date, DEFAULT_SERVER_DATETIME_FORMAT), '%d/%m/%Y %H:%M')
            vals = {
                'code': request.code,
                'name': request.name,
                'request_type': request.request_type_id.name or '',
                'category_id': request.category_id.name or '',
                'department_name': request.department_id.name or '',
                'request_count': len(request.request_ids.filtered(lambda request: not request.parent_id)) or '',
                'create_date': create_date,
                'start_date': start_date,
                'end_date': end_date,
                'default_impact': request._get_default_impact_label(),
                'create_uid': request.create_uid.name or '',
                'user_id': request.user_id.name
            }
            data.append(vals)
        return data

    def _create_request_schedule_file(self, data, sheet, style_dict):
        sheet.fit_to_pages(1, 0)
        sheet.set_column(0, 0, 15)
        sheet.set_column(1, 1, 30)
        sheet.set_column(2, 2, 25)
        sheet.set_column(3, 3, 25)
        sheet.set_column(4, 4, 20)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 20)
        sheet.set_column(7, 7, 20)
        sheet.set_column(8, 8, 20)
        sheet.set_column(9, 9, 20)
        sheet.set_column(10, 10, 20)

        row_pos = 2
        sheet.set_row(row_pos - 1, 40)
        header = u'CÔNG VIỆC ĐỊNH KỲ'
        sheet.merge_range('A{row_pos}:H{row_pos}'.format(row_pos=row_pos), header, style_dict['eighteen_normal_header_center'])

        row_pos += 2
        sheet.write('A{row_pos}'.format(row_pos=row_pos), u'Mã tờ trình/công việc', style_dict['table_header_center'])
        sheet.write('B{row_pos}'.format(row_pos=row_pos), u'Tiêu đề', style_dict['table_header_center'])
        sheet.write('C{row_pos}'.format(row_pos=row_pos), u'Loại công việc', style_dict['table_header_center'])
        sheet.write('D{row_pos}'.format(row_pos=row_pos), u'Phân loại thông tin', style_dict['table_header_center'])
        sheet.write('E{row_pos}'.format(row_pos=row_pos), u'Ngày tạo', style_dict['table_header_center'])
        sheet.write('F{row_pos}'.format(row_pos=row_pos), u'Số lượng công việc', style_dict['table_header_center'])
        sheet.write('G{row_pos}'.format(row_pos=row_pos), u'Phòng ban xử lý', style_dict['table_header_center'])
        sheet.write('H{row_pos}'.format(row_pos=row_pos), u'Người thực hiện', style_dict['table_header_center'])
        sheet.write('I{row_pos}'.format(row_pos=row_pos), u'Hiệu lực từ', style_dict['table_header_center'])
        sheet.write('J{row_pos}'.format(row_pos=row_pos), u'Hiệu lực đến', style_dict['table_header_center'])
        sheet.write('K{row_pos}'.format(row_pos=row_pos), u'Người tạo', style_dict['table_header_center'])
        row_pos += 1
        for item in data:
            sheet.write('A{row_pos}'.format(row_pos=row_pos), item.get('code', ''), style_dict['table_normal_center'])
            sheet.write('B{row_pos}'.format(row_pos=row_pos), item.get('name', ''), style_dict['table_normal_left'])
            sheet.write('C{row_pos}'.format(row_pos=row_pos), item.get('category_id', ''), style_dict['table_normal_left'])
            sheet.write('D{row_pos}'.format(row_pos=row_pos), item.get('default_impact', ''), style_dict['table_normal_left'])
            sheet.write('E{row_pos}'.format(row_pos=row_pos), item.get('create_date', ''), style_dict['table_normal_right'])
            sheet.write('F{row_pos}'.format(row_pos=row_pos), item.get('request_count', ''), style_dict['table_normal_right'])
            sheet.write('G{row_pos}'.format(row_pos=row_pos), item.get('department_name', ''), style_dict['table_normal_left'])
            sheet.write('H{row_pos}'.format(row_pos=row_pos), item.get('user_id', ''), style_dict['table_normal_left'])
            sheet.write('I{row_pos}'.format(row_pos=row_pos), item.get('start_date', ''), style_dict['table_normal_left'])
            sheet.write('J{row_pos}'.format(row_pos=row_pos), item.get('end_date', ''), style_dict['table_normal_left'])
            sheet.write('K{row_pos}'.format(row_pos=row_pos), item.get('create_uid', ''), style_dict['table_normal_left'])
            row_pos += 1

    def _create_excel_file(self, data):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self.env['request.utils'].get_cell_format(workbook)
        self._create_request_schedule_file(data, sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def export_request_schedule(self, **kwargs):
        filter_condition = dict(kwargs).get('params', {})
        if not isinstance(filter_condition, dict):
            filter_condition = json.loads(filter_condition)
            if not isinstance(filter_condition, dict):
                filter_condition = {}
        data = self.build_data_request_schedule_for_excel(filter_condition)
        file = self._create_excel_file(data)
        file_name = "Công việc định kỳ.xlsx"
        return file.read(), file_name

