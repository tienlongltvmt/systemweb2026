from odoo import models, fields, api
from datetime import datetime
from odoo.tools import DEFAULT_SERVER_DATE_FORMAT, DEFAULT_SERVER_DATETIME_FORMAT
import xlsxwriter
from io import BytesIO
import json
from odoo.tools.misc import get_lang


class RequestBid(models.Model):
    _inherit = 'request.bid'

    def _get_published_model_action(self):
        published_model_action = super(RequestBid, self)._get_published_model_action()
        published_model_action.extend([
            'export_request_bid',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestBid, self)._get_model_action_permissions()
        published_action_permissions.update({
            'export_request_bid': ['sz_request_bid.res_permissions_master_data_manage_bid',
                         'sz_request_bid.res_permissions_master_data_manage_bid']
        })
        return published_action_permissions

    def build_data_request_bid_for_excel(self, filter_condition):
        # lang = get_lang(self.env)
        utils = self.env['request.utils']
        domain = self._get_domain_for_get_list(filter_condition)
        request_bids = self.search(domain, order='create_date desc')
        data = []
        for request in request_bids:
            # create_date = lang.get_format_datetime_for_export(request.create_date, type='datetime_format')
            vals = {
                'service_id': f'[{request.service_id.code}]-{request.service_id.name}' if request.service_id.id else '',
                'request_type_id': f'[{request.request_type_id.code}]-{request.request_type_id.name}' if request.request_type_id.id else '',
                'request_category_id': f'[{request.request_category_id.code}]-{request.request_category_id.name}' if request.request_category_id.id else '',
                'department_id': f'[{request.department_id.code}]-{request.department_id.name}' if request.department_id.id else '',
                'create_date': utils.change_utc_to_local_datetime(request.create_date),
                'create_uid': request.create_uid.name or '',
            }
            data.append(vals)
        return data

    def _create_request_bid_file(self, data, sheet, style_dict):
        sheet.fit_to_pages(1, 0)
        sheet.set_column(0, 0, 20)
        sheet.set_column(1, 1, 30)
        sheet.set_column(2, 2, 30)
        sheet.set_column(3, 3, 30)
        sheet.set_column(4, 4, 25)
        sheet.set_column(5, 5, 20)

        row_pos = 2
        sheet.set_row(row_pos - 1, 40)
        header = u'Danh sách đấu thầu thẩm định'
        sheet.merge_range('A{row_pos}:F{row_pos}'.format(row_pos=row_pos), header, style_dict['eighteen_normal_header_center'])

        row_pos += 2
        sheet.write('A{row_pos}'.format(row_pos=row_pos), u'Nhóm chức năng', style_dict['table_header_center'])
        sheet.write('B{row_pos}'.format(row_pos=row_pos), u'Chủ đề', style_dict['table_header_center'])
        sheet.write('C{row_pos}'.format(row_pos=row_pos), u'Loại công việc', style_dict['table_header_center'])
        sheet.write('D{row_pos}'.format(row_pos=row_pos), u'Đơn vị thẩm định',
                    style_dict['table_header_center'])
        sheet.write('E{row_pos}'.format(row_pos=row_pos), u'Người tạo',
                    style_dict['table_header_center'])
        sheet.write('F{row_pos}'.format(row_pos=row_pos), u'Ngày tạo', style_dict['table_header_center'])
        row_pos += 1
        for item in data:
            sheet.write('A{row_pos}'.format(row_pos=row_pos), item.get('service_id', ''), style_dict['table_normal_left'])
            sheet.write('B{row_pos}'.format(row_pos=row_pos), item.get('request_type_id', ''), style_dict['table_normal_left'])
            sheet.write('C{row_pos}'.format(row_pos=row_pos), item.get('request_category_id', ''), style_dict['table_normal_left'])
            sheet.write('D{row_pos}'.format(row_pos=row_pos), item.get('department_id', ''), style_dict['table_normal_left'])
            sheet.write('E{row_pos}'.format(row_pos=row_pos), item.get('create_uid', ''), style_dict['table_normal_left'])
            sheet.write('F{row_pos}'.format(row_pos=row_pos), item.get('create_date', ''), style_dict['table_normal_left'])
            row_pos += 1

    def _create_export_excel_file(self, data):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self.env['request.utils'].get_cell_format(workbook)
        self._create_request_bid_file(data, sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def export_request_bid(self, **kwargs):
        lang = get_lang(self.env)
        filter_condition = json.loads(kwargs.get('params', '{}')).get('filter_conditions', {})
        if not isinstance(filter_condition, dict):
            filter_condition = json.loads(filter_condition)
            if not isinstance(filter_condition, dict):
                filter_condition = {}
        data = self.build_data_request_bid_for_excel(filter_condition)
        file = self._create_export_excel_file(data)
        create_date = lang.get_format_datetime_for_export(datetime.now(), type='date_format')
        file_name = "Danh sách đấu thầu thẩm định {}.xlsx".format(create_date)
        return file.read(), file_name
