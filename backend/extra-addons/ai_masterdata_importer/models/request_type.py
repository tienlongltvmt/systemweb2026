# -*- coding: utf-8 -*-

from odoo import models, fields, _, api
from odoo.exceptions import ValidationError, MissingError
from odoo.osv import expression

import xlrd
from . import common
from datetime import datetime, date
import pytz
from odoo.tools.misc import get_lang
# from odoo.addons.ai_common_api.models.base import has_authorize


class BasCategoryLine(models.Model):
    _inherit = 'bas.categ.line'

    def disable_bas_request_type(self):
        self.type_ids = [(6, 0, [])]
        return


class RequestType(models.Model):
    _inherit = "request.type"

    service_name = fields.Char(compute='_compute_service_name', store=True)
    _sql_constraints = [
        ('code_uniq', 'CHECK(1=1)', "Another code already exists!"),
        ('name_uniq', 'CHECK(1=1)', 'Another name already exists!'),
    ]

    @api.depends('service_ids.name')
    def _compute_service_name(self):
        for rec in self:
            rec.service_name = False
            if rec.service_ids:
                rec.service_name = rec.service_ids[0].name

    @api.constrains('code', 'name', 'active')
    def check_code_name(self):
        check_code = self.env['request.type'].search([('code', 'in', self.mapped('code')),
                                                      ('id', 'not in', self.ids)], limit=1)
        check_name = self.env['request.type'].search([('name', 'in', self.mapped('name')),
                                                      ('id', 'not in', self.ids)], limit=1)
        if check_name:
            raise ValidationError(_("Tên đã tồn tại!"))
        elif check_code:
            raise ValidationError(_("Mã đã tồn tại!"))

    def _get_published_model_action(self):
        published_model_action = super(RequestType, self)._get_published_model_action()
        published_model_action.extend([
            'create_request_type',
            'get_request_types_without_workflow',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestType, self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_request_type': ['ai_masterdata_importer.res_permissions_masterdata_request_type'],
            'import_request_type': ['ai_masterdata_importer.res_permissions_masterdata_request_type'],
            'show_all': ['ai_masterdata_importer.res_permissions_masterdata_request_type',
                         'sz2_servicedesk_customize.res_permissions_request_general'],
            'show_data': ['ai_masterdata_importer.res_permissions_masterdata_request_type',
                         'sz2_servicedesk_customize.res_permissions_request_general'],
            'update_record': ['ai_masterdata_importer.res_permissions_masterdata_request_type'],
            'delete_record': ['ai_masterdata_importer.res_permissions_masterdata_request_type'],
            'export_request_type': ['ai_masterdata_importer.res_permissions_masterdata_request_type'],
            'get_request_types_without_workflow': ['ai_masterdata_importer.res_permissions_masterdata_request_type'],
        })
        return published_action_permissions

    def get_attributes_for_api(self):
        self.ensure_one()

        attribute = []

        for attr in self.attribute_ids:
            attribute_value = []

            for attr_value in attr.line_ids.mapped('attribute_value_id'):
                attribute_value.append({
                    'attribute_value_id': attr_value.id,
                    'attribute_value': attr_value.name,
                    'attribute_code': attr_value.code,
                    'attribute_id': attr.id,
                })

            attr_value = {
                'attribute_id': attr.id,
                'attribute': attr.name,
                'attribute_code': attr.code,
                'attribute_value': attribute_value,
            }

            attribute.append(attr_value)

        res = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get attribute configuration successfully'),
            'attribute': attribute,
        }
        return res

    def get_request_types_without_workflow(self, **kwargs):
        """
        Get list of request types that don't have any associated workflows.
        
        Parameters:
            filter_condition (dict, optional): Additional filtering criteria
                - service_id (int): Filter by service ID
                - keyword (str): Search by code or name
                - active (bool): Filter by active status (default: True)
                - parent_is_null (bool): Filter by parent_id is null (default: False)
            limit (int, optional): Maximum number of records to return (default: 20)
            page (int, optional): Page number for pagination (default: 1)
            sort (str, optional): Sort order (default: 'code ASC')
        
        Returns:
            dict: {
                'RESULT': 'SUCCESS' or 'ERROR',
                'MESSAGE': str,
                'request_types': list of dicts with request type info,
                'total_record': int,
                'last_page': bool
            }
        """
        # Extract parameters from kwargs
        filter_condition = kwargs.get('filter_condition', {})
        limit = kwargs.get('limit', 20)
        page = kwargs.get('page', 1)
        sort = kwargs.get('sort', 'code ASC')
        
        # Handle filter_condition if passed as string
        if not isinstance(filter_condition, dict):
            try:
                import json
                filter_condition = json.loads(filter_condition)
            except:
                filter_condition = {}
        
        # Validate limit
        if not self.env['ir.config_parameter'].sudo().check_limit_records_response(limit):
            return {
                "RESULT": "ERROR",
                "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                "STATUS_CODE": "05"
            }
        
        # Build domain to find request types without workflows
        domain = []
        
        # Filter by active status (default to True)
        active = filter_condition.get('active', True)
        if active is not None:
            domain.append(('active', '=', active))
        
        # Filter by parent_id is null (only if explicitly provided)
        if 'parent_is_null' in filter_condition:
            parent_is_null = filter_condition.get('parent_is_null', False)
            if parent_is_null:
                domain.append(('parent_id', '=', False))
            else:
                domain.append(('parent_id', '!=', False))
        
        # Filter by service
        service_id = filter_condition.get('service_id')
        if service_id:
            domain.append(('service_ids', '=', service_id))
        
        # Search by keyword (code or name)
        keyword = filter_condition.get('keyword')
        if keyword:
            domain = expression.AND([domain, ['|', ('code', 'ilike', keyword), ('name', 'ilike', keyword)]])
        
        # Find all request types matching the base criteria
        all_request_types = self.env['request.type'].search(domain)
        
        # Filter out request types that have workflows
        request_types_with_workflow = self.env['request.kind.line'].search([
            ('request_type_id', 'in', all_request_types.ids),
            ('active', '=', True)
        ]).mapped('request_type_id')
        
        # Get request types without workflows
        request_types_without_workflow = all_request_types - request_types_with_workflow
        
        # Sort the results
        if sort:
            sort_field = sort.split()[0] if ' ' in sort else sort
            reverse = 'DESC' in sort.upper()
            request_types_without_workflow = request_types_without_workflow.sorted(
                key=lambda r: getattr(r, sort_field, ''), 
                reverse=reverse
            )
        
        total_record = len(request_types_without_workflow)
        
        # Apply pagination
        offset = limit * (page - 1)
        paginated_types = request_types_without_workflow[offset:offset + limit]
        last_page = total_record <= offset + limit
        
        # Prepare response data
        request_type_list = []
        for req_type in paginated_types:
            service = req_type.service_ids[:1]
            categories = req_type.categ_ids
            
            request_type_list.append({
                'id': req_type.id,
                'code': req_type.code,
                'name': req_type.name,
                'active': req_type.active,
                'parent': req_type.parent_id.id if req_type.parent_id else None,
                #'service': {
                #    'id': service.id if service else None,
                #    'code': service.code if service else None,
                #    'name': service.name if service else None
                #},
                #'categories': [{
                #    'id': cat.id,
                #    'code': cat.code,
                #    'name': cat.name
                #} for cat in categories],
                'attribute_count': len(req_type.attribute_ids),
                'has_workflow': False
            })
        
        return {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Lấy danh sách chủ đề không có workflow thành công',
            'request_types': request_type_list,
            'total_record': total_record,
            'last_page': last_page
        }

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def import_data_from_file(self, data=None):
        if not data:
            return
        book = xlrd.open_workbook(file_contents=data)
        sheet = book.sheets()[0]
        if sheet.nrows <= 3:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Import thất bại!'),
                'reason': _("Tệp không có dữ liệu!"),
                'total_records': 0,
                'legal_records': 0,
                'illegal_records': 0
            }
        try:
            error_content = {}
            error_msg = []
            last_col = None
            # check_code_duplicate = []
            # check_name_duplicate = []
            arr_name = []
            arr_stt = []
            permission_service_ids = self.env.user.service_ids
            for row in range(sheet.nrows):
                if row < 3:
                    continue
                row_values = sheet.row_values(row)
                last_col = len(row_values)
                existed_request_type = self.env['request.type']
                if not row_values[2]:
                    error_msg.append(_(f"Dòng {row + 1}: Mã Chủ đề bị trống!"))
                    common.import_error(error_content, row, f"Mã Chủ đề bị trống!")
                # elif row_values[2] in check_code_duplicate:
                #     original_code = check_code_duplicate[check_code_duplicate.index(row_values[2]) + 1]
                #     error_msg.append(_(f"Dòng {row + 1}: Mã Chủ đề trùng với dòng {original_code}!"))
                #     common.import_error(error_content, row, f"Mã Chủ đề trùng với dòng {original_code}!")
                else:
                    # check_code_duplicate.extend([row_values[2], row + 1])
                    existed_request_type = self.env['request.type'].search(
                        [('code', '=', row_values[2]), '|', ('active', '=', True),
                         ('active', '=', False)], limit=1)
                    # if check_code:
                    #     error_msg.append(_(f"Dòng {row + 1}: Mã Chủ đề {row_values[2]} đã tồn tại!"))
                    #     common.import_error(error_content, row, f"Mã Chủ đề {row_values[2]} đã tồn tại!")

                if not row_values[3]:
                    error_msg.append(_(f"Dòng {row + 1}: Tên Chủ đề bị trống!"))
                    common.import_error(error_content, row, f"Tên Chủ đề bị trống!")
                # elif row_values[3] in check_name_duplicate:
                #     original_name = check_name_duplicate[check_name_duplicate.index(row_values[3]) + 1]
                #     error_msg.append(_(f"Dòng {row + 1}: Tên Chủ đề trùng với dòng {original_name}!"))
                #     common.import_error(error_content, row, f"Tên Chủ đề trùng với dòng {original_name}!")
                # else:
                # check_name_duplicate.extend([row_values[3], row + 1])
                # check_name = self.env['request.type'].search([('name', '=', row_values[3])], limit=1)
                # if check_name:
                #     error_msg.append(_(f"Dòng {row + 1}: Tên Chủ đề {row_values[3]} đã tồn tại!"))
                #     common.import_error(error_content, row, f"Tên Chủ đề {row_values[3]} đã tồn tại!")

                parent = self.env['request.type'].search(['|', ('active', '=', True),
                                                          ('active', '=', False),
                                                          ('code', '=', row_values[1])], limit=1)
                if row_values[1] and not parent.id:
                    error_msg.append(_(f"Dòng {row + 1}: Mã Chủ đề {row_values[1]} chưa tồn tại!"))
                    common.import_error(error_content, row, f"Mã Chủ đề {row_values[1]} chưa tồn tại!")
                if parent and not parent.active:
                    error_msg.append(_(f"Dòng {row + 1}: Mã chủ đề cha {row_values[1]} đã hết hiệu lực"))
                    common.import_error(error_content, row, f"Mã chủ đề cha {row_values[1]} đã hết hiệu lực")
                type_ids = []
                request_type = self.env['bas.request.type']
                if row_values[9]:
                    type_ids.append(request_type.sudo().search([('code', '=', 'cms')]).id)
                if row_values[10]:
                    type_ids.append(request_type.sudo().search([('code', '=', 'task')]).id)
                if row_values[11]:
                    type_ids.append(request_type.sudo().search([('code', '=', 'service_desk')]).id)

                row_values[5] = str(row_values[5]).split(".")[0]
                service = self.env['generic.service'].search([('code', '=', row_values[5])], limit=1)
                if service.id not in permission_service_ids.ids:
                    error_msg.append(_(f"Dòng {row + 1}: Bạn không có quyền import với nhóm chức năng này!"))
                    common.import_error(error_content, row,
                                        f"Bạn không có quyền import với nhóm chức năng này!")
                else:
                    if existed_request_type and service and service.id not in existed_request_type.service_ids.ids:
                        error_msg.append(_(f"Dòng {row + 1}: Không được chỉnh sửa nhóm chức năng của chủ đề đã tồn tại!"))
                        common.import_error(error_content, row,
                                            f"Không được chỉnh sửa nhóm chức năng của chủ đề đã tồn tại!")
                    else:
                        if not row_values[5]:
                            error_msg.append(_(f"Dòng {row + 1}: Mã Nhóm chức năng bị trống!"))
                            common.import_error(error_content, row, f"Mã Nhóm chức năng bị trống!")
                        elif not service:
                            error_msg.append(_(f"Dòng {row + 1}: Mã Nhóm chức năng {row_values[5]} chưa tồn tại!"))
                            common.import_error(error_content, row, f"Mã Nhóm chức năng {row_values[5]} chưa tồn tại!")

                categ_ids = []
                if row_values[8]:
                    categ_codes = str(row_values[8]).replace(" ", "").split(",")
                    if len(categ_codes) != len(set(categ_codes)):
                        error_msg.append(_(f"Dòng {row + 1}: Không được chọn trùng loại công việc trong chủ đề!"))
                        common.import_error(error_content, row, "Không được chọn trùng loại công việc trong chủ đề!")
                    for category in set(categ_codes):
                        categ = self.env['request.category'].search([('code', '=', category)])
                        if not categ:
                            error_msg.append(_(f"Dòng {row + 1}: Mã Loại công việc {category} chưa tồn tại!"))
                            common.import_error(error_content, row, f"Mã Loại công việc {category} chưa tồn tại!")
                        else:
                            categ_ids.append(categ.id)

                attr_ids = []
                if not row_values[7]:
                    error_msg.append(_(f"Dòng {row + 1}: Mã Thuộc tính bị trống!"))
                    common.import_error(error_content, row, f"Mã Thuộc tính bị trống!")
                else:
                    attribute_codes = str(row_values[7]).replace(" ", "").split(",")
                    if len(attribute_codes) != len(set(attribute_codes)):
                        error_msg.append(_(f"Dòng {row + 1}: Không được chọn trùng thuộc tính trong chủ đề!"))
                        common.import_error(error_content, row, "Không được chọn trùng thuộc tính trong chủ đề!")
                    for attribute in set(attribute_codes):
                        attr = self.env['bas.attribute'].search([('code', '=', attribute)])
                        if not attr:
                            error_msg.append(_(f"Dòng {row + 1}: Mã Thuộc tính {attribute} chưa tồn tại!"))
                            common.import_error(error_content, row, f"Mã Thuộc tính {attribute} chưa tồn tại!")
                        else:
                            attr_ids.append(attr.id)
                is_fund = False
                str_fund = str(row_values[12]).strip()
                if not str_fund:
                    is_fund = False
                elif str_fund in ('x', 'X'):
                    is_fund = True
                else:
                    error_msg.append(_(f"Dòng {row + 1}: Giá trị Dành cho ngân sách không hợp lệ!"))
                    common.import_error(error_content, row, "Giá trị Dành cho ngân sách không hợp lệ!")

                from_active = fields.Date.today()
                to_active = fields.Date.today().replace(year=9999, month=12, day=30)
                if row_values[13]:
                    if type(row_values[13]) != float:
                        error_msg.append(_(f"Dòng {row + 1}: Sai định dạng ngày hiệu lực từ!"))
                        common.import_error(error_content, row, "Sai định dạng ngày hiệu lực từ!")
                    elif row_values[13] >= 2958465.0:
                        error_msg.append(_(f"Dòng {row + 1}: Ngày hiệu lực từ không thể xa hơn 30/12/9999!"))
                        common.import_error(error_content, row, "Ngày hiệu lực từ không thể xa hơn 30/12/9999!")
                    else:
                        from_active = datetime.strptime(
                            datetime.utcfromtimestamp((row_values[13] - 25569) * 86400.0).strftime('%Y-%m-%d'),
                            '%Y-%m-%d').date()
                if row_values[14]:
                    if type(row_values[14]) != float:
                        error_msg.append(_(f"Dòng {row + 1}: Sai định dạng ngày hiệu lực đến!"))
                        common.import_error(error_content, row, "Sai định dạng ngày hiệu lực đến!")
                    elif row_values[14] >= 2958465.0:
                        error_msg.append(_(f"Dòng {row + 1}: Ngày hiệu lực đến không thể xa hơn 30/12/9999!"))
                        common.import_error(error_content, row, "Ngày hiệu lực đến không thể xa hơn 30/12/9999!")
                    else:
                        to_active = datetime.strptime(
                            datetime.utcfromtimestamp((row_values[14] - 25569) * 86400.0).strftime('%Y-%m-%d'),
                            '%Y-%m-%d').date()
                if from_active >= to_active:
                    error_msg.append(_(f"Dòng {row + 1}: Ngày hiệu lực đến phải lớn hơn ngày hiệu lực từ!"))
                    common.import_error(error_content, row, "Ngày hiệu lực đến phải lớn hơn ngày hiệu lực từ!")
                if row_values[15] in [1, 1.0, "1"]:
                    active = True
                elif row_values[15] in [0, "0"] or not row_values[15]:
                    active = False
                else:
                    error_msg.append(_(f"Dòng {row + 1}: Giá trị trạng thái không hợp lệ!"))
                    common.import_error(error_content, row, f"Giá trị trạng thái không hợp lệ!")
                    active = True
                #
                # if error_msg:
                #     continue

                sub_stage_ids = [(6, False, self.env['request.stage'].search([('default_create', '=', True)]).ids)]
                sub_route_ids = [
                    (6, False, self.env['request.stage.route'].search([('default_create', '=', True)]).ids)]

                sub_stage_line_ids = [(0, 0, {
                    'sub_stage_ids': sub_stage_ids,
                    'sub_route_ids': sub_route_ids,
                })]
                check_name = True
                if row_values[3] and row_values[2]:
                    check_request_type = self.env['request.type'].search(
                        [('name', '=', row_values[3]), ('code', '!=', row_values[2])])
                    if check_request_type:
                        check_name = False
                        error_msg.append(
                            _(f"Dòng {row + 1}: Tên chủ đề [{row_values[3]}] đã được sử dụng với mã [{check_request_type.code}]!"))
                        common.import_error(error_content, row,
                                            f"Tên chủ đề [{row_values[3]}] đã được sử dụng với mã [{check_request_type.code}]")
                        arr_row = []
                        for i in range(0, len(arr_name)):
                            if arr_name[i][1] == row_values[3]:
                                arr_row.append(arr_name[i][2])
                        if len(arr_row) > 0:
                            error_msg.append(_(f"Dòng {row + 1}: Tên chủ đề trùng với các dòng {arr_row}!"))
                            common.import_error(error_content, row, f"Tên chủ đề trùng với các dòng {arr_row}!")
                    arr_name.append((row_values[2], row_values[3], row + 1))
                    arr_stt.append(row + 1)
                try:
                    if not existed_request_type.id:
                        if check_name:
                            request_type = self.env['request.type'].create({
                                'code': row_values[2],
                                'name': row_values[3],
                                'parent_id': parent.id,
                                'from_active': from_active,
                                'to_active': to_active,
                                'description': row_values[4],
                                'active': active,
                                'service_ids': [(6, 0, service.ids)],
                                'attribute_ids': [(6, 0, attr_ids)],
                                'categ_ids': [(6, 0, categ_ids)],
                                'is_fund': is_fund,
                                'sub_stage_line_ids': sub_stage_line_ids
                            })
                            request_type.check_create_line_request_categ_line(
                                self.env['request.category'].browse(categ_ids), type_ids)
                    else:
                        if check_name:
                            vals = {
                                'name': row_values[3],
                                'parent_id': parent.id,
                                'from_active': from_active,
                                'to_active': to_active,
                                'description': row_values[4],
                                'active': active,
                                'is_fund': is_fund,
                                # 'service_ids': [(6, 0, service.ids)],
                            }
                            attribute_vals = [(4, att_id) for att_id in attr_ids if
                                              att_id not in existed_request_type.attribute_ids.ids]
                            categ_vals = [(4, categ_id) for categ_id in categ_ids if
                                          categ_id not in existed_request_type.categ_ids.ids]
                            if attribute_vals:
                                vals.update({
                                    'attribute_ids': attribute_vals,
                                })
                            if categ_vals:
                                vals.update({
                                    'categ_ids': categ_vals,
                                })
                            existed_request_type.write(vals)

                            existed_request_type.check_create_line_request_categ_line(
                                self.env['request.category'].browse(categ_ids), type_ids, update=True)
                except Exception as e:
                    self.env.cr.rollback()
                    error_msg.append(f"Dòng {row + 1}: {e.__repr__()}!")
                    common.import_error(error_content, row, e.__repr__())
                    continue
            if error_msg:
                self.env.cr.rollback()
                error_id_name = common.generate_error_id_name(self.env.user.id)
                error_id = common.create_error_excel(data, error_content, last_col + 1, error_id_name)
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Đã có lỗi xảy ra'),
                    'reason': error_msg,
                    'error_id': error_id,
                    'total_records': sheet.nrows - 3,
                    'legal_records': sheet.nrows - 3 - len(error_content),
                    'illegal_records': len(error_content)
                }
            else:
                return {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Nhập dữ liệu thành công!'),
                    'total_records': sheet.nrows - 3
                }
        except IndexError:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Đã có lỗi xảy ra'),
                'reason': [_('Lỗi định dạng tài liệu nhập!')]
            }

    def create_request_type(self, **kwargs):
        """
                    params: {
                        "code": Mã chủ đề -- String -- Not Null,
                        "name": Tên chủ đề -- String -- Not Null,
                        "services":  ID chức năng -- Array[ids] -- Not Null, ex: [1, 2, 3]
                        "parent_id": ID chủ đề cha -- Int -- Nullable
                        "from_active": Hiệu lực từ -- Date -- Nullable,
                        "to_active": Hiệu lực đến -- Date -- Nullable,
                        "description": Mô tả -- Text -- Nullable,
                        "is_fund": Có ngân sách -- Boolean -- Nullable,
                        "key_topic": Chủ đề trọng tâm -- Boolean -- Nullable,
                        "attributes": ID thuộc tính -- Array[ids] -- Not Null, ex: [1, 2, 3],
                        "categories": -- Not Null
                            [   {
                                    "categ_id": ID loại công việc -- Int -- Not Null,
                                    "cms": Boolean -- Not Null,
                                    "task": Boolean -- Not Null,
                                    "service_desk": Boolean -- Not Null
                                }, ...
                            ],
                    }
            """
        # result = self.create_data_request_type(code, name, services, attributes, categories, parent_id, from_active,
        #                                        to_active, description, is_fund, key_topic)
        result = self.create_data_request_type(values=kwargs)
        return result

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def create_data(self, data):
        if data:
            error_msg = []
            for info in data.values():
                check_code = self.env['request.type'].search([('code', '=', info['code'])], limit=1)
                if info['service_ids']:
                    info['service_ids'] = [(6, 0, info['service_ids'])]
                if info['attribute_ids']:
                    info['attribute_ids'] = [(6, 0, info['attribute_ids'])]
                if info['categ_ids']:
                    info['categ_ids'] = [(6, 0, info['categ_ids'])]
                if not info['from_active']:
                    info['from_active'] = fields.Date.today()
                if not info['to_active']:
                    info['to_active'] = fields.Date.today().replace(year=9999, month=12, day=30)

                if check_code:
                    error_msg.append(_(f"Mã Chủ đề {info['code']} đã tồn tại!"))

                if error_msg:
                    continue

                try:
                    self.env['request.type'].create(info)
                except Exception as e:
                    self.env.cr.rollback()
                    error_msg.append(e.__repr__())
                    continue
            if error_msg:
                self.env.cr.rollback()
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Đã có lỗi xảy ra'),
                    'reason': error_msg
                }
            else:
                return {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Nhập dữ liệu thành công!')
                }

    def _get_details(self):
        """

        @return:
        """
        res = super(RequestType, self)._get_details()
        res.update(is_fund=self.is_fund)
        return res

    def _get_detail_info(self):
        """

        @return:
        """
        self.ensure_one()
        service_id = self.service_ids[0].id if self.service_ids else False
        service_name = self.service_ids[0].name if self.service_ids else False
        lang = get_lang(self.env)
        create_date = lang.get_format_datetime_for_api(self.create_date, type='datetime_format')
        from_active = lang.get_format_datetime_for_api(
            self.from_active, type='date_format') if self.from_active else False
        to_active = lang.get_format_datetime_for_api(
            self.to_active, type='date_format') if self.to_active else False

        rules = self.env['generic.assign.policy.rule'].search([('policy_id.type_id', '=', self.id)])
        attribute = []
        for attr in self.attribute_ids:
            attribute.append({
                'id': attr.id,
                'code': attr.code,
                'name': attr.name,
                'removable': self._check_attr(self.id, rules, [], attr.id)
            })
        category = []
        for categ in self.categ_ids:
            type = []
            for categ_line in self.categ_line_ids:
                if categ in categ_line.categ_ids:
                    type = categ_line.type_ids.mapped('code')
                    break
            category.append({
                'id': categ.id,
                'code': categ.code,
                'name': categ.name,
                'description': categ.description,
                'removable': self._check_categ(self.id, rules, [], categ.id),
                'cms': 'cms' in type,
                'service_desk': 'service_desk' in type,
                'task': 'task' in type
            })
        return {
            'id': self.id,
            'code': self.code,
            'name': self.name,
            'parent_id': {
                'id': self.parent_id.id,
                'code': self.parent_id.code,
                'name': self.parent_id.name,
            },
            "service_ids": {
                "id": service_id,
                "name": service_name
            },
            "active": self.active,
            "create_uid": {
                "id": self.create_uid.id,
                "name": self.create_uid.name
            },
            "create_date": create_date,
            'from_active': from_active,
            'to_active': to_active,
            'category_ids': category,
            'attribute_ids': attribute,
            'is_fund': self.is_fund,
            'key_topic': self.key_topic
        }

    def show_data(self, type_id=None):
        if not isinstance(type_id, int):
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('ID không hợp lệ'),
            }
        rec = self.env['request.type'].search([('id', '=', type_id),
                                               '|', ('active', '=', True),
                                               ('active', '=', False)])
        if not rec:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Chủ đề chưa tồn tại!')
            }
        else:

            return {
                'RESULT': _('SUCCESS'),
                'DATA': rec._get_detail_info()
            }

    def _get_info(self):
        """

        @return:
        """
        self.ensure_one()
        categ_list = []
        attr_list = []
        for categ in self.categ_ids:
            categ_list.append(categ.code)
        for attr in self.attribute_ids:
            attr_list.append(attr.code)

        lang = get_lang(self.env)
        create_date = lang.get_format_datetime_for_api(self.create_date, type='datetime_format')

        # service_id = self.service_ids[0].id if self.service_ids else False
        # service_name = self.service_ids[0].name if self.service_ids else False
        services_data = []
        for service in self.service_ids:
            services_data.append({
                'id': service.id,
                'name': service.name,
            })
        from_active = lang.get_format_datetime_for_api(
            self.from_active, type='date_format') if self.from_active else False
        to_active = lang.get_format_datetime_for_api(
            self.to_active, type='date_format') if self.to_active else False

        return {
            "id": self.id,
            "code": self.code,
            "name": self.name,
            "parent_id": {
                "id": self.parent_id.id,
                "name": self.parent_id.name,
                "code": self.parent_id.code
            },
            "service_ids": services_data,
            "category_ids": categ_list,
            "attribute_ids": attr_list,
            "is_fund": self.is_fund,
            "active_from": from_active,
            "active_to": to_active,
            "active": self.active,
            "create_uid": {
                "id": self.create_uid.id,
                "name": self.create_uid.name
            },
            "create_date": create_date,
            "undefined": self.undefined,
            "key_topic": self.key_topic,
            "description": self.description or ""
        }

    def show_all(self, filter_condition, keyword, service_keyword, from_active, to_active, service_ids, key_topic,
                 active, from_master_data=False, page=1, limit=20, sort='name', request_type_ids=None):

        try:
            pre_domain = []
            if request_type_ids:
                if type(request_type_ids) == list:
                    pre_domain = [('id', 'in', request_type_ids)]
                if type(request_type_ids) == int:
                    pre_domain = [('id', '=', request_type_ids)]
            domain = self.prepare_domain_request_type(pre_domain, filter_condition, keyword, service_keyword, from_active,
                                                      to_active, service_ids, key_topic, active, from_master_data)

            offset = limit * (page - 1)
            result = []
            recs = self.env['request.type'].search(domain, offset=offset, limit=limit, order=sort)
            rec_all_count = self.env['request.type'].search(domain, count=True)

            for rec in recs:
                result.append(rec._get_info())
            return {
                'RESULT': _('SUCCESS'),
                'DATA': result,
                'total_records': rec_all_count
            }
        except Exception as e:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Đã có lỗi xảy ra'),
                'reason': e.__repr__()
            }

    def get_request_type_detail(self, limit_ids=[], bas_request_type=None):
        self.ensure_one()
        rec = self

        categ_list = []
        attr_list = []
        for categ in rec.categ_ids:
            categ_list.append(categ.code)
        for attr in rec.attribute_ids:
            attr_list.append(attr.code)

        lang = get_lang(self.env)
        create_date = lang.get_format_datetime_for_api(rec.create_date, type='datetime_format')

        service_id = rec.service_ids[0].id if rec.service_ids else False
        service_name = rec.service_ids[0].name if rec.service_ids else False
        from_active = lang.get_format_datetime_for_api(
            rec.from_active, type='date_format') if rec.from_active else False
        to_active = lang.get_format_datetime_for_api(
            rec.to_active, type='date_format') if rec.to_active else False

        res = {
            "id": rec.id,
            "code": rec.code,
            "name": rec.name,
            "parent_id": {
                "id": rec.parent_id.id,
                "name": rec.parent_id.name,
                "code": rec.parent_id.code
            },
            "service_ids": {
                "id": service_id,
                "name": service_name
            },
            "category_ids": categ_list,
            "attribute_ids": attr_list,
            "active_from": from_active,
            "active_to": to_active,
            "active": rec.active,
            "create_uid": {
                "id": rec.create_uid.id,
                "name": rec.create_uid.name
            },
            "is_fund": rec.is_fund,
            "key_topic": rec.key_topic,
            "create_date": create_date,
            'children': [],
            'undefined': rec.undefined,
            "disable": False
        }

        for child in self.child_ids:
            if child.id in limit_ids or not limit_ids and child.__is_suitable_for_bas_request_type(bas_request_type):
                res['children'].append(
                    child.get_request_type_detail(limit_ids=limit_ids, bas_request_type=bas_request_type)
                )
                if res['children']:
                    res['disable'] = True
            else:
                for child_child in child.child_ids:
                    res['children'].append(
                        child_child.get_request_type_detail(limit_ids=limit_ids, bas_request_type=bas_request_type)
                    )
                if res['children']:
                    res['disable'] = True
        return res

    @api.model
    def show_all_group_by_parent(
            self, keyword, service_keyword, from_active, to_active, service_ids, active, page, limit, type_menu, check_config_request_rule=False):
        request_type_obj = self.env['request.type']
        if check_config_request_rule:
            kpi_mcr_rule_ids = self.env['kpi.masterdata.create.request.rule'].search([])
            if kpi_mcr_rule_ids:
                type_ids = kpi_mcr_rule_ids.type_id
                check_domain = [('id', 'not in', type_ids.ids)] if type_ids else []
            else:
                check_domain = []
        else:
            check_domain = []
        domain = self.prepare_domain_request_type(domain=check_domain, keyword=keyword, service_keyword=service_keyword,
                                                  from_active=from_active, to_active=to_active, service_ids=service_ids,
                                                  active=active)
        # This block code below is old logic from 3s, and copied by dev without any specific requirement for it
        # So now we check with new SRS then decide to remove it
        # if type_menu == 'service_desk':
        #     ar_type_ids = self.env['generic.assign.policy'].search([('type_id', '!=', False)]).mapped(
        #         'type_id').ids
        #     domain.append(('id', 'in', ar_type_ids))
        #
        # bas_request_types = self.env['bas.request.type'].search([('code', '=', type_menu)])
        # if type_menu != 'cms':
        #     type_ids_domain = [
        #         '|',
        #         ('categ_line_ids.type_ids', 'in', bas_request_types.ids),
        #         ('categ_line_ids.type_ids', '=', False)
        #     ]
        # else:
        #     type_ids_domain = [('categ_line_ids.type_ids', 'in', bas_request_types.ids)]
        # if type_menu == 'cms':
        # In case user select request type when create CMS, user only can select request type
        # that have at least one workflow configured without department
        # See in SRS (session 2.2.26)
        # Change: #5280 change to select all requets type from category -> so comment all this block
        # type_ids_domain = ['|', ('undefined', '=', True),
        #                    '&', ('kind_line_ids', '!=', False), ('kind_line_ids.department_id', '=', False)]
        # domain = expression.AND([domain, type_ids_domain])

        # add filter dữ liệu chủ để theo nhóm chức năng,
        bas_request_type = self.env['bas.request.type'].search([('code', '=', type_menu)], limit=1)

        if bas_request_type:
            domain.append(('categ_line_ids.type_ids.id', '=', bas_request_type.id))

        offset = limit * (page - 1)

        total_record = request_type_obj.search(domain, count=True)
        recs = request_type_obj.search(domain, order='code asc', offset=offset, limit=limit)
        # request_type_list = []
        # last_page = 0
        # if keyword:
        #     for rec in recs:
        #         if rec.__is_suitable_for_bas_request_type(bas_request_type):
        #             request_type_list.append({
        #                 "id": rec.id,
        #                 "code": rec.code,
        #                 "name": rec.name
        #             })
        #     last_page = total_record <= offset + limit
        # else:
        request_type_list, last_page, total_record = self._group_tree_request_type(recs, offset, limit, total_record, bas_request_type)

        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get request type info successfully'),
            'list_type': request_type_list,
            'total_record': total_record,
            'last_page': last_page,
        }

        return return_data

    def _get_all_parents(self):
        """
        Get parents for all levels
        @return:
        """
        parents = self.env['request.type']
        if self.parent_id.id:
            parents |= self.parent_id
            parents |= self.parent_id._get_all_parents()
        return parents

    def _group_tree_request_type(self, recs, offset, limit, total_record, bas_request_type):
        request_type_list = []
        for rec in recs:
            parent_ids = rec._get_all_parents().ids

            if parent_ids and any([parent_id in recs.ids for parent_id in parent_ids]):
                continue

            request_type_val = rec.get_request_type_detail(limit_ids=recs.ids, bas_request_type=bas_request_type)
            if rec.__is_suitable_for_bas_request_type(bas_request_type):
                request_type_list.append(request_type_val)
            else:
                children = request_type_val['children'] if 'children' in request_type_val else []
                request_type_list.extend(children)
                total_record = total_record - 1

        last_page = total_record <= offset + limit
        return request_type_list, last_page, total_record

    def __is_suitable_for_bas_request_type(self, bas_request_type: 'request.type') -> bool:
        return True
        # if bas_request_type is None:
        #     return False
        # return bas_request_type.id in self.categ_line_ids.type_ids.ids

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def update_record(self, type_ids, data):
        """
        ex:
            {
                "ids": [],  // list ids
                "data": {
                    # "code": string,
                    "name": string,
                    "service_ids": [], //list id
                    "attribute_ids": [], //list ids
                    "categ_ids": [
                            {
                                "id": int,
                                "cms": true | false,
                                "service_desk": true | false,
                                "task": true | false
                            }
                        ],  //list ids
                    "is_fund": boolean,
                    "active": true | false,
                    "from_active": "YYYY-mm-dd" | false,
                    "to_active": "YYYY-mm-dd" | false,
                    "parent_id": int
                }
            }
        """
        if not type_ids or not data:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Thiếu dữ liệu cần thiết!')
            }
        if isinstance(type_ids, int):
            type_ids = [type_ids]
        permission_service_ids = self.env.user.service_ids.ids
        error_msg = []
        recs = self
        for type_id in type_ids:
            rec = self.search([('id', '=', type_id),
                               '|', ('active', '=', True),
                               ('active', '=', False)], limit=1)
            if not rec:
                error_msg.append(f"Chủ đề chưa tồn tại!")
            else:
                recs |= rec
                active = data.get('active', False)
                if active:
                    if self.search([('name', '=', rec.name)], limit=1):
                        if not rec.active:
                            error_msg.append(f"Tên chủ đề {rec.name} đã tồn tại!")
                    if self.search([('code', '=', rec.code)], limit=1):
                        if not rec.active:
                            error_msg.append(f"Mã chủ đề {rec.code} đã tồn tại!")
        if 'parent_id' in data and data['parent_id']:
            if not self.search([('id', '=', data['parent_id']),
                                '|', ('active', '=', True),
                                ('active', '=', False)]):
                error_msg.append(f"Chủ đề cha chưa tồn tại!")
        # if 'code' in data:
        #     check_code = self.search([('code', '=', data['code'])], limit=1)
        #     if check_code and check_code.id != type_ids[0]:
        #         error_msg.append(_(f"Mã Chủ đề {data['code']} đã tồn tại!"))
        if 'name' in data:
            check_name = self.search([('name', '=', data['name'])], limit=1)
            if check_name and check_name.id != type_ids[0]:
                error_msg.append(_(f"Tên Chủ đề {data['name']} đã tồn tại!"))
        if 'service_ids' in data:
            for service in data['service_ids']:
                if service not in permission_service_ids:
                    error_msg.append(_(f"Bạn không có quyền với nhóm chức năng!"))
            data['service_ids'] = [(6, 0, data['service_ids'])]
        if 'attribute_ids' in data:
            data['attribute_ids'] = [(6, 0, data['attribute_ids'])]
        if 'categ_ids' in data:
            # recs.categ_line_ids.unlink()
            param_categ_ids = [x['id'] for x in data['categ_ids']]
            for line in recs.categ_line_ids:
                if line.categ_ids.ids:
                    if line.categ_ids.ids[0] not in param_categ_ids:
                        line.disable_bas_request_type()
            recs.update_request_categ_line(data['categ_ids'], error_msg)
            data['categ_ids'] = [(6, 0, [categ_id['id'] for categ_id in data['categ_ids']])]

        if 'key_topic' in data and data['key_topic'] is None:
            # Do not update key topic if user not given the value
            data.pop('key_topic')

        if not error_msg:
            for rec in recs:
                try:
                    #nếu là chủ đề khác thì ko update thông tin service_ids
                    if rec.code == '99.01' and 'service_ids' in data :
                        data.pop('service_ids')
                    rec.with_context(error_msg=error_msg, from_api=True).write(data)
                except Exception as e:
                    self.env.cr.rollback()
                    error_msg.append(str(e))
        if error_msg:
            self.env.cr.rollback()
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': list(dict.fromkeys(error_msg))
            }
        else:
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Cập nhật dữ liệu thành công!')
            }

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def update_request_categ_line(self, data=None, error_msg=None):
        if data is None:
            data = []
        if error_msg is None:
            error_msg = []

        cms = self.env.ref('sz2_servicedesk_customize.bas_request_type_cms')
        task = self.env.ref('sz2_servicedesk_customize.bas_request_type_task')
        service_desk = self.env.ref('sz2_servicedesk_customize.bas_request_type_service_desk')

        # Check job type
        for categ in data:
            bas_req_type = categ.get('cms', False) and cms or self.env['bas.request.type']
            bas_req_type |= categ.get('task', False) and task or self.env['bas.request.type']
            bas_req_type |= categ.get('service_desk', False) and service_desk or self.env['bas.request.type']

            request_categ_obj = self.env['request.category'].search([('id', '=', categ.get('id', False))])
            if request_categ_obj:
                for rec in self:
                    try:
                        rec.check_create_line_request_categ_line(request_categ_obj, bas_req_type, update=True)
                    except Exception as e:
                        error_msg.append(e.__repr__())
            else:
                error_msg.append('Loại công việc không tồn tại!')

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def delete_record(self, type_ids):
        try:
            for type_id in type_ids:
                try:
                    type_id = int(type_id)
                except ValueError:
                    continue
                self.env['request.type'].search([('id', '=', type_id)]).unlink()
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Xóa dữ liệu thành công!')
            }
        except Exception as e:
            self.env.cr.rollback()
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Đã có lỗi xảy ra'),
                'reason': e.__repr__()
            }

    def check_create_line_request_categ_line(self, req_categs, bas_req_type, update=False):
        """

        """
        self.ensure_one()
        if isinstance(bas_req_type, (int, list)):
            bas_req_type = self.env['bas.request.type'].browse(bas_req_type)
        for req_categ in req_categs:
            exist = False
            for line in self.categ_line_ids:
                if req_categ.id in line.categ_ids.ids:
                    exist = True
                    if update:
                        line.type_ids = [(6, 0, bas_req_type.ids)]
                    else:
                        line.type_ids |= bas_req_type

            if not exist:
                stage_ids = self.bas_config_stage_id.line_ids.mapped('stage_id').ids and \
                            [(6, False, self.bas_config_stage_id.line_ids.mapped('stage_id').ids)] \
                            or [(6, False, self.env['request.stage'].search([('default_create', '=', True)]).ids)]

                route_ids = self.bas_config_stage_id.line_ids.mapped('route_id').ids and \
                            [(6, False, self.bas_config_stage_id.line_ids.mapped('route_id').ids)] \
                            or [(6, False, self.env['request.stage.route'].search([('default_create', '=', True)]).ids)]
                vals = {
                    'name': str(len(self.categ_line_ids.ids) + 1),
                    'request_type_id': self.id,
                    'categ_ids': [(4, req_categ.id)],
                    'stage_ids': stage_ids,
                    'route_ids': route_ids,
                    'type_ids': [(6, False, bas_req_type.ids)]
                }

                self.env['bas.categ.line'].create(vals)

    @api.constrains('from_active', 'to_active')
    def _from_active_lower_to_active(self):
        if self.from_active and self.to_active:
            if self.from_active > self.to_active:
                raise ValidationError(_("The from active must be lower than to active."))

    def prepare_active_inactive(self, vals):
        if 'to_active' in vals.keys() and 'active' in vals.keys():
            if vals['active']:
                if self.active:
                    vals.pop('to_active', None)
            else:
                if not self.active:
                    vals.pop('to_active', None)
                elif vals.get('to_active'):
                    # Case: Inactivating an active record
                    today_str = str(fields.Date.today())
                    from_active_str = str(self.from_active) if self.from_active else today_str

                    # Ensure to_active is at least from_active
                    if vals['to_active'] < from_active_str:
                        vals['to_active'] = from_active_str

                    # Ensure to_active is at least today (to pass sz2 constraint)
                    if vals['to_active'] < today_str:
                        vals['to_active'] = today_str

    def write(self, vals):
        if self._context.get('from_api', False):
            self.prepare_active_inactive(vals)
        res = super(RequestType, self).write(vals)
        rules = self.env['generic.assign.policy.rule'].search([('policy_id.type_id', 'in', self.ids)])
        error_msg = self.env.context.get('error_msg', [])
        if 'attribute_ids' in vals:
            self._check_attr(self.id, rules, error_msg, False)
        if 'categ_ids' in vals:
            self._check_categ(self.id, rules, error_msg, False)
        error_msg = list(dict.fromkeys(error_msg))
        if error_msg:
            error_notif = ''
            for error in list(dict.fromkeys(error_msg)):
                error_notif += error + '\n'
            raise ValidationError(error_notif)
        return res

    def _check_attr(self, req_type_id, rules, error_msg, attr_id=False):
        check_removable_attr = self.env['bas.attribute'].search([('id', '=', attr_id)])
        if rules:
            attr_val_ids = []
            for attribute in self.attribute_ids:
                attr_val_ids.extend(attribute.line_ids.attribute_value_id.ids)
            for rule in rules:
                for attr_value in rule.attribute_value_ids.attribute_value_id.ids:
                    if attr_value not in attr_val_ids:
                        attr_line = self.env['bas.attribute.line'].search([("attribute_value_id", "=", attr_value)],
                                                                          limit=1)
                        error_msg.append(
                            f"Thuộc tính [{attr_line.attribute_id.code}] {attr_line.attribute_id.name} thuộc chủ đề {self.name} "
                            f"có giá trị thuộc tính đang tồn tại trong quy tắc giao việc, không thể xóa!")
                    if attr_value in check_removable_attr.line_ids.attribute_value_id.ids:
                        return False
        workflows = self.env['request.kind.line'].search([('request_type_id', '=', req_type_id)])
        if workflows:
            for workflow in workflows:
                attr_lines = self.env['bas.attribute.line'].search(
                    [('attribute_value_id.id', 'in', workflow.tag_ids.attr_value_ids.ids)])
                attr_ids = workflow.attribute_ids + attr_lines.attribute_id
                for attr in attr_ids:
                    if attr.id not in self.attribute_ids.ids:
                        error_msg.append(
                            f"Thuộc tính [{attr.code}] {attr.name} thuộc chủ đề {self.name} "
                            f"đang tồn tại trong workflow, không thể xóa!")
                    if attr.id == attr_id:
                        return False
        return True

    def _check_categ(self, req_type_id, rules, error_msg, categ_id=False):
        if rules:
            for rule in rules:
                for categ in rule.categ_ids:
                    if categ.id not in self.categ_ids.ids:
                        error_msg.append(
                            f"Loại công việc [{categ.code}] {categ.name} thuộc chủ đề {self.name} "
                            f"đang tồn tại trong quy tắc giao việc, không thể xóa!")
                    if categ.id == categ_id:
                        return False
        workflows = self.env['request.kind.line'].search([('request_type_id', '=', req_type_id)])
        if workflows:
            for workflow in workflows:
                categ_ids = workflow.categ_line_ids.categ_ids + workflow.tag_ids.categ_ids + workflow.tag_ids.category_id
                for categ in categ_ids:
                    if categ.id not in self.categ_ids.ids:
                        error_msg.append(
                            f"Loại công việc [{categ.code}] {categ.name} thuộc chủ đề {self.name} "
                            f"đang tồn tại trong workflow, không thể xóa!")
                    if categ.id == categ_id:
                        return False
        # if self.categ_line_ids:
        #     for categ_line in self.categ_line_ids:
        #         for categ in categ_line.categ_ids:
        #             if categ.id not in self.categ_ids.ids:
        #                 error_msg.append(
        #                     f"Loại công việc [{categ.code}] {categ.name} thuộc chủ đề {self.name} "
        #                     f"đang tồn tại trong workflow, không thể xóa!")
        #             if categ.id == categ_id:
        #                 return False
        return True

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def export_request_type(self, service, active, keyword):
        domain = self.prepare_domain_request_type(domain=[], service_ids=service, active=active, keyword=keyword,
                                                  from_master_data=True)

        records = self.env['request.type'].search(domain)
        report_id_name = common.generate_error_id_name(self.env.user.id)
        report_id = common.create_excel_file(records, type='request_type', report_id=report_id_name)

        if report_id:
            return True, report_id, 'Tạo file thành công'
        else:
            return False, False, 'Tạo file không thành công'

    def prepare_domain_request_type(self, domain, filter_condition=False, keyword=False, service_keyword=False, from_active=False,
                                    to_active=False, service_ids=False, key_topic=None, active=False,
                                    from_master_data=False):

        if filter_condition:
            is_fund = filter_condition.get('is_fund', None)
            _key_topic = filter_condition.get('key_topic', None)
            protected = filter_condition.get('protected', None)
            if is_fund is not None:
                domain.append(("is_fund", "=", is_fund))
            if _key_topic is not None:
                domain.append(("key_topic", "=", _key_topic))
            if protected is not None:
                domain.append(("protected", "=", protected))

            if is_fund and _key_topic:
                domain = ['|', ("is_fund", "=", is_fund), ("key_topic", "=", _key_topic)]
            if is_fund and protected:
                domain = ['|', ("is_fund", "=", is_fund), ("protected", "=", protected)]
            if _key_topic and protected:
                domain = ['|', ("key_topic", "=", _key_topic), ("protected", "=", protected)]
            if is_fund and _key_topic and protected:
                domain = ['|', '|', ("is_fund", "=", is_fund), ("key_topic", "=", _key_topic),
                          ("protected", "=", protected)]

        if keyword and type(keyword) == str:
            domain.extend(['|', ('name', 'ilike', keyword),
                           ('code', 'ilike', keyword)])
        if service_keyword:
            domain.extend(['|', ('service_ids.name', 'ilike', service_keyword),
                           ('service_ids.code', 'ilike', service_keyword)])
        if from_active:
            domain.append(("from_active", ">=", from_active))
        if to_active:
            domain.append(("to_active", "<=", to_active))
        if active == 'none':
            domain.extend(['|', ('active', '=', True),
                           ('active', '=', False)])
        elif not active:
            domain.append(("active", "=", False))

        if service_ids:
            domain.append(('service_ids', 'in', service_ids))

        if key_topic is not None:
            domain.append(('key_topic', '=', key_topic))

        if from_master_data:
            domain.append(('service_ids', 'in', self.env.user.service_ids.ids))

        return domain

    def _prepare_values_create_from_api(self, values, **kwargs):
        """code, name, services, attributes, categories, parent_id=False, from_active=False,
                                 to_active=False, description=False, is_fund=None, key_topic=None"""

        code = values.get('code', False)
        if not code:
            raise MissingError('Người dùng chưa nhập mã chủ đề!')

        name = values.get('name', False)
        if not name:
            raise MissingError('Người dùng chưa nhập tên chủ đề!')

        services = values.get('services', [])
        if not services or len(services) < 1:
            raise MissingError('Người dùng phải chọn ít nhất 1 nhóm chức năng!')

        attributes = values.get('attributes', [])
        if not attributes or len(attributes) < 1:
            raise MissingError('Người dùng phải chọn ít nhất 1 thuộc tính!')

        categories = values.get('categories', [])
        if not categories or len(categories) < 1:
            raise MissingError('Người dùng phải chọn ít nhất 1 loại công việc!')
        from_active = values.get('from_active', False)
        to_active = values.get('to_active', False)
        parent_id = values.get('parent_id', False)
        description = values.get('description', False)
        is_fund = values.get('is_fund', False)
        key_topic = values.get('key_topic', False)

        list_services = []
        list_attributes = []
        list_categories = []
        list_categ_ids = []

        search_request_type = self.env['request.type'].search(['|', ('code', '=', code), ('name', '=', name),
                                                               '|', ('active', '=', True), ('active', '=', False)],
                                                              limit=1)
        if search_request_type:
            raise ValidationError('Tên hoặc mã chủ đề đã tồn tại trong hệ thống!')

        if parent_id:
            search_parent_id = self.env['request.type'].search([('id', '=', parent_id),
                                                                '|', ('active', '=', True), ('active', '=', False)],
                                                               limit=1)
            if not search_parent_id:
                raise ValidationError('Không tìm thấy chủ đề cha trong hệ thống!')

        for service in services:
            search_service = self.env['generic.service'].search([('id', '=', service),
                                                                 '|', ('active', '=', True), ('active', '=', False)],
                                                                limit=1)
            if not search_service:
                raise ValidationError('Không tìm thấy nhóm chức năng trong hệ thống!')
            list_services.append(service)

        for attribute in attributes:
            search_attribute = self.env['bas.attribute'].search([('id', '=', attribute),
                                                                 '|', ('active', '=', True), ('active', '=', False)],
                                                                limit=1)
            if not search_attribute:
                raise ValidationError('Không tìm thấy thuộc tính trong hệ thống!')
            list_attributes.append(attribute)

        sub_stage_ids = [(6, False, self.env['request.stage'].search([('default_create', '=', True)]).ids)]
        sub_route_ids = [
            (6, False, self.env['request.stage.route'].search([('default_create', '=', True)]).ids)]

        sub_stage_line_ids = [(0, 0, {
            'sub_stage_ids': sub_stage_ids,
            'sub_route_ids': sub_route_ids,
        })]
        n = 1
        list_bas_request_type = self.env['bas.request.type'].search([]).mapped('code')
        for category in categories:
            list_bas_request_type_ids = []
            search_category = self.env['request.category'].search([('id', '=', category['categ_id']),
                                                                   '|', ('active', '=', True), ('active', '=', False)],
                                                                  limit=1)
            if not search_category:
                raise ValidationError('Không tìm thấy loại công việc trong hệ thống!')

            list_keys = category.keys()
            for rec in list_keys:
                if rec not in list_bas_request_type:
                    continue
                search_bas_request_type = self.env['bas.request.type'].search([('code', '=', rec)], limit=1)
                if category[rec]:
                    list_bas_request_type_ids.append(search_bas_request_type.id)

            list_categories.append((0, 0, {
                "name": str(n),
                "categ_ids": [(4, search_category.id)],
                "type_ids": [(6, 0, list_bas_request_type_ids)],
                "stage_ids": sub_stage_ids,
                "route_ids": sub_route_ids,
            }))
            list_categ_ids.append(search_category.id)
            n = n + 1

        vals = {
            "code": code,
            "name": name,
            "active": True,
            "from_active": from_active or date.today(),
            "to_active": to_active or '9999-12-30',
            "service_ids": [(6, 0, list_services)],
            "parent_id": parent_id if parent_id else False,
            "description": description or '',
            "is_fund": is_fund,
            "key_topic": key_topic,
            "attribute_ids": [(6, 0, list_attributes)],
            "categ_ids": [(6, 0, list_categ_ids)],
            "categ_line_ids": list_categories,
            "sub_stage_line_ids": sub_stage_line_ids
        }
        return vals

    def create_data_request_type(self, values, **kwargs):
        """

        @param values:
        @param kwargs:
        @return:
        """

        vals = self._prepare_values_create_from_api(values)
        return self.env['request.type'].create(vals)

