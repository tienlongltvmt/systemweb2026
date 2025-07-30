from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
from odoo.addons.ai_masterdata_importer.models import common
from odoo.tools.misc import get_lang
import xlrd
import re


class RequestBid(models.Model):
    _name = 'request.bid'
    _description = 'Danh sách cấu hình hồ sơ đấu thầu/thẩm định giá'

    name = fields.Char(string=_('Mã'), compute='_compute_name', store=True)
    service_id = fields.Many2one('generic.service', string='Nhóm chức năng')
    request_type_id = fields.Many2one('request.type', string='Chủ đề')
    request_category_id = fields.Many2one('request.category', string='Loại công việc')
    department_id = fields.Many2one('hr.department', string='Đơn vị thẩm định')

    def _compute_name(self):
        for r in self:
            r.name = f'BID.{str(r.id).zfill(6)}'

    EXCEL_COLUMN_INDEX_SERVICE_CODE = 0
    EXCEL_COLUMN_INDEX_REQUEST_TYPE_CODE = 2
    EXCEL_COLUMN_INDEX_REQUEST_CATEGORY_CODE = 4
    EXCEL_COLUMN_INDEX_DEPARTMENT_CODE = 6

    def _get_published_model_action(self):
        published_model_action = super(RequestBid, self)._get_published_model_action()
        published_model_action.extend([
            'get_list',
            'action_create',
            'action_delete',
            'action_update',
            'action_import',
        ])
        return published_model_action


    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestBid, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list': ['sz_request_bid.res_permissions_master_data_manage_bid',
                         'sz_request_bid.res_permissions_master_data_manage_bid'],
            'action_create': ['sz_request_bid.res_permissions_master_data_manage_bid',
                              'sz_request_bid.res_permissions_master_data_manage_bid'],
            'action_delete': ['sz_request_bid.res_permissions_master_data_manage_bid',
                              'sz_request_bid.res_permissions_master_data_manage_bid'],
            'action_update': ['sz_request_bid.res_permissions_master_data_manage_bid',
                              'sz_request_bid.res_permissions_master_data_manage_bid'],
            'action_import': ['sz_request_bid.res_permissions_master_data_manage_bid',
                              'sz_request_bid.res_permissions_master_data_manage_bid']
        })
        return published_action_permissions

    @api.constrains('service_id', 'request_type_id', 'request_category_id', 'department_id')
    def _check_duplicate(self):
        for record in self:
            record_duplicate = self._find_duplicate_record(record)
            if record_duplicate:
                raise ValidationError('Bản ghi đã tồn tại!')

    def _get_domain_for_get_list(self, filter_conditions):
        domain = []
        service_id = filter_conditions.get('service_id', False)
        request_type_id = filter_conditions.get('request_type_id', False)
        request_category_id = filter_conditions.get('request_category_id', False)
        department_id = filter_conditions.get('department_id', False)

        if service_id:
            domain.append(('service_id', '=', service_id))

        if request_type_id:
            domain.append(('request_type_id', '=', request_type_id))

        if request_category_id:
            domain.append(('request_category_id', '=', request_category_id))

        if department_id:
            domain.append(('department_id', '=', department_id))
        return domain

    def _find_duplicate_record(self, record):
        domain = [
            ('service_id', '=', record.service_id.id),
            ('request_type_id', '=', record.request_type_id.id),
            ('request_category_id', '=', record.request_category_id.id),
            ('department_id', '=', record.department_id.id),
            ('id', '!=', record.id)
        ]

        record_duplicate = self.search(domain, limit=1)
        return record_duplicate

    def _get_formatted_data_for_get_list(self):
        lang = get_lang(self.with_context(lang='vi_VN').env)
        service_id = self.service_id
        request_type_id = self.request_type_id
        request_category_id = self.request_category_id
        department_id = self.department_id

        return {
            "id": self.id,
            "service_id": {
                "id": service_id.id,
                "name": service_id.name,
                "code": service_id.code
            },
            "request_type_id": {
                "id": request_type_id.id,
                "name": request_type_id.name,
                "code": request_type_id.code
            },
            "request_category_id": {
                "id": request_category_id.id,
                "name": request_category_id.name,
                "code": request_category_id.code
            },
            "department_id": {
                "id": department_id.id,
                "name": department_id.name,
                "code": department_id.code
            },
            'create_uid': {
                'id': self.create_uid.id,
                'name': self.create_uid.name,
                'email': self.create_uid.email,
                'login': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url()
            },
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format')
        }

    def get_list(self, filter_conditions, limit=20, page=1, sort='create_date DESC'):
        offset = limit * (page - 1)

        domain = self._get_domain_for_get_list(filter_conditions)
        records = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search(domain, count=True)

        data = []
        for rec in records:
            result = rec._get_formatted_data_for_get_list()
            data.append(result)

        return {
            'records': data,
            'total_record': total_record,
        }

    def _validate_record(self, obj: dict) -> None:
        service_id = obj['service_id']
        if not service_id:
            raise ValidationError('Vui lòng chọn Nhóm chức năng!')
        if not self.env['generic.service'].search([('id', '=', service_id)]):
            raise ValidationError('Vui lòng chọn Nhóm chức năng hợp lệ!')

        request_type_id = obj['request_type_id']
        if not request_type_id:
            raise ValidationError('Vui lòng chọn Chủ đề!')
        if not self.env['request.type'].search([('id', '=', request_type_id)]):
            raise ValidationError('Vui lòng chọn Chủ đề hợp lệ!')

        request_category_id = obj['request_category_id']
        if not request_category_id:
            raise ValidationError('Vui lòng chọn Loại công việc!')
        if not self.env['request.category'].search([('id', '=', request_category_id)]):
            raise ValidationError('Vui lòng chọn Loại công việc hợp lệ!')

        department_id = obj['department_id']
        if not department_id:
            raise ValidationError('Vui lòng chọn Đơn vị thẩm định!')
        if not self.env['hr.department'].search([('id', '=', department_id)]):
            raise ValidationError('Vui lòng chọn Đơn vị thẩm định hợp lệ!')

    def get_config(self, service, request_type, request_category, department):
        """

        @param service: generic.service() or int
        @param request_type: request.type() or int
        @param request_category: request.category() or int
        @param department: hr.department() or int
        @return:
        """
        if not isinstance(service, int):
            service = service.id
        if not isinstance(request_type, int):
            request_type = request_type.id
        if not isinstance(request_category, int):
            request_category = request_category.id
        if not isinstance(department, int):
            department = department.id

        bid_config = self.search([('service_id', '=', service),
                                  ('request_type_id', '=', request_type),
                                  ('request_category_id', '=', request_category),
                                  ('department_id', '=', department),
                                  ], limit=1)
        return bid_config

    def action_create(self, data):
        service_id = data.get('service_id', False)
        request_type_id = data.get('request_type_id', False)
        request_category_id = data.get('request_category_id', False)
        department_id = data.get('department_id', False)

        vals = {
            'service_id': service_id,
            'request_type_id': request_type_id,
            'request_category_id': request_category_id,
            'department_id': department_id,
        }
        self._validate_record(vals)

        record = self.create(vals)
        return record.id

    def action_delete(self, ids):
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError(
                'Vui lòng tích chọn bản ghi muốn xóa!')
        records = self.search([('id', 'in', ids)])
        for record in records:
            record.unlink()
        return records.ids

    def action_update(self, data=None, ids=None):
        if data is None:
            data = {}
        if ids is None:
            ids = []
        if not data:
            raise ValidationError(
                'Không có dữ liệu cần cập nhật')
        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError(
                'Vui lòng tích chọn bản ghi cần cập nhật!')
        records = self.browse(ids)
        service_id = data.get('service_id', False)
        request_type_id = data.get('request_type_id', False)
        request_category_id = data.get('request_category_id', False)
        department_id = data.get('department_id', False)
        vals = {}
        if isinstance(service_id, int):
            if not self.env['generic.service'].search([('id', '=', service_id)]):
                raise ValidationError('Vui lòng chọn Nhóm chức năng hợp lệ!')
            vals['service_id'] = service_id
        if isinstance(request_type_id, int):
            if not self.env['request.type'].search([('id', '=', request_type_id)]):
                raise ValidationError('Vui lòng chọn Chủ đề hợp lệ!')
            vals['request_type_id'] = request_type_id
        if isinstance(request_category_id, int):
            if not self.env['request.category'].search([('id', '=', request_category_id)]):
                raise ValidationError('Vui lòng chọn Loại công việc hợp lệ!')
            vals['request_category_id'] = request_category_id
        if isinstance(service_id, int):
            if not self.env['hr.department'].search([('id', '=', department_id)]):
                raise ValidationError('Vui lòng chọn Đơn vị thẩm định hợp lệ!')
            vals['department_id'] = department_id
        records.write(vals)
        return True

    def action_import(self, file):
        # error_msg.append(f"Dòng {row + 1}: {e.__repr__()}!")
        # common.import_error(error_content, row, e.__repr__())
        data = file.stream.read()
        if not data:
            return
        book = xlrd.open_workbook(file_contents=data)
        sheet = book.sheets()[0]
        HEADER_NUM_ROWS = 2
        SHEET_NUM_ROWS = sheet.nrows
        if SHEET_NUM_ROWS <= HEADER_NUM_ROWS:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Import thất bại!'),
                'reason': _("Tệp không có dữ liệu!"),
                'total_records': 0,
                'legal_records': 0,
                'illegal_records': 0
            }

        row_values = self._get_row_values(sheet, HEADER_NUM_ROWS)

        error_msg, error_content, last_col = self._validate_data_import(row_values, HEADER_NUM_ROWS)
        if len(error_msg):
            return self._response_import_error(error_msg, error_content, data, last_col, SHEET_NUM_ROWS,
                                                HEADER_NUM_ROWS)

        error_msg, error_content = self._process_data_import(row_values, HEADER_NUM_ROWS)
        if len(error_msg):
            return self._response_import_error(error_msg, error_content, data, last_col, SHEET_NUM_ROWS,
                                                HEADER_NUM_ROWS)

        return {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Nhập dữ liệu thành công!'),
            'total_records': SHEET_NUM_ROWS - HEADER_NUM_ROWS
        }

    def _get_row_values(self, sheet, header_rows: int) -> list:
        row_values = []
        for row in range(header_rows, sheet.nrows):
            row_value = sheet.row_values(row)
            self._format_row_value(row_value)
            row_values.append(row_value)
        return row_values

    def _format_row_value(self, row_value):
        for i in range(len(row_value)):
            cell_value = row_value[i]
            if type(cell_value) == float:
                row_value[i] = str(int(cell_value))

    def _validate_data_import(self, row_values, header_rows: int) -> (list, dict, int):
        error_msg = []
        error_content = {}
        last_col = 0
        list_valid_data = []
        for index in range(len(row_values)):
            row_index = index + header_rows
            row_in_excel = row_index + 1
            row_value = row_values[index]
            last_col = len(row_value)
            errors = self._validate_row_import(row_value, list_valid_data)
            if errors:
                for error in errors:
                    error_msg.append(_(f"Dòng {row_in_excel}: %s" % error))
                    common.import_error(error_content, row_index, error)
            else:
                list_valid_data.append({
                    'row_in_excel': row_in_excel,
                    'service_code': row_value[self.EXCEL_COLUMN_INDEX_SERVICE_CODE],
                    'request_type_code': row_value[self.EXCEL_COLUMN_INDEX_REQUEST_TYPE_CODE],
                    'request_category_code': row_value[self.EXCEL_COLUMN_INDEX_REQUEST_CATEGORY_CODE],
                    'department_code': row_value[self.EXCEL_COLUMN_INDEX_DEPARTMENT_CODE],
                })

        return error_msg, error_content, last_col

    def _validate_row_import(self, row: dict, list_valid_data: list) -> list:
        errors = []
        service_code = row[self.EXCEL_COLUMN_INDEX_SERVICE_CODE]
        request_type_code = row[self.EXCEL_COLUMN_INDEX_REQUEST_TYPE_CODE]
        request_category_code = row[self.EXCEL_COLUMN_INDEX_REQUEST_CATEGORY_CODE]
        department_code = row[self.EXCEL_COLUMN_INDEX_DEPARTMENT_CODE]

        if self.is_empty_or_space(service_code):
            errors.append('Mã nhóm chức năng không được để trống!')
            service_record = self.env['generic.service']
        else:
            service_record = self.env['generic.service'].search([('code', '=', service_code)])
            if not service_record:
                errors.append('Mã nhóm chức năng không tồn tại!')

        if self.is_empty_or_space(request_type_code):
            errors.append('Mã chủ đề không được để trống!')
            request_type_record = self.env['request.type']
        else:
            request_type_record = self.env['request.type'].search([('code', '=', request_type_code)])
            if not request_type_record:
                errors.append('Mã chủ đề không tồn tại!')
            elif service_record and request_type_record.id not in service_record.request_type_ids.ids:
                errors.append(f'Chủ đề {request_type_record.name} không thuộc nhóm chức năng {service_record.name}')

        if self.is_empty_or_space(request_category_code):
            errors.append('Mã loại công việc không được để trống!')
            request_category_record = self.env['request.category']
        else:
            request_category_record = self.env['request.category'].search([('code', '=', request_category_code)])
            if not request_category_record:
                errors.append('Mã loại công việc không tồn tại!')
            elif request_type_record and request_category_record.id not in request_type_record.categ_ids.ids:
                errors.append(f'Loại công việc {request_category_record.name} không thuộc chủ đề {request_type_record.name}')

        if self.is_empty_or_space(department_code):
            errors.append('Mã đơn vị thẩm định không được để trống!')
        else:
            department_record = self.env['hr.department'].search([('code', '=', department_code)])
            if not department_record:
                errors.append('Mã đơn vị thẩm định không tồn tại!')

        if errors:
            return errors

        row_duplicate_in_excel = self._find_duplicate_row_in_excel(service_code,
                                                                    request_type_code,
                                                                    request_category_code,
                                                                    department_code,
                                                                    list_valid_data)
        if row_duplicate_in_excel >= 0:
            errors.append('Trùng dữ liệu với dòng %s!' % str(row_duplicate_in_excel))
            return errors

        if self._has_record(service_record.id,
                             request_type_record.id,
                             request_category_record.id,
                             department_record.id):
            errors.append('Bản ghi đã tồn tại!')

        return errors

    def is_empty_or_space(self, value):
        return not value or str(value).isspace()

    def _check_int(self, need_check):
        return re.match(r"[-+]?\d+(\.0*)?$", str(need_check)) is not None

    def _find_duplicate_row_in_excel(self, service_code, request_type_code, request_category_code, department_code,
                                      list_valid_data):
        for valid_data in list_valid_data:
            if service_code == valid_data['service_code'] \
                    and request_type_code == valid_data['request_type_code'] \
                    and request_category_code == valid_data['request_category_code'] \
                    and department_code == valid_data['department_code']:
                return valid_data['row_in_excel']
        return -1

    def _has_record(self, service_id, request_type_id, request_category_id, department_id) -> bool:
        record = self.search([
            ('service_id', '=', service_id),
            ('request_type_id', '=', request_type_id),
            ('request_category_id', '=', request_category_id),
            ('department_id', '=', department_id),
        ])
        return len(record) > 0

    def _process_data_import(self, row_values, header_rows) -> (list, dict):
        error_msg = []
        error_content = {}

        try:
            vals_code = []
            for index in range(len(row_values)):
                row_index = header_rows + index + 1
                row = row_values[index]
                vals_code.append({
                    'service_code': str(row[self.EXCEL_COLUMN_INDEX_SERVICE_CODE]).strip(),
                    'request_type_code': str(row[self.EXCEL_COLUMN_INDEX_REQUEST_TYPE_CODE]).strip(),
                    'request_category_code': str(row[self.EXCEL_COLUMN_INDEX_REQUEST_CATEGORY_CODE]).strip(),
                    'department_code': str(row[self.EXCEL_COLUMN_INDEX_DEPARTMENT_CODE]).strip(),
                })

            service_codes = [val_code['service_code'] for val_code in vals_code]
            services_code_to_id = self._get_mapping_code_to_id('generic.service', service_codes)

            request_types_codes = [val_code['request_type_code'] for val_code in vals_code]
            request_types_code_to_id = self._get_mapping_code_to_id('request.type', request_types_codes)

            request_categories_codes = [val_code['request_category_code'] for val_code in vals_code]
            request_categories_code_to_id = self._get_mapping_code_to_id('request.category', request_categories_codes)

            departments_codes = [val_code['department_code'] for val_code in vals_code]
            departments_code_to_id = self._get_mapping_code_to_id('hr.department', departments_codes)

            vals = []
            for val_code in vals_code:
                vals.append({
                    'service_id': services_code_to_id[val_code['service_code']],
                    'request_type_id': request_types_code_to_id[val_code['request_type_code']],
                    'request_category_id': request_categories_code_to_id[val_code['request_category_code']],
                    'department_id': departments_code_to_id[val_code['department_code']],
                })
            self.create(vals)
        except Exception as e:
            self.env.cr.rollback()
            error = e.__repr__()
            error_msg.append(_(f"Dòng {row_index}: %s" % error))
            common.import_error(error_content, row_index, error)

        return error_msg, error_content

    def _get_mapping_code_to_id(self, model_name, codes):
        model_datas = self.env[model_name].search(
            [('code', 'in', codes)])
        return {model_data.code: model_data.id for model_data in model_datas}

    def _response_import_error(self, error_msg, error_content, data, last_col, sheet_num_rows, header_num_rows):
        error_id_name = common.generate_error_id_name(self.env.user.id)
        error_id = common.create_error_excel(data, error_content, last_col + 1, error_id_name)
        return {
            'RESULT': _('ERROR'),
            'MESSAGE': _('Import thất bại!'),
            'reason': error_msg,
            'error_id': error_id,
            'total_records': sheet_num_rows - header_num_rows,
            'legal_records': sheet_num_rows - header_num_rows - len(error_content),
            'illegal_records': len(error_content)
        }
