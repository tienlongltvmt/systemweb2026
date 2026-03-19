from odoo import models, fields, api, _
from odoo.osv import expression
from odoo.exceptions import MissingError, ValidationError
# from odoo.addons.ai_common_api.models.base import has_authorize
from io import BytesIO
import traceback
import logging
import json
import xlsxwriter
import openpyxl
import base64

_logger = logging.getLogger(__name__)


class RequestKindLine(models.Model):
    _inherit = "request.kind.line"

    service_name = fields.Char(compute='_compute_service_name', store=True)
    category_name = fields.Char(compute='_compute_category_name', store=True)
    work_type = fields.Char(compute='_compute_category_name', store=True)
    type_name = fields.Char(related='request_type_id.name', store=True)
    has_assignment_rule = fields.Boolean(compute='_compute_has_assignment_rule', store=True)
    data = fields.Binary('data')

    def _get_published_model_action(self):
        published_model_action = super(RequestKindLine, self)._get_published_model_action()
        published_model_action.extend([
            'export_workflow',
            'import_workflow',
            'get_data_for_detail'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestKindLine, self)._get_model_action_permissions()
        published_action_permissions.update({
            'export_workflow': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
            'import_workflow': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
            'create_from_api': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
            'update_from_api': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
            'update_from_api_by_values': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
            'unlink_by_ids': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
            'get_data_for_api': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
            'get_data_for_detail': ['ai_masterdata_importer.res_permissions_masterdata_workflow'],
        })
        return published_action_permissions

    def build_data(self, filter_condition=None):
        domain = self._prepare_domain_for_listing(filter_condition)
        workflow = self.search(domain)
        attrs = self._get_attributes_for_exporting(workflow)
        utils = self.env['request.utils']

        result = []
        for wkf in workflow:
            tag_list = []
            for tag_id in wkf.tag_ids:
                tag_list.append({
                    'stage_id': tag_id.stage_id,
                    'step': tag_id.step,
                    'department_id': tag_id.department_id,
                    'attr_value_ids': tag_id.attr_value_ids,
                    'category_id': tag_id.category_id
                })
            result.append({
                'name': wkf.name,
                'request_type_id': wkf.request_type_id,
                'categ_line_ids': wkf.categ_line_ids,
                'attribute_ids': wkf.attribute_ids,
                'attribute_value_ids': wkf.attribute_value_ids,
                'department_id': wkf.department_id,
                'active': wkf.active,
                'create_date': utils.change_utc_to_local_datetime(wkf.create_date, '%Y-%m-%d %H:%M'),
                'tag_ids': tag_list
            })
        return result, attrs

    def _get_attributes_for_exporting(self, workflows):
        attributes = workflows.mapped('attribute_ids')
        return [{'id': att.id, 'name': att.name, 'code': att.code} for att in attributes]

    def fill_workflow_data(self, sheet, data, title, header1, header2, header3, attrs):
        sheet.set_row(0, 15)
        sheet.set_row(1, 31)
        sheet.set_row(2, 15)
        sheet.set_row(3, 31)
        sheet.set_row(4, 31)
        sheet.set_row(5, 31)

        sheet.set_column(0, 0, 8)
        sheet.set_column(1, 1, 30)
        sheet.set_column(2, 2, 30)
        sheet.set_column(3, 3, 30)
        sheet.set_column(4, 4, 30)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 15)
        sheet.set_column(7, 7, 20)
        for u in range(1, len(attrs) + 1):
            sheet.set_column(7 + u, 7 + u, 20)
        sheet.set_column(8 + len(attrs), 8 + len(attrs), 30)
        sheet.set_column(9 + len(attrs), 9 + len(attrs), 20)
        sheet.set_column(10 + len(attrs), 10 + len(attrs), 15)

        sheet.merge_range(1, 4, 1, 7 + len(attrs), 'DANH SÁCH WORKFLOW', header3)
        sheet.merge_range(3, 1, 3, 4, 'THÔNG TIN CHUNG', header1)
        sheet.merge_range(3, 5, 3, 8 + len(attrs), 'GIAI ĐOẠN', header2)
        set_row = 4
        set_col = 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Nhóm chức năng', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Chủ đề', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Loại công việc gốc', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Đơn vị', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Giai đoạn', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Thứ tự bước', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Loại công việc', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row, set_col + len(attrs) - 1, 'Thuộc tính', header3)
        for i in range(0, len(attrs)):
            sheet.write(set_row + 1, set_col + i, '[' + attrs[i]['code'] and attrs[i]['code'] or '' + ']-' + attrs[i]['name'] and attrs[i]['name'] or '', title)
        set_col += len(attrs)
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Đơn vị xử lý', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Ngày hiệu lực', header3)
        set_col += 1
        sheet.merge_range(set_row, set_col, set_row + 1, set_col, 'Trạng thái', header3)

        row = 6
        for data_line in data:
            name_service = ', '.join(
                [str(f"[{ser.code}]-{ser.name}") for ser in data_line['request_type_id'].service_ids])
            for tag_id in data_line['tag_ids']:
                col = 1
                # sheet.write(row, col, data_line['name'], title)
                # col += 1
                service = name_service
                sheet.write(row, col, service, title)
                col += 1
                request_type = '[' + data_line['request_type_id'].code and data_line['request_type_id'].code or '' + ']-' + data_line['request_type_id'].name and data_line['request_type_id'].name or ''
                sheet.write(row, col, request_type, title)
                col += 1
                categ_line = ''
                for n_categ_id in data_line['categ_line_ids'].categ_ids:
                    categ_line += '[' + str(n_categ_id.code and n_categ_id.code or '') + ']-' + str(n_categ_id.name and n_categ_id.name or '') + ', '
                sheet.write(row, col, categ_line[:-2] if categ_line[:-2] else '', title)
                col += 1
                department = '[' + data_line['department_id'].code and data_line['department_id'].code or '' + ']-' + data_line['department_id'].name if data_line['department_id'] else ''
                sheet.write(row, col, department, title)
                col += 1
                sheet.write(row, col, tag_id['stage_id'].name if tag_id['stage_id'].name else '', title)
                col += 1
                sheet.write(row, col, tag_id['step'] if tag_id['step'] else '', title)
                col += 1
                category = '[' + tag_id['category_id'].code and tag_id['category_id'].code or '' + ']-' + tag_id['category_id'].name if tag_id['category_id'] else ''
                sheet.write(row, col, category, title)
                col += 1

                att_vals = data_line['attribute_ids']
                attr_values = tag_id['attr_value_ids'].ids
                for t in range(0, len(attrs)):
                    sheet.write(row, col + t, '', title)
                for att_val in att_vals:
                    for u in range(0, len(attrs)):
                        if att_val.id == attrs[u]['id']:
                            wkf_attribute_vals = att_val.line_ids.mapped('attribute_value_id')
                            attr_val = ""
                            for wkf_attribute_val in wkf_attribute_vals:
                                if wkf_attribute_val.id not in attr_values:
                                    continue
                                attr_val += '[' + wkf_attribute_val.code and wkf_attribute_val.code or '' + ']-' + wkf_attribute_val.name and wkf_attribute_val.name or '' + '; '
                            sheet.write(row, col + u, attr_val[:-2], title)
                col += len(attrs)
                department_stage = '[' + tag_id['department_id'].code and tag_id['department_id'].code or '' + ']-' + tag_id['department_id'].name if tag_id['department_id'] else ''
                sheet.write(row, col, department_stage, title)
                col += 1
                sheet.write(row, col, data_line['create_date'], title)
                col += 1
                active = 'Hết hiệu lực'
                if data_line['active']:
                    active = 'Có hiệu lực'
                sheet.write(row, col, active, title)
                col += 1
                row += 1

    def create_file_excel(self, data, attrs):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        header1 = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': 'Times New Roman',
            'font_size': 12,
            'text_wrap': True,
            'bold': 1,
            'num_format': 'dd-mm-yyyy',
            'bg_color': '#ffce33'
        })
        header2 = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': 'Times New Roman',
            'font_size': 12,
            'text_wrap': True,
            'bold': 1,
            'num_format': 'dd-mm-yyyy',
            'bg_color': '#90b4e4'
        })
        header3 = workbook.add_format({
            'valign': 'vcenter',
            'align': 'center',
            'border': 1,
            'font_name': 'Times New Roman',
            'font_size': 12,
            'text_wrap': True,
            'bold': 1,
            'num_format': 'dd-mm-yyyy',
        })
        title = workbook.add_format({
            'valign': 'vcenter',
            'align': 'left',
            'border': 1,
            'font_name': 'Times New Roman',
            'font_size': 12,
            'text_wrap': True,
            'bold': 0,
            'num_format': 'dd-mm-yyyy'
        })
        self.fill_workflow_data(sheet, data, title, header1, header2, header3, attrs)
        workbook.close()
        file.seek(0)
        return file

    def export_workflow(self, **kwargs):
        filter_condition = kwargs.get('filter_condition', {})
        if not isinstance(filter_condition, dict):
            filter_condition = json.loads(filter_condition)
        # sql = self._get_params(filter_condition)
        data, attrs = self.build_data(filter_condition)
        file = self.create_file_excel(data, attrs)
        file_name = 'Danh sách workflow.xlsx'
        return file.read(), file_name

    def _parse_code_name_field(self, value):
        """Parse field with format '[CODE]-Name' and return code and name"""
        if not value or not isinstance(value, str):
            return None, None
        value = value.strip()
        if value.startswith('[') and ']-' in value:
            parts = value.split(']-', 1)
            code = parts[0][1:]  # Remove leading '['
            name = parts[1] if len(parts) > 1 else ''
            return code, name
        return None, value

    def _parse_multiple_code_name_fields(self, value):
        """Parse multiple fields with format '[CODE1]-Name1, [CODE2]-Name2'"""
        if not value or not isinstance(value, str):
            return []
        items = []
        for item in value.split(','):
            item = item.strip()
            if item:
                code, name = self._parse_code_name_field(item)
                if code:
                    items.append({'code': code, 'name': name})
        return items

    def _parse_attribute_values(self, value):
        """Parse attribute values with format '[CODE1]-Name1; [CODE2]-Name2'"""
        if not value or not isinstance(value, str):
            return []
        items = []
        for item in value.split(';'):
            item = item.strip()
            if item:
                code, name = self._parse_code_name_field(item)
                if code:
                    items.append({'code': code, 'name': name})
        return items

    def parse_workflow_excel(self, file_content):
        """Parse Excel file and extract workflow data"""
        try:
            # Ensure we have bytes
            if not isinstance(file_content, bytes):
                raise ValidationError(_('File content must be bytes'))
            
            # Create BytesIO object and verify it's a valid Excel file
            file_obj = BytesIO(file_content)
            
            # Check if it's a valid zip file (Excel files are zip archives)
            file_obj.seek(0)
            if file_obj.read(4) not in (b'PK\x03\x04', b'PK\x05\x06', b'PK\x07\x08'):
                raise ValidationError(_('File không phải là file Excel hợp lệ (.xlsx)! Vui lòng kiểm tra lại định dạng file.'))
            
            # Reset to beginning and load workbook
            file_obj.seek(0)
            workbook = openpyxl.load_workbook(file_obj, data_only=True)
            sheet = workbook.active

            # Get attribute columns from header row 6 (index 5)
            # Attributes start at column I (index 8)
            attrs = []
            col_idx = 9  # Column I (0-indexed: 8, but openpyxl is 1-indexed)
            while True:
                cell_value = sheet.cell(row=6, column=col_idx).value
                if not cell_value or 'Đơn vị xử lý' in str(cell_value):
                    break
                # Parse attribute code and name from '[CODE]-Name' format
                code, name = self._parse_code_name_field(str(cell_value))
                if code:
                    attrs.append({'code': code, 'name': name, 'col_idx': col_idx})
                col_idx += 1

            # Parse data rows starting from row 7 (index 6)
            workflows = {}
            row_idx = 7
            while True:
                service_cell = sheet.cell(row=row_idx, column=2).value
                if not service_cell:
                    break

                # Extract data from row
                service_code, service_name = self._parse_code_name_field(str(service_cell))
                request_type_code, request_type_name = self._parse_code_name_field(
                    str(sheet.cell(row=row_idx, column=3).value or ''))
                categ_line_str = str(sheet.cell(row=row_idx, column=4).value or '')
                categ_line_items = self._parse_multiple_code_name_fields(categ_line_str)
                department_code, department_name = self._parse_code_name_field(
                    str(sheet.cell(row=row_idx, column=5).value or ''))
                stage_name = str(sheet.cell(row=row_idx, column=6).value or '').strip()
                step = sheet.cell(row=row_idx, column=7).value
                category_code, category_name = self._parse_code_name_field(
                    str(sheet.cell(row=row_idx, column=8).value or ''))
                
                # Parse attribute values
                attr_values = []
                for attr in attrs:
                    cell_value = sheet.cell(row=row_idx, column=attr['col_idx']).value
                    if cell_value:
                        if 'ALL' == str(cell_value).strip():
                            values = [{'code': cell_value, 'name': cell_value}]  # Indicate all values selected
                        else:
                            values = self._parse_attribute_values(str(cell_value))
                        if values:
                            attr_values.append({
                                'attribute_code': attr['code'],
                                'values': values
                            })

                # Department at stage level
                dept_stage_code, dept_stage_name = self._parse_code_name_field(
                    str(sheet.cell(row=row_idx, column=9 + len(attrs)).value or ''))
                create_date_str = str(sheet.cell(row=row_idx, column=10 + len(attrs)).value or '').strip()
                active_str = str(sheet.cell(row=row_idx, column=11 + len(attrs)).value or '').strip()
                active = active_str == 'Có hiệu lực'

                # Create unique key for workflow
                wkf_key = (request_type_code, department_code, tuple(sorted([c['code'] for c in categ_line_items])))

                if wkf_key not in workflows:
                    workflows[wkf_key] = {
                        'request_type_code': request_type_code,
                        'department_code': department_code,
                        'categ_line_codes': [c['code'] for c in categ_line_items],
                        'active': active,
                        'create_date': create_date_str,
                        'stages': {}
                    }

                # Add stage information
                stage_key = stage_name
                if stage_key not in workflows[wkf_key]['stages']:
                    workflows[wkf_key]['stages'][stage_key] = {
                        'stage_name': stage_name,
                        'steps': []
                    }

                # Add step information
                workflows[wkf_key]['stages'][stage_key]['steps'].append({
                    'step': step,
                    'category_code': category_code,
                    'department_code': dept_stage_code,
                    'attr_values': attr_values
                })

                row_idx += 1

            return list(workflows.values()), attrs

        except Exception as e:
            _logger.error("Error parsing workflow Excel file: %s", traceback.format_exc())
            raise ValidationError(_('Lỗi khi đọc file Excel: %s') % str(e))

    def import_workflow(self, **kwargs):
        """Import workflows from Excel file"""
        try:
            file_content = kwargs.get('file')
            
            # Handle different file input types
            if file_content:
                # If it's a FileStorage object (from HTTP upload)
                if hasattr(file_content, 'read'):
                    file_content = file_content.read()
                # If it's already bytes, use as is
                elif not isinstance(file_content, bytes):
                    raise ValidationError(_('Định dạng file không hợp lệ!'))
            else:
                # Try to get base64 encoded data
                file_data = kwargs.get('file_data')
                if file_data:
                    file_content = base64.b64decode(file_data)
                else:
                    raise ValidationError(_('Không tìm thấy nội dung file!'))

            # Parse Excel file
            workflows_data, attrs = self.parse_workflow_excel(file_content)

            created_count = 0
            updated_count = 0
            error_count = 0
            errors = []

            for wkf_data in workflows_data:
                try:
                    workflow_data_json = {
                        'is_private': False,
                        'atrributes': [],
                        'stages': []
                    }
                    # Find or create request type
                    request_type = self.env['request.type'].search([
                        ('code', '=', wkf_data['request_type_code'])
                    ], limit=1)
                    
                    if not request_type:
                        errors.append(_('Không tìm thấy chủ đề với mã: %s') % wkf_data['request_type_code'])
                        error_count += 1
                        continue

                    workflow_data_json['subject_id'] = request_type.id
                    # Find or create department
                    department = None
                    if wkf_data.get('department_code'):
                        department = self.env['hr.department'].search([
                            ('code', '=', wkf_data['department_code'])
                        ], limit=1)
                        workflow_data_json['department_id'] = department.id

                    # Find or create categories
                    categ_ids = []
                    for categ_code in wkf_data.get('categ_line_codes', []):
                        category = self.env['request.category'].search([
                            ('code', '=', categ_code)
                        ], limit=1)
                        if category:
                            categ_ids.append(category.id)
                    workflow_data_json['category_id'] = categ_ids[0] if categ_ids else False

                    # Prepare tag_ids (stages and steps)
                    tag_vals_list = []
                    all_attributes_json = []
                    for stage_data in wkf_data['stages'].values():
                        # Find stage
                        stage = self.env['request.stage'].search([
                            ('name', '=', stage_data['stage_name'])
                        ], limit=1)
                        
                        if not stage:
                            continue

                        stage_json = {'stage_id': stage.id, 'steps': []}

                        step_idx = 0
                        for step_data in stage_data['steps']:
                            step_idx += 1
                            # Find category for step
                            step_category = self.env['request.category'].search([
                                ('code', '=', step_data['category_code'])
                            ], limit=1)

                            # Find department for step
                            step_department = None
                            if step_data.get('department_code'):
                                step_department = self.env['hr.department'].search([
                                    ('code', '=', step_data['department_code'])
                                ], limit=1)

                            # Find attribute values
                            step_json = {'step': step_idx
                                , 'group': 0
                                , 'category_id': step_category.id
                                , 'department_id': step_department.id if step_department else False
                                , 'atrributes': []}
                            for attr_val_data in step_data.get('attr_values', []):
                                attribute_obj = self.env['bas.attribute'].search([
                                    ('code', '=', attr_val_data['attribute_code'])
                                ], limit=1)
                                if not attribute_obj:
                                    continue
                                existing_in_all = False
                                for aj in all_attributes_json:
                                    if aj['attribute_id'] == attribute_obj.id:
                                        existing_in_all = True
                                        break
                                if not existing_in_all:
                                    all_attributes_json.append({
                                        'attribute_id': attribute_obj.id,
                                        'value_ids': []
                                    })
                                attr_value_ids = []
                                if len(attr_val_data['values']) == 1 and attr_val_data['values'][0]['code'] == 'ALL':
                                    attr_value_ids = self.env['bas.attribute.value'].search([('attribute_id', '=', attribute_obj.id)]).ids
                                else:
                                    attr_codes = [val['code'] for val in attr_val_data['values']]
                                    attr_value_ids = self.env['bas.attribute.value'].search([('code', 'in', attr_codes)]).ids
                                step_json['atrributes'].append({
                                    'attribute_id': '',
                                    'value_ids': attr_value_ids
                                })
                                for aj in all_attributes_json:
                                    if aj['attribute_id'] == attribute_obj.id:
                                        aj['value_ids'].extend(attr_value_ids)
                                        break

                            stage_json['steps'].append(step_json)

                        workflow_data_json['stages'].append(stage_json)

                    workflow_data_json['atrributes'] = all_attributes_json
                    self.create_from_api({'general': workflow_data_json})
                    created_count += 1
                except Exception as e:
                    _logger.error("Error importing workflow: %s", traceback.format_exc())
                    request_type_code  = wkf_data['request_type_code']
                    errors.append(_(f'Import [{request_type_code}] lỗi: {str(e)}'))
                    error_count += 1

            result = {
                'RESULT': 'SUCCESS' if error_count == 0 else 'PARTIAL_SUCCESS',
                'MESSAGE': _('Import hoàn tất: Tạo mới: %d, Lỗi: %d') % (
                    created_count, error_count),
                'created_count': created_count,
                'error_count': error_count,
                'errors': errors
            }

            return result

        except Exception as e:
            _logger.error("Error in import_workflow: %s", traceback.format_exc())
            return {
                'RESULT': 'ERROR',
                'MESSAGE': _('Lỗi khi import workflow: %s') % str(e),
                'created_count': 0,
                'updated_count': 0,
                'error_count': 1,
                'errors': [str(e)]
            }

    @api.depends('categ_line_ids.categ_ids.name')
    def _compute_category_name(self):
        for rec in self:
            rec.category_name = False
            rec.work_type = False
            if rec.categ_line_ids:
                if rec.categ_line_ids[0].categ_ids:
                    rec.work_type = rec.categ_line_ids[0].categ_ids[0].name

    @api.depends('request_type_id.service_ids.name')
    def _compute_service_name(self):
        for rec in self:
            rec.service_name = False
            if rec.request_type_id.service_ids:
                rec.service_name = rec.request_type_id.service_ids[0].name

    @api.depends('tag_ids', 'tag_ids.has_related_assignment_rule')
    def _compute_has_assignment_rule(self):
        """

        :return:
        """
        for rec in self:
            has_assignment_rule = True
            for line in rec.tag_ids:
                if not line.has_related_assignment_rule:
                    has_assignment_rule = False
                    break
            rec.has_assignment_rule = has_assignment_rule

    @api.model
    def get_kind_line_value_from_api(self, general):
        request_type_id = general.get('subject_id', False) or False
        request_type = self.env['request.type'].search([('id', '=', request_type_id)])

        if not request_type:
            raise ValidationError('Chủ đề không đúng !')

        category_id = general.get('category_id', False) or False
        categ_line = request_type.find_or_create_categ_line(category_id)

        atrributes = general.get('atrributes', False)
        attribute_ids = []
        attribute_value_ids = []

        for atrribute in atrributes:
            attribute_id = atrribute['attribute_id']
            value_ids = atrribute['value_ids']

            attribute_ids.append(attribute_id)
            attribute_value_ids.extend(value_ids)

        correct_attribute_ids = self.env['bas.attribute'].search([('id', 'in', attribute_ids)]).ids
        correct_attribute_value_ids = self.env['bas.attribute.value'].search([('id', 'in', attribute_value_ids)]).ids

        request_kind_line_vals = {
            'request_type_id': request_type_id,
            'categ_line_ids': [(6, False, [categ_line.id])],
            'attribute_ids': [(6, False, correct_attribute_ids)],
            'attribute_value_ids': [(6, False, correct_attribute_value_ids)],
        }

        if 'department_id' in general.keys():
            request_kind_line_vals['department_id'] = general['department_id']

        return {}, request_kind_line_vals

    @api.model
    def get_stage_value(self, request_type, stage, parent_category_id=False, parent_department_id=False):
        # step_selection = self.pool['request.kind.line.tag'].step.selection
        # step_selections = [str(selection[0]) for selection in step_selection]

        stage_id = stage.get('stage_id', False)
        stage_record = self.env['request.stage'].search([('id', '=', stage_id)])
        if not stage_record:
            raise ValidationError('Thiếu thông tin giai đoạn trên stage !')

        steps = stage.get('steps')

        if not steps:
            raise ValidationError('Thiếu thông tin Steps trên stage !')

        stage_vals_list = []
        for step in steps:
            category_id = step['category_id']
            step_id = step.get('id', False)
            correct_category = self.env['request.category'].search([('id', '=', category_id)])
            request_type.find_or_create_categ_line(correct_category.id)
            if not correct_category:
                raise ValidationError('Thông tin loại công việc chưa chinh xác!')

            # TODO
            atrributes = step['atrributes']

            attr_value_ids = []
            for attribute in atrributes:
                value_ids = attribute['value_ids']
                attr_value_ids.extend(value_ids)

            if attr_value_ids:
                correct_attr_value_ids = self.env['bas.attribute.value'].search([('id', 'in', attr_value_ids)]).ids
            else:
                correct_attr_value_ids = []

            detail_step = str(step['step'])

            if not detail_step:
                raise ValidationError('Vui lòng nhập đủ thông tin (Bước)!')

            group = step['group'] or 0

            stage_vals = {
                'id': step_id,
                'stage_id': stage_record.id,
                # 'categ_ids': [(6, False, [correct_category.id])],
                'attr_value_ids': [(6, False, correct_attr_value_ids)],
                'step': detail_step,
                'category_id': correct_category.id,
                'group': group,
                'limit_time': 0,
            }
            if parent_category_id:
                stage_vals.update(categ_ids=[(6, False, [parent_category_id])])
            if not step_id:
                stage_vals.pop('id')

            if 'department_id' in step.keys():
                stage_vals['department_id'] = step['department_id']
            else:
                stage_vals['department_id'] = parent_department_id

            stage_vals_list.append(stage_vals)
        return {}, stage_vals_list

    @api.model
    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def create_from_api(self, workflow_data):
        general = workflow_data.get('general', False)

        if not general:
            raise ValidationError('Không có thông tin "general" trong workflow data!')
        request_type_id = general.get('subject_id', False) or False
        request_type = self.env['request.type'].search([('id', '=', request_type_id)])

        stages = general.get('stages', False)

        if not stages:
            raise ValidationError('Không có thông tin "stages" trong workflow data!')

        res, request_kind_line_vals = self.get_kind_line_value_from_api(general)

        tag_ids = []
        sequence_counter = 1
        parent_category_id = general.get('category_id', False) or False
        parent_department_id = general.get('department_id', False) or False
        for stage in stages:
            res, stage_vals_list = self.get_stage_value(request_type, stage, parent_category_id, parent_department_id)
            for step_val in stage_vals_list:
                step_val['sequence'] = sequence_counter
                sequence_counter += 1
            tag_ids.extend(stage_vals_list)

        is_private = general.get('is_private', False)
        request_kind_line_vals['is_private'] = is_private

        request_kind_line_tags_vals = tag_ids
        request_kind_line = self.create(request_kind_line_vals)
        for request_kind_line_tags_val in request_kind_line_tags_vals:
            request_kind_line_tags_val['kind_line_id'] = request_kind_line.id
            request_kind_line.env['request.kind.line.tag'].create(request_kind_line_tags_val)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'request_kind_line_id': request_kind_line.id,
        }
        return res

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def update_from_api(self, workflow_data):
        self.ensure_one()

        general = workflow_data.get('general', False)

        if not general:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có thông tin "general" trong workflow data!',
            }
            return res, {}

        request_type_id = general.get('subject_id', False) or False
        request_type = self.env['request.type'].search([('id', '=', request_type_id)])
        if not request_type:
            request_type = self.request_type_id

        stages = general.get('stages', False)

        if not stages:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không có thông tin "stages" trong workflow data!',
            }
            return res

        res, request_kind_line_vals = self.get_kind_line_value_from_api(general)

        if res.get('RESULT') == 'ERROR':
            return res

        parent_category_id = general.get('category_id', False) or False
        parent_department_id = general.get('department_id', False) or False

        tag_ids = []
        sequence_counter = 1
        for stage in stages:
            res, stage_vals_list = self.get_stage_value(request_type, stage, parent_category_id, parent_department_id)

            if res.get('RESULT') == 'ERROR':
                return res

            for step_val in stage_vals_list:
                step_val['sequence'] = sequence_counter
                sequence_counter += 1

            tag_ids.extend(stage_vals_list)

        is_private = general.get('is_private', 'none')
        if is_private != 'none':
            request_kind_line_vals['is_private'] = is_private
        active_from = general.get('active_from', None)
        if active_from is not None:
            request_kind_line_vals['active_from'] = active_from
        active_to = general.get('active_to', None)
        if active_to is not None:
            request_kind_line_vals['active_to'] = active_to
        active = general.get('active', None)
        if active is not None:
            request_kind_line_vals['active'] = active
        list_current_tag_ids = self.tag_ids.mapped('id')
        for tag_id in tag_ids:
            if 'id' in tag_id and tag_id['id'] and tag_id['id'] in list_current_tag_ids:
                list_current_tag_ids.remove(tag_id['id'])
                kind_line_tag = self.env['request.kind.line.tag'].search([('id', '=', tag_id['id'])])
                tag_id.pop('id')
                kind_line_tag.write(tag_id)
            elif not 'id' in tag_id:
                tag_id['kind_line_id'] = workflow_data.get('id', False)
                self.env['request.kind.line.tag'].create(tag_id)
        self.env['request.kind.line.tag'].search([('id', 'in', list_current_tag_ids)]).unlink()

        self.write(request_kind_line_vals)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Cập nhật dữ liệu thành công!',
        }
        return res

    # def check_permission_update_by_login_user(self):
    #     if self.create_uid.id == self.env.user.id or self.department_id.id == self.env.user.user_department_id.id or self.request_type_id.service_ids.id in self.env.user.service_ids.ids:
    #         return True
    #     return False

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def update_from_api_by_values(self, values):
        for rec in self:
            # if not rec.check_permission_update_by_login_user():
            #     res = {
            #         'RESULT': 'ERROR',
            #         'MESSAGE': "Bạn không có quyền cập nhật workflow này",
            #     }
            #     return res
            rec.write(values)
            # category_domain = []
            # for categ in rec.request_type_id.categ_ids:
            #     category_domain.append(categ.code)
            allow_categories = rec.request_type_id.categ_ids
            if rec.active:
                for j in rec.tag_ids.categ_ids:
                    if j.id not in allow_categories.ids:
                        raise ValidationError(f'Không thể mở hiệu lực/cập nhật giao đoạn do loại công việc '
                                              f'[{j.code}] {j.name} không thuộc chủ đề '
                                              f'[{rec.request_type_id.code}] {rec.request_type_id.name}')
                        # self.env.cr.rollback()
                        # res = {
                        #     'RESULT': 'ERROR',
                        #     'MESSAGE': "Loại công việc " + str(j.code) + " không còn thuộc chủ đề " + str(
                        #         rec.request_type_id.name),
                        # }
                        # return res

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Cập nhật thành công!',
        }
        return res

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def unlink_by_ids(self, request_kind_line_ids):
        request_kind_lines = self.search([('id', 'in', request_kind_line_ids)])
        if not request_kind_lines:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không tìm thấy WorkFlow cần xóa !',
                'STATUS_CODE': '02'
            }

        request_kind_lines.unlink()

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Xóa dữ liệu thành công!',
            'STATUS_CODE': '00'
        }
        return res

    def _prepare_domain_by_login_user(self):
        domain = ['|', '|', ('create_uid', '=', self.env.user.id),
                  ('department_id', '=', self.env.user.current_department_id.id),
                  ('request_type_id.service_ids', 'in', self.env.user.service_ids.ids)]
        return domain

    def _prepare_domain_for_listing(self, filter_condition=None):
        """

        @param filter_condition:
        @return:
        """
        if filter_condition is None:
            filter_condition = {}

        domain = self._prepare_domain_by_login_user()
        # Tìm kiếm theo mã workflow
        if 'keyword' in filter_condition:
            domain.append(('name', 'ilike', filter_condition['keyword'].strip()))
        # id workflow
        if 'ids' in filter_condition:
            domain.append(('id', '=', filter_condition['ids']))
        # Loại công việc của workflow
        if filter_condition.get('request_categ', False):
            categ_line = self.env['bas.categ.line'].search([('request_type_id', '=', filter_condition['request_type_id']), ('categ_ids', '=', filter_condition['request_categ'])])
            domain.append(('categ_line_ids', '=', categ_line.id))
        if filter_condition.get('service_id', False):
            service_obj = self.env['generic.service'].search([('id', '=', filter_condition['service_id'])])
            if not service_obj:
                raise MissingError(u'ID nhóm chức năng không tồn tại!')
            request_type_obj = service_obj.with_context(active_test=False).request_type_ids
            domain.append(('request_type_id', 'in', request_type_obj.ids))

        if filter_condition.get('request_type_id', False):
            domain.append(('request_type_id', '=', filter_condition['request_type_id']))
        is_private = filter_condition.get('is_private', 'none')
        if is_private != 'none':
            domain.append(('is_private', '=', is_private))

        department_id = filter_condition.get('department_id', False)
        if department_id:
            domain.append(('department_id', '=', department_id))

        active = filter_condition.get('active', 'none')
        if not active:
            domain.append(('active', '=', False))
        if active == 'none':
            domain.extend(['|', ('active', '=', True),
                           ('active', '=', False)])

        active_from = filter_condition.get('active_from', False)
        if active_from:
            domain.append(("active_from", ">=", active_from))
        active_to = filter_condition.get('active_to', False)

        if active_to:
            domain.append(("active_to", "<=", active_to))

        #  1 Quy tắc giao việc (Đã khai báo/Chưa khai báo): boolean
        has_assignment_rule = filter_condition.get('has_assignment_rule', None)
        if has_assignment_rule is not None:
            domain.append(('has_assignment_rule', '=', has_assignment_rule))

        #  2 Loại công việc: int - id của request.category()

        category_id = filter_condition.get('category_id', False)
        if category_id:
            domain.append(('category_id', '=', category_id))

        #  3 Tìm theo mã wkf: string
        name = filter_condition.get('name', False)
        if name:
            domain.append(('name', 'ilike', name))

        #  4 Workflow step liên quan: int - id của workflow step model (Ko ở trên Filter Header của FE)
        related_workflow_step_id = filter_condition.get('related_workflow_step_id', False)
        if related_workflow_step_id:
            related_workflow_step = self.env['request.kind.line.tag'].search([('id', '=', related_workflow_step_id)])
            domain.append(('id', 'in', related_workflow_step.related_workflow_ids.ids))

        return domain

    @api.model
    def get_data_for_api(self, json_value):
        filter_condition = json_value.get('filter_condition', False)
        domain = self._prepare_domain_for_listing(filter_condition)
        limit = json_value.get('limit', 20)
        if not self.env['ir.config_parameter'].sudo().check_limit_records_response(limit):
             return {
                "RESULT": "ERROR",
                "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                "STATUS_CODE": "05"
            }
        page = json_value.get('page', 1)
        sort = json_value.get('sort', 'create_date DESC')
        if sort == '' or sort is None:
            sort = 'create_date DESC'

        # find kind line by filter condition

        offset = limit * (page - 1)

        request_kind_lines = self.search(domain, limit=limit, offset=offset, order=sort)
        request_kind_line_count = self.search(domain, count=True)
        last_page = request_kind_line_count <= offset + limit

        # get kind line value
        list_kind_line = []
        for line in request_kind_lines:
            service = line.request_type_id.service_ids[:1]
            category = line.categ_line_ids.mapped('categ_ids')[:1]
            request_kind_line_vals = {
                'id': line.id,
                'name': line.name,
                'active': line.active,
                'active_from': line.active_from.strftime('%d-%m-%Y') if line.active_from else False,
                'active_to': line.active_to.strftime('%d-%m-%Y') if line.active_to else False,
                'general': {
                    'is_private': line.is_private,
                    'service': {
                        'id': service.id or None,
                        'name': service.name or None,
                        'code': service.code or None
                    },
                    'department': {
                        'id': line.department_id.id or None,
                        'name': line.department_id.name or None,
                        'code': line.department_id.code or None,
                    },
                    'subject': {
                        'id': line.request_type_id.id,
                        'name': line.request_type_id.name,
                        'code': line.request_type_id.code,
                    },
                    'category': {
                        'id': category.id or None,
                        'name': category.name or None,
                        'code': category.code or None,
                    }
                }
            }

            attribute_list = []
            attribute_value_mapped = {}
            for attr_value in line.attribute_value_ids:
                attribute_id = attr_value.attribute_id.id
                if attribute_id in attribute_value_mapped:
                    attribute_value_mapped[attribute_id] |= attr_value
                else:
                    attribute_value_mapped[attribute_id] = attr_value

            for attribute in line.attribute_ids:
                attribute_list.append({
                    'id': attribute.id or None,
                    'name': attribute.name or None,
                    'code': attribute.code or None,
                    'values': [{
                        'id': attr_value.id,
                        'name': attr_value.name,
                        'code': attr_value.code,
                    } for attr_value in attribute_value_mapped.get(attribute.id, [])]
                })
            request_kind_line_vals['general']['atrributes'] = attribute_list

            list_kind_line.append(request_kind_line_vals)

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'list_kind_line': list_kind_line,
            "total_record": request_kind_line_count,
            "last_page": last_page
        }
        return res

    def get_data_for_detail(self):
        line = self
        service = line.request_type_id.service_ids[:1]
        category = line.categ_line_ids.mapped('categ_ids')[:1]
        request_kind_line_vals = {
            'id': line.id,
            'name': line.name,
            'active': line.active,
            'active_from': line.active_from.strftime('%d-%m-%Y') if line.active_from else False,
            'active_to': line.active_to.strftime('%d-%m-%Y') if line.active_to else False,
            'general': {
                'is_private': line.is_private,
                'service': {
                    'id': service.id or None,
                    'name': service.name or None,
                    'code': service.code or None
                },
                'department': {
                    'id': line.department_id.id or None,
                    'name': line.department_id.name or None,
                    'code': line.department_id.code or None,
                },
                'subject': {
                    'id': line.request_type_id.id,
                    'name': line.request_type_id.name,
                    'code': line.request_type_id.code,
                },
                'category': {
                    'id': category.id or None,
                    'name': category.name or None,
                    'code': category.code or None,
                }
            }
        }

        attribute_list = []
        attribute_value_mapped = {}
        for attr_value in line.attribute_value_ids:
            attribute_id = attr_value.attribute_id.id
            if attribute_id in attribute_value_mapped:
                attribute_value_mapped[attribute_id] |= attr_value
            else:
                attribute_value_mapped[attribute_id] = attr_value

        for attribute in line.attribute_ids:
            attribute_list.append({
                'id': attribute.id or None,
                'name': attribute.name or None,
                'code': attribute.code or None,
                'values': [{
                    'id': attr_value.id,
                    'name': attr_value.name,
                    'code': attr_value.code,
                } for attr_value in attribute_value_mapped.get(attribute.id, [])]
            })
        request_kind_line_vals['general']['atrributes'] = attribute_list

        # group by stage and get stage value
        stages = []
        stage_dict = {}
        # for tag in line.tag_ids:
        for tag in line.tag_ids.sorted(key=lambda x: x.sequence):
            stage_id = tag.stage_id
            if not stage_dict.get(stage_id.id, False):
                stage_dict[stage_id.id] = {
                    'id': stage_id.id,
                    'name': stage_id.name,
                    'tags': [],
                }
            stage_dict[stage_id.id]['tags'].append(tag)

        for stage_id in stage_dict.keys():
            steps = []
            for tag in stage_dict[stage_id]['tags']:
                tag_val = tag.get_value_for_api()

                steps.append(tag_val)

            stage_val = {
                'id': stage_dict[stage_id]['id'],
                'name': stage_dict[stage_id]['name'],
                'steps': steps,
            }
            stages.append(stage_val)

        request_kind_line_vals['general']['stages'] = stages
        return request_kind_line_vals


class RequestKindLineTag(models.Model):
    _inherit = 'request.kind.line.tag'

    workflow_name = fields.Char(related='kind_line_id.name', store=True, readonly=True)

    def _get_published_model_action(self):
        published_model_action = super(RequestKindLineTag, self)._get_published_model_action()
        published_model_action.extend([
            'get_workflow_step_list'
        ])
        return published_model_action

    def get_value_for_api(self):
        self.ensure_one()
        tag_category = self.category_id

        tag_atrribute_dict = {}
        for attr_value in self.attr_value_ids:
            # find attr for attr value
            bas_attr_lines = self.env['bas.attribute.line'].search(
                [('attribute_value_id', '=', attr_value.id), ('attribute_id', '!=', False)]
            )
            attrs = bas_attr_lines.mapped('attribute_id')
            if not attrs:
                continue

            attr = attrs[0]

            if not tag_atrribute_dict.get(attr, False):
                tag_atrribute_dict[attr] = []
            tag_atrribute_dict[attr].append({
                'id': attr_value.id,
                'name': attr_value.name,
                'code': attr_value.code,
            })

        tag_atrributes = []
        for attr in tag_atrribute_dict.keys():
            tag_atrributes.append({
                'attribute_id': attr.id,
                'attribute_code': attr.code,
                'attribute': attr.name,
                'value_ids': tag_atrribute_dict[attr]
            })

        tag_val = {
            'id': self.id,
            'step': self.step,
            'group': self.group or None,
            'category': {
                'id': tag_category.id or None,
                'code': tag_category.code or None,
                'name': tag_category.name or None,
            },
            'atrributes': tag_atrributes,
            'department_id': {
                'id': self.department_id.id or None,
                'name': self.department_id.name or None,
                'code': self.department_id.code or None
            },
            'has_related_assignment_rule': self.has_related_assignment_rule
        }

        return tag_val

    def get_workflow_step_list(self, filter_conditions, limit=20, page=1, sort='workflow_name, step'):
        offset = limit * (page - 1)
        domain = self._prepare_wkf_step_domain(filter_conditions)
        workflow_steps = self.env['request.kind.line.tag'].search(domain, offset=offset, limit=limit, order=sort)
        data = workflow_steps._get_data_workflow_step_list()
        total_record = self.search(domain, count=True)
        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
        }

    def _prepare_wkf_step_domain(self, filter_conditions=None):
        """

        @param filter_conditions:
        @return:
        """
        if filter_conditions is None:
            filter_conditions = {}

        domain = [('kind_line_id.active', '=', True)]

        keyword = filter_conditions.get('keyword')
        service_id = filter_conditions.get('service_id')
        request_type_id = filter_conditions.get('request_type_id')
        category_id = filter_conditions.get('category_id')
        department_id = filter_conditions.get('department_id')
        has_related_workflow = filter_conditions.get('has_related_workflow')

        if keyword is not None:
            if not isinstance(keyword, str):
                raise ValueError('Keyword cho bộ lọc phải là string!')
            domain = expression.AND([domain, [('kind_line_id.name', 'ilike', keyword)]])
        if service_id is not None:
            if not isinstance(service_id, int):
                raise ValueError('ID Nhóm chức năng cho bộ lọc phải là int!')
            service = self.env['generic.service'].search([('id', '=', service_id)])
            domain = expression.AND([domain, [('kind_line_id.request_type_id', 'in', service.request_type_ids.ids)]])
        if request_type_id is not None:
            if not isinstance(request_type_id, int):
                raise ValueError('ID Chủ đề cho bộ lọc phải là int!')
            domain = expression.AND([domain, [('kind_line_id.request_type_id', '=', request_type_id)]])
        if category_id is not None:
            if not isinstance(category_id, int):
                raise ValueError('ID Loại công việc cho bộ lọc phải là int!')
            domain = expression.AND([domain, [('category_id', '=', category_id)]])
        if department_id is not None:
            if not isinstance(department_id, int):
                raise ValueError('ID Bộ phận xử lý cho bộ lọc phải là int!')
            department_domain = ['|',
                                 '&', ('department_id', '!=', False), ('department_id', '=', department_id),
                                 '&', ('department_id', '=', False), ('kind_line_id.department_id', '=', department_id)]
            domain = expression.AND([domain, department_domain])
        if has_related_workflow is not None:
            if not isinstance(has_related_workflow, int):
                raise ValueError('Khai báo workflow cho bộ lọc phải là boolean!')
            domain = expression.AND([domain, [('has_related_workflow', '=', has_related_workflow)]])

        return domain

    def _get_data_workflow_step_list(self):
        return [r._get_data_workflow_step() for r in self]

    def _get_data_workflow_step(self):
        # "attribute_ids": [{
        #     "id": int,
        #     "name": string,
        #     "code": string,
        #     "attribute_value_ids": [{
        #         "id": int,
        #         "name": string,
        #         "code": string,
        #     }, ...]
        # }, ...]
        kind_line_id = self.kind_line_id
        request_type_id = kind_line_id.request_type_id
        department_id = self.department_id or kind_line_id.department_id

        category_id = self.category_id
        stage_id = self.stage_id

        service_id = self.env['generic.service'].search([('request_type_ids', '=', kind_line_id.request_type_id.id)])
        return {
            'id': self.id,
            "request_type_id": {
                "id": request_type_id.id,
                "name": request_type_id.name,
                "code": request_type_id.code
            },
            "workflow_id": {
                'id': kind_line_id.id,
                'name': kind_line_id.name
            },
            "category_id": {"id": category_id.id, "name": category_id.name, "code": category_id.code},
            "department_id": {"id": department_id.id, "name": department_id.name, "code": department_id.code},
            "stage_id": {"id": stage_id.id, "name": stage_id.name},
            "step": self.step,
            "service_id": {"id": service_id.id, "name": service_id.name, "code": service_id.code},
            "attribute_ids": self._get_tag_attributes(),
            "has_related_assignment_rule": self.has_related_assignment_rule
        }

    def _get_tag_attributes(self):
        self.ensure_one()

        tag_atrribute_dict = {}
        for attr_value in self.attr_value_ids:
            # find attr for attr value
            bas_attr_lines = self.env['bas.attribute.line'].search(
                [('attribute_value_id', '=', attr_value.id), ('attribute_id', '!=', False)]
            )
            attrs = bas_attr_lines.mapped('attribute_id')
            if not attrs:
                continue

            attr = attrs[0]

            if not tag_atrribute_dict.get(attr, False):
                tag_atrribute_dict[attr] = []
            tag_atrribute_dict[attr].append({
                'id': attr_value.id,
                'name': attr_value.name,
            })

        tag_atrributes = []
        for attr in tag_atrribute_dict.keys():
            tag_atrributes.append({
                'id': attr.id,
                'name': attr.name,
                'code': attr.code,
                'value_ids': tag_atrribute_dict[attr]
            })

        return tag_atrributes


class RequestType(models.Model):
    _inherit = 'request.type'

    def find_or_create_categ_line(self, category_id):
        self.ensure_one()
        for line in self.categ_line_ids:
            if category_id in line.categ_ids.ids:
                return line

        # TODO: get workflow type to append bas.request.type to subject (request.type)
        default_bas_request_type = self.env['bas.request.type'].search(
            [('code', 'in', ('cms', 'service_desk', 'task'))])

        name = str(len(self.categ_line_ids) + 1)

        stage_ids = [(6, False, self.env['request.stage'].search([('default_create', '=', True)]).ids)]
        route_ids = [(6, False, self.env['request.stage.route'].search([('default_create', '=', True)]).ids)]
        if category_id:
            categ_line_vals = {
                'name': name,
                'categ_ids': [(6, False, [category_id])],
                'request_type_id': self.id,
                'type_ids': [(6, False, default_bas_request_type.ids)],
                'stage_ids': stage_ids,
                'route_ids': route_ids,
            }
            categ_line = self.env['bas.categ.line'].create(categ_line_vals)

            return categ_line
        else:
            return {
                'RESULT': 'ERROR',
                'MESSAGE': "Thiếu loại công việc!",
            }
