from odoo import models, fields, api
import xlsxwriter
import os
import json
from io import BytesIO
from odoo.modules.module import get_resource_path


REQUEST_TYPE_DICT = {
    'cms': 'Hồ sơ',
    'task': 'Giao việc',
    'service_desk': 'Dịch vụ hỗ trợ'
}


class RequestRatingReportInherit(models.AbstractModel):
    _inherit = 'request.rating.report'

    def _get_published_model_action(self):
        published_model_action = super(RequestRatingReportInherit, self)._get_published_model_action()
        published_model_action.extend([
            'export_rating_report_whole_groups',  # 1
            'export_rating_report_org_level_4_department',  # 2
            'export_rating_report_login_department',  # 3
            'export_rating_report_detail_by_department',  # 4
            'export_rating_report_by_user'  # 5
        ])
        return published_model_action

    def format_date(self, date):
        date_split = date.split('-')
        date = '{}/{}/{}'.format(date_split[2], date_split[1], date_split[0])
        return date

    def format_datetime(self, date):
        return str(date.strftime('%d/%m/%Y %H:%m'))

    def increment_string(self, src_char):
        if not src_char:
            return 'A'

        last_char = src_char[len(src_char) - 1]
        prefix = ''
        if len(src_char) > 1:
            prefix = src_char[:len(src_char) - 1]

        if last_char == 'Z':
            last_char = 'A'
            prefix = self.increment_string(prefix)
            return prefix + last_char

        last_char = chr(ord(last_char) + 1)

        return prefix + last_char

    def increment_string_multi_step(self, src_char, add=1):
        for a in range(0, add):
            src_char = self.increment_string(src_char)
        return src_char

    def print_logo(self, sheet, row, col, png_file_path, x=0.6, y=0.6):
        col_char = self.increment_string_multi_step('A', col)
        index = u'{}{}'.format(col_char, row)
        sheet.insert_image(index, png_file_path, {'x_scale': x, 'y_scale': y})

    def render_general_template(self, sheet, general_data, style_dict, start_date, end_date, row, report_type, request_type=False):
        eighteen_normal_header_center = style_dict['eighteen_normal_header_center']

        normal_bold_left = style_dict['normal_bold_left']
        normal_bold_right = style_dict['normal_bold_right']

        normal_italic_center = style_dict['normal_italic_center']
        normal_right = style_dict['normal_right']

        sheet.set_row(3, 45)
        sheet.fit_to_pages(1, 0)

        # cwd = os.path.dirname(os.path.realpath(__file__))
        # cwd = cwd.replace('extra-addons/ai_request_rating_report/models', '')
        #
        # image_path_dict = {
        #     'logo': cwd + 'extra-addons/ai_request_rating_report/static/src/img/logo.png'
        # }
        image_path = get_resource_path('ai_request_rating_report', 'static/src/img', 'logo.png')
        self.print_logo(sheet, row - 2, 1, image_path, x=1, y=1.1)

        if report_type == 'whole_groups':
            title_name = 'BÁO CÁO ĐÁNH GIÁ TỔNG HỢP TOÀN TẬP ĐOÀN'
            section_name = 'Điểm đánh giá chung của Tập đoàn'
            section_name_table = 'Chi tiết đơn vị trực thuộc'

        elif report_type == 'org_level_4_department':
            title_name = 'BÁO CÁO ĐÁNH GIÁ TỔNG HỢP THEO BAN/KHỐI/ĐƠN VỊ THÀNH VIÊN'
            section_name = 'Điểm đánh giá của đơn vị: [{}]-{}'.format(general_data.get('department_code', ''),
                                                                      general_data.get('department_name', ''))
            section_name_table = 'Chi tiết đơn vị trực thuộc'

        elif report_type == 'user_login_department':
            title_name = 'BÁO CÁO ĐÁNH GIÁ TỔNG HỢP THEO ĐƠN VỊ'
            section_name = 'Điểm đánh giá của đơn vị: {}'.format(general_data.get('department_name'))
            section_name_table = 'Chi tiết đơn vị trực thuộc'

        elif report_type == 'by_department':
            title_name = 'BÁO CÁO ĐÁNH GIÁ TỔNG HỢP THEO CHỦ ĐỀ CỦA ĐƠN VỊ'
            section_name = 'Điểm đánh giá của đơn vị: [{}]-{}'.format(general_data.get('department_code', ''),
                                                                      general_data.get('department_name', ''))
            section_name_table = 'Chi tiết đánh giá'

        elif report_type == 'by_user':
            title_name = 'BÁO CÁO ĐÁNH GIÁ THEO CÁ NHÂN'
            section_name = 'Điểm đánh giá tổng hợp'
            section_name_table = 'Chi tiết đánh giá'

        else:
            title_name = ''
            section_name = ''
            section_name_table = ''

        sheet.merge_range(row, 1, row, 6, title_name, eighteen_normal_header_center)
        row += 1
        sheet.merge_range(row, 1, row, 6, 'Từ {} đến {}'.format(start_date, end_date), normal_italic_center)
        row += 2

        if report_type == 'by_user':
            sheet.merge_range(row, 1, row, 4, 'Nhân sự được đánh giá: {}'.format(general_data.get('user_name', '')),
                              normal_bold_left)
            row += 1

        if report_type in ['user_login_department', 'by_department', 'by_user']:
            sheet.merge_range(row, 1, row, 4, 'Phòng/Ban/Bộ phận: [{}] - {}'.format(general_data.get('department_code', ''), general_data.get('department_name', '')),
                              normal_bold_left)
            row += 1
            sheet.merge_range(row, 1, row, 4, 'Ban/Vùng/Khối/ĐVTV: [{}] - {}'.format(general_data.get('department_org_level_4_code', ''),
                                                                                     general_data.get('department_org_level_4_name', '')),
                              normal_bold_left)
            row += 2

        sheet.merge_range(row, 1, row, 6, section_name, normal_bold_left)
        row += 2

        sheet.merge_range(row, 1, row, 2, 'Loại công việc', normal_bold_right)
        sheet.write(row, 3, REQUEST_TYPE_DICT.get(request_type, ''), normal_bold_right)
        row += 1

        sheet.merge_range(row, 1, row, 2, 'Tiến độ', normal_bold_right)
        sheet.write(row, 3, str(general_data['rating_progress_point']), normal_bold_right)
        row += 1

        sheet.merge_range(row, 1, row, 2, 'Thái độ', normal_bold_right)
        sheet.write(row, 3, str(general_data['rating_attitude_point']), normal_bold_right)
        row += 1

        sheet.merge_range(row, 1, row, 2, 'Chất lượng', normal_bold_right)
        sheet.write(row, 3, str(general_data['rating_quality_point']), normal_bold_right)
        row += 1

        sheet.merge_range(row, 1, row, 2, 'Tổng số công việc', normal_right)
        sheet.write(row, 3, str(general_data['request_count']), normal_right)
        row += 2

        sheet.merge_range(row, 1, row, 6, section_name_table, normal_bold_left)
        row += 2

        return row

    def _get_format_template_excel_for_table(self, style_dict):
        return {
            'table_normal_center': style_dict['table_normal_center'],
            'table_normal_left': style_dict['table_normal_left'],
            'table_normal_right': style_dict['table_normal_right'],
            'table_bold_center': style_dict['table_bold_center'],
            'table_bold_left': style_dict['table_bold_left'],
            'table_bold_right': style_dict['table_bold_right'],
            'table_header_center': style_dict['table_header_center']
        }

    def _create_excel_file(self, data, report_type):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()

        style_dict = self.env['request.utils'].get_cell_format(workbook)

        if report_type == 'whole_groups':
            self._create_whole_groups_report_file(data, sheet, style_dict, report_type)
        elif report_type == 'org_level_4_department':
            self._create_org_level_4_department_report_file(data, sheet, style_dict, report_type)
        elif report_type == 'user_login_department':
            self._create_login_department_report_file(data, sheet, style_dict, report_type)

        if report_type == 'by_department':
            self._create_report_detail_by_department_report_file(data, sheet, style_dict, report_type)
        elif report_type == 'by_user':
            self._create_detail_report_by_user_file(data, sheet, style_dict, report_type)

        workbook.close()
        file.seek(0)
        return file

    def get_department_org_lv_4(self, department):
        department_org = department.org_level
        if department_org == 4:
            return department

        self.get_deparment_org_lv_4(department.parent_id)

    # new design
    def _create_whole_groups_report_file(self, data, sheet, style_dict, report_type):
        excel_format = self._get_format_template_excel_for_table(style_dict)
        request_type = data['request_type']
        start_date = data['start_date']
        end_date = data['end_date']

        general_data = data['general_data']
        data_info = data['chart_data']

        sheet.set_column(1, 1, 5)
        sheet.set_column(2, 2, 30)
        sheet.set_column(3, 3, 20)
        sheet.set_column(4, 4, 15)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 15)

        row = 3
        row = self.render_general_template(sheet, general_data, style_dict, start_date, end_date, row, report_type, request_type)

        sheet.write(row, 1, 'STT', excel_format['table_header_center'])
        sheet.write(row, 2, 'Phòng ban', excel_format['table_header_center'])
        sheet.write(row, 3, 'Tổng số công việc', excel_format['table_header_center'])
        sheet.write(row, 4, 'Tiến độ', excel_format['table_header_center'])
        sheet.write(row, 5, 'Thái độ', excel_format['table_header_center'])
        sheet.write(row, 6, 'Chất lượng', excel_format['table_header_center'])

        row += 1
        col = 1
        stt = 1

        for item in data_info:
            sheet.write(row, col, str(stt), excel_format['table_normal_center'])
            col += 1
            sheet.write(row, col, '[{}] - {}'.format(item['department_code'], item['department_name']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, str(item['request_count']), excel_format['table_normal_right'])
            col += 1
            sheet.write(row, col, str(item['avg_progress_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_attitude_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_quality_point']), excel_format['table_normal_right']),
            col = 1
            row += 1
            stt += 1

    def export_rating_report_whole_groups(self, **kwargs):
        params = kwargs.get('params', {})
        if not isinstance(params, dict):
            params = json.loads(params)
            if not isinstance(params, dict):
                params = {}
        filter_conditions = params.get('filter_conditions', {})
        request_type = filter_conditions.get('request_type', False)
        date_range = filter_conditions.get('filter_date', [])
        start_date = ''
        end_date = ''
        if date_range and len(date_range) > 1:
            start_date = self.format_date(date_range[0])
            end_date = self.format_date(date_range[1])

        data = self.get_data_for_whole_groups(filter_conditions)

        data.update({
            'request_type': request_type,
            'start_date': start_date,
            'end_date': end_date,
        })

        file = self._create_excel_file(data=data, report_type='whole_groups')
        file_name = "BC đánh giá tổng hợp toàn tập đoàn {} - {}.xlsx".format(start_date, end_date)
        return file.read(), file_name

    # ban/vùng/khối
    def _create_org_level_4_department_report_file(self, data, sheet, style_dict, report_type):
        excel_format = self._get_format_template_excel_for_table(style_dict)
        request_type = data['request_type']
        start_date = data['start_date']
        end_date = data['end_date']

        general_data = data['general_data']
        data_info = data['chart_data']

        sheet.set_column(1, 1, 5)
        sheet.set_column(2, 2, 30)
        sheet.set_column(3, 3, 20)
        sheet.set_column(4, 4, 15)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 15)

        row = 3
        row = self.render_general_template(sheet, general_data, style_dict, start_date, end_date, row, report_type,
                                           request_type)

        sheet.write(row, 1, 'STT', excel_format['table_header_center'])
        sheet.write(row, 2, 'Phòng ban', excel_format['table_header_center'])
        sheet.write(row, 3, 'Tổng số công việc', excel_format['table_header_center'])
        sheet.write(row, 4, 'Tiến độ', excel_format['table_header_center'])
        sheet.write(row, 5, 'Thái độ', excel_format['table_header_center'])
        sheet.write(row, 6, 'Chất lượng', excel_format['table_header_center'])

        row += 1
        col = 1
        stt = 1

        for item in data_info:
            sheet.write(row, col, str(stt), excel_format['table_normal_center'])
            col += 1
            sheet.write(row, col, '[{}] - {}'.format(item['department_code'], item['department_name']),
                        excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, str(item['request_count']), excel_format['table_normal_right'])
            col += 1
            sheet.write(row, col, str(item['avg_progress_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_attitude_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_quality_point']), excel_format['table_normal_right']),
            col = 1
            row += 1
            stt += 1

    def export_rating_report_org_level_4_department(self, ** kwargs):
        params = kwargs.get('params', {})
        if not isinstance(params, dict):
            params = json.loads(params)
            if not isinstance(params, dict):
                params = {}
        filter_conditions = params.get('filter_conditions', {})
        request_type = filter_conditions.get('request_type', False)
        date_range = filter_conditions.get('filter_date', [])
        department_id = filter_conditions.get('department_id', False)
        department_obj = self.env['hr.department']
        if department_id:
            department_obj = department_obj.browse(department_id)
        start_date = ''
        end_date = ''
        if date_range and len(date_range) > 1:
            start_date = self.format_date(date_range[0])
            end_date = self.format_date(date_range[1])

        data = self.get_data_for_org_level4_department(filter_conditions)

        data['general_data'].update({
            'department_id': department_obj.id,
            'department_name': department_obj.name or '',
            'department_code': department_obj.code or '',
        })

        data.update({
            'request_type': request_type,
            'start_date': start_date,
            'end_date': end_date,
        })

        file = self._create_excel_file(data=data, report_type='org_level_4_department')
        file_name = "BC đánh giá tổng hợp theo Ban-Vùng-Khối-Đơn vị thành viên {}-{}.xlsx".format(start_date, end_date)

        return file.read(), file_name

    # Tổng hợp theo đơn vị
    def _create_login_department_report_file(self, data, sheet, style_dict, report_type):
        excel_format = self._get_format_template_excel_for_table(style_dict)
        request_type = data['request_type']
        start_date = data['start_date']
        end_date = data['end_date']

        general_data = data['general_data']
        data_info = data['chart_data']

        sheet.set_column(1, 1, 5)
        sheet.set_column(2, 2, 30)
        sheet.set_column(3, 3, 20)
        sheet.set_column(4, 4, 15)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 15)

        row = 3
        row = self.render_general_template(sheet, general_data, style_dict, start_date, end_date, row, report_type,
                                           request_type)

        sheet.write(row, 1, 'STT', excel_format['table_header_center'])
        sheet.write(row, 2, 'Phòng ban', excel_format['table_header_center'])
        sheet.write(row, 3, 'Tổng số công việc', excel_format['table_header_center'])
        sheet.write(row, 4, 'Tiến độ', excel_format['table_header_center'])
        sheet.write(row, 5, 'Thái độ', excel_format['table_header_center'])
        sheet.write(row, 6, 'Chất lượng', excel_format['table_header_center'])

        row += 1
        col = 1
        stt = 1

        for item in data_info:
            sheet.write(row, col, str(stt), excel_format['table_normal_center'])
            col += 1
            sheet.write(row, col, '[{}] - {}'.format(item['department_code'], item['department_name']),
                        excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, str(item['request_count']), excel_format['table_normal_right'])
            col += 1
            sheet.write(row, col, str(item['avg_progress_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_attitude_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_quality_point']), excel_format['table_normal_right']),
            col = 1
            row += 1
            stt += 1

    def export_rating_report_login_department(self, **kwargs):
        params = kwargs.get('params', {})
        if not isinstance(params, dict):
            params = json.loads(params)
            if not isinstance(params, dict):
                params = {}
        filter_conditions = params.get('filter_conditions', {})
        request_type = filter_conditions.get('request_type', False)
        date_range = filter_conditions.get('filter_date', [])
        department_id = filter_conditions.get('department_id', False)
        department_obj = self.env['hr.department']
        if department_id:
            department_obj = department_obj.browse(department_id)
        department_org_level_4 = department_obj.org_level_4
        start_date = ''
        end_date = ''
        if date_range and len(date_range) > 1:
            start_date = self.format_date(date_range[0])
            end_date = self.format_date(date_range[1])

        data = self.get_data_for_login_department(filter_conditions)

        data['general_data'].update({
            'department_id': department_obj.id,
            'department_name': department_obj.name or '',
            'department_code': department_obj.code or '',
            'department_org_level_4_id': department_org_level_4.id,
            'department_org_level_4_name': department_org_level_4.name or '',
            'department_org_level_4_code': department_org_level_4.code or '',
        })

        data.update({
            'request_type': request_type,
            'start_date': start_date,
            'end_date': end_date,
        })

        file = self._create_excel_file(data=data, report_type='user_login_department')
        file_name = "BC đánh giá tổng hợp theo đơn vị {}-{}.xlsx".format(start_date, end_date)

        return file.read(), file_name

    # chi tiết đơn vị
    def _create_report_detail_by_department_report_file(self, data, sheet, style_dict, report_type):
        excel_format = self._get_format_template_excel_for_table(style_dict)
        request_type = data['request_type']
        start_date = data['start_date']
        end_date = data['end_date']

        general_data = data['general_data']
        data_info = data['chart_data_request_type']

        sheet.set_column(1, 1, 5)
        sheet.set_column(2, 2, 30)
        sheet.set_column(3, 3, 20)
        sheet.set_column(4, 4, 15)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 15)

        row = 3
        row = self.render_general_template(sheet, general_data, style_dict, start_date, end_date, row, report_type,
                                           request_type)

        sheet.write(row, 1, 'STT', excel_format['table_header_center'])
        sheet.write(row, 2, 'Chủ đề', excel_format['table_header_center'])
        sheet.write(row, 3, 'Tổng số công việc', excel_format['table_header_center'])
        sheet.write(row, 4, 'Tiến độ', excel_format['table_header_center'])
        sheet.write(row, 5, 'Thái độ', excel_format['table_header_center'])
        sheet.write(row, 6, 'Chất lượng', excel_format['table_header_center'])

        row += 1
        col = 1
        stt = 1

        for item in data_info:
            sheet.write(row, col, str(stt), excel_format['table_normal_center'])
            col += 1
            sheet.write(row, col, '[{}] - {}'.format(item['request_type_code'], item['request_type_name']),
                        excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, str(item['request_count']), excel_format['table_normal_right'])
            col += 1
            sheet.write(row, col, str(item['avg_progress_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_attitude_point']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, str(item['avg_quality_point']), excel_format['table_normal_right']),
            col = 1
            row += 1
            stt += 1

    def export_rating_report_detail_by_department(self, ** kwargs):
        params = kwargs.get('params', {})
        if not isinstance(params, dict):
            params = json.loads(params)
            if not isinstance(params, dict):
                params = {}
        filter_conditions = params.get('filter_conditions', {})
        request_type = filter_conditions.get('request_type', False)
        date_range = filter_conditions.get('filter_date', [])
        department_id = filter_conditions.get('department_id', False)
        department_obj = self.env['hr.department']
        if department_id:
            department_obj = department_obj.browse(department_id)
        department_org_level_4 = department_obj.org_level_4
        start_date = ''
        end_date = ''
        if date_range and len(date_range) > 1:
            start_date = self.format_date(date_range[0])
            end_date = self.format_date(date_range[1])

        data = self.get_data_for_request_type_of_department(filter_conditions)

        data['general_data'].update({
            'department_id': department_obj.id,
            'department_name': department_obj.name or '',
            'department_code': department_obj.code or '',
            'department_org_level_4_id': department_org_level_4.id,
            'department_org_level_4_name': department_org_level_4.name or '',
            'department_org_level_4_code': department_org_level_4.code or '',
        })

        data.update({
            'request_type': request_type,
            'start_date': start_date,
            'end_date': end_date,
        })

        file = self._create_excel_file(data=data, report_type='by_department')
        file_name = "BC đánh giá theo chủ đề của đơn vị {}-{}.xlsx".format(start_date, end_date)

        return file.read(), file_name

    # chi tiết theo cá nhân
    def _create_detail_report_by_user_file(self, data, sheet, style_dict, report_type):
        excel_format = self._get_format_template_excel_for_table(style_dict)
        request_type = data['request_type']
        start_date = data['start_date']
        end_date = data['end_date']

        general_data = data['general_data']
        data_info = data['data_table']

        sheet.set_column(1, 1, 5)
        sheet.set_column(2, 2, 20)
        sheet.set_column(3, 3, 30)
        sheet.set_column(4, 4, 25)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 20)
        sheet.set_column(7, 7, 20)
        sheet.set_column(8, 8, 10)
        sheet.set_column(9, 9, 10)
        sheet.set_column(10, 10, 10)
        sheet.set_column(11, 11, 30)
        sheet.set_column(12, 12, 30)
        sheet.set_column(13, 13, 30)

        row = 3
        row = self.render_general_template(sheet, general_data, style_dict, start_date, end_date, row, report_type,
                                           request_type)

        sheet.write(row, 1, 'STT', excel_format['table_header_center'])
        sheet.write(row, 2, 'Mã task', excel_format['table_header_center'])
        sheet.write(row, 3, 'Tiêu đề', excel_format['table_header_center'])
        sheet.write(row, 4, 'Phòng ban thực hiện', excel_format['table_header_center'])
        sheet.write(row, 5, 'Ngày hoàn thành', excel_format['table_header_center'])
        sheet.write(row, 6, 'Ngày đánh giá', excel_format['table_header_center'])
        sheet.write(row, 7, 'Người đánh giá', excel_format['table_header_center'])
        sheet.write(row, 8, 'Tiến độ', excel_format['table_header_center'])
        sheet.write(row, 9, 'Thái độ', excel_format['table_header_center'])
        sheet.write(row, 10, 'Chất lượng', excel_format['table_header_center'])
        sheet.write(row, 11, 'Đánh giá thái độ', excel_format['table_header_center'])
        sheet.write(row, 12, 'Đánh giá chất lượng', excel_format['table_header_center'])

        row += 1
        col = 1
        stt = 1

        for item in data_info:
            sheet.write(row, col, str(stt), excel_format['table_normal_center'])
            col += 1
            sheet.write(row, col, '{}'.format(item['request_code']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, '{}'.format(item['request_name']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, '{}'.format(item['assign_department']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, '{}'.format(item['actual_completion_date']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, '{}'.format(item['rating_datetime']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, '{}'.format(item['reviewer_id']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, '{}'.format(item['rating_progress']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, '{}'.format(item['rating_attitude']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, '{}'.format(item['rating_quality']), excel_format['table_normal_right']),
            col += 1
            sheet.write(row, col, '{}'.format(item['rating_attitude_comment']), excel_format['table_normal_left']),
            col += 1
            sheet.write(row, col, '{}'.format(item['rating_quality_comment']), excel_format['table_normal_left']),
            col = 1
            row += 1
            stt += 1

    def export_rating_report_by_user(self, ** kwargs):
        params = kwargs.get('params', {})
        if not isinstance(params, dict):
            params = json.loads(params)
            if not isinstance(params, dict):
                params = {}
        filter_conditions = params.get('filter_conditions', {})
        request_type = filter_conditions.get('request_type', False)
        date_range = filter_conditions.get('filter_date', [])
        department_id = filter_conditions.get('department_id', False)
        user_id = filter_conditions.get('user_id', False)
        department_obj = self.env['hr.department']
        user_obj = self.env['res.users']
        if department_id:
            department_obj = department_obj.browse(department_id)
        if user_id:
            user_obj = user_obj.browse(user_id)
        department_org_level_4 = department_obj.org_level_4
        start_date = ''
        end_date = ''
        if date_range and len(date_range) > 1:
            start_date = self.format_date(date_range[0])
            end_date = self.format_date(date_range[1])

        data = self.get_detail_rating_report_by_user(filter_conditions)

        data['general_data'].update({
            'user_name': user_obj.name,
            'department_id': department_obj.id,
            'department_name': department_obj.name or '',
            'department_code': department_obj.code or '',
            'department_org_level_4_id': department_org_level_4.id,
            'department_org_level_4_name': department_org_level_4.name or '',
            'department_org_level_4_code': department_org_level_4.code or '',
        })

        data.update({
            'request_type': request_type,
            'start_date': start_date,
            'end_date': end_date,
        })

        file = self._create_excel_file(data=data, report_type='by_user')
        file_name = "BC đánh giá theo cá nhân {}-{}.xlsx".format(start_date, end_date)

        return file.read(), file_name

