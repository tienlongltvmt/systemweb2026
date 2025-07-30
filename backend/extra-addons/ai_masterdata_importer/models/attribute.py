from odoo import models, fields, _, api
from odoo.tools import DEFAULT_SERVER_DATETIME_FORMAT
import xlrd
from . import common
from odoo.exceptions import MissingError, ValidationError
import json
import xlsxwriter
from io import BytesIO
from odoo.tools.misc import get_lang
from datetime import datetime


class BasAttribute(models.Model):
    _inherit = "bas.attribute"

    def _get_published_model_action(self):
        published_model_action = super(BasAttribute, self)._get_published_model_action()
        published_model_action.extend([
            'get_ordered_list_for_request_type',
            'get_list',
            'get_detail',
            'create_attribute',
            'update_attribute',
            'update_active',
            'import_bas_attribute',
            'export_bas_attribute'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(BasAttribute, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_ordered_list_for_request_type': ['ai_masterdata_importer.res_permissions_masterdata_attribute',
                                                  'sz2_servicedesk_customize.res_permissions_request_general'],
            'get_list': ['ai_masterdata_importer.res_permissions_masterdata_attribute',
                         'sz2_servicedesk_customize.res_permissions_request_general'],
            'get_detail': ['ai_masterdata_importer.res_permissions_masterdata_attribute'],
            'create_attribute': ['ai_masterdata_importer.res_permissions_masterdata_attribute'],
            'update_attribute': ['ai_masterdata_importer.res_permissions_masterdata_attribute'],
            'update_active': ['ai_masterdata_importer.res_permissions_masterdata_attribute'],
            'import_bas_attribute': ['ai_masterdata_importer.res_permissions_masterdata_attribute'],
            'export_bas_attribute': ['ai_masterdata_importer.res_permissions_masterdata_attribute'],
        })
        return published_action_permissions

    def get_domain_from_filter_conditions(self, filter_conditions=None):
        domain = []
        active = filter_conditions.get('active', None)
        keyword = filter_conditions.get('keyword', None)
        if active == True:
            domain.extend([('active', '=', True)])
        elif active == False:
            domain.extend([('active', '=', False)])
        else:
            domain.extend(['|', ('active', '=', True), ('active', '=', False)])

        if keyword:
            domain.extend(['|', ('name', 'ilike', keyword.strip()), ('code', 'ilike', keyword.strip())])
        return domain

    def get_list(self, filter_conditions=None, limit=20, page=1, sort='create_date desc'):
        domain = self.get_domain_from_filter_conditions(filter_conditions)
        offset = limit * (page - 1)
        attributes = self.search(domain, offset=offset, limit=limit, order=sort)
        total_records = self.search(domain, count=True)
        attribute_list = []
        for attr in attributes:
            attribute_list.append({
                'id': attr.id,
                'name': attr.name,
                'code': attr.code,
                'active': attr.active,
                'create_uid': {
                    'id': attr.create_uid.id,
                    'name': attr.create_uid.name,
                    'email': attr.create_uid.email,
                    'avatar': attr.create_uid.get_avatar_url(),
                },
                'create_date': attr.create_date.strftime(DEFAULT_SERVER_DATETIME_FORMAT),
            })

        return {
            'records': attribute_list,
            'total_records': total_records
        }

    def get_detail(self):
        attribute = self
        attribute_value_list = []
        for attr_value in attribute.with_context(active_test=False).line_ids:
            for rec in attr_value.attribute_value_id:
                attribute_value_list.append({
                    'id': rec.id,
                    'name': rec.name,
                    'code': rec.code,
                    'active': rec.active
                })
        return {
            'id': attribute.id,
            'name': attribute.name,
            'code': attribute.code,
            'is_fund': attribute.is_fund,
            'active': attribute.active,
            'create_uid': {
                'id': attribute.create_uid.id,
                'name': attribute.create_uid.name,
                'email': attribute.create_uid.email,
                'avatar': attribute.create_uid.get_avatar_url(),
            },
            'create_date': attribute.create_date.strftime(DEFAULT_SERVER_DATETIME_FORMAT),
            'attribute_values': attribute_value_list
        }

    def create_attribute(self, values=None):
        """

        @param values: dict
        @return:
        """
        if values is None:
            values = {}
        name = values.get('name', False)
        code = values.get('code', False)

        # is_submission_group = values.get('is_submission_group', False)
        is_fund = values.get('is_fund', False)
        # is_fund_advance = values.get('is_fund_advance', False)
        attribute_values = values.get('attribute_values', False)

        if not name:
            raise MissingError(_('Chưa nhập tên thuộc tính!'))
        if not code:
            raise MissingError(_('Chưa nhập mã thuộc tính!'))
        check_attr_code = self.env['bas.attribute'].search([('code', '=', code)])
        if check_attr_code:
            raise ValidationError(_('Mã thuộc tính đã tồn tại!'))

        line_ids = []
        # tao attribute_values
        for attr_val in attribute_values:
            rec_attr_value = self.env['bas.attribute.value'].create({
                'name': attr_val['name'],
                'code': attr_val['code'],
                'active': attr_val.get('active', True)
            })
            line_ids.append((0, False, {'attribute_value_id': rec_attr_value.id}))
        attr = self.env['bas.attribute'].create({
            'name': name,
            'code': code,
            'is_fund': is_fund,
            'line_ids': line_ids
        })
        return attr.id

    def update_attribute(self, values):
        if not values:
            raise ValueError('Không có sữ liệu chỉnh sửa thuộc tính')
        update_vals = {}
        if 'code' in values:
            # Do not change back self.id to values['id'], this function use only for one record in self
            # Please ask FE team to change api to push id in payload  directly {login, id, values}
            if self.search([('code', '=', values['code']), ('id', '!=', self.id)]).ids:
                raise ValidationError(f'Mã thuộc tính {values["code"]} đã tồn tại!')
            update_vals.update(code=values.get('code'))
        if 'name' in values:
            update_vals.update(name=values.get('name'))
        if 'active' in values:
            update_vals.update(active=values.get('active'))
        if 'is_fund' in values:
            update_vals.update(is_fund=values.get('is_fund'))

        attribute_values = values.get('attribute_values', False)

        attr_line_model = self.env['bas.attribute.line']
        attr_value_model = self.env['bas.attribute.value']

        new_lines = []
        for attr_value in attribute_values:
            attr_value_id = attr_value.get('id', False)
            if attr_value_id:
                exist_value = attr_line_model.with_context(active_test=False).search(
                    [('attribute_id', '=', self.id), ('attribute_value_id', '=', attr_value_id)]
                )
                if exist_value:
                    value_vals = {}
                    if 'name' in attr_value:
                        value_vals.update(name=attr_value.get('name'))
                    if 'code' in attr_value:
                        value_vals.update(code=attr_value.get('code'))
                    if 'active' in attr_value:
                        value_vals.update(active=attr_value.get('active'))
                    exist_value.attribute_value_id.write(value_vals)
            else:
                new_attr_value = attr_value_model.create({
                    'name': attr_value.get('name'),
                    'code': attr_value.get('code')
                })
                new_lines.append((0, 0, {'attribute_value_id': new_attr_value.id}))

        if new_lines:
            update_vals.update(line_ids=new_lines)

        return self.write(update_vals)

    def update_active(self, active):
        return self.write({'active': active})

    def import_bas_attribute(self, file=None):
        data = file.stream.read()
        if not data:
            return
        book = xlrd.open_workbook(file_contents=data)
        sheet = book.sheets()[0]
        if sheet.nrows < 3:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Nhập dữ liệu thất bại!'),
                'reason': _("Tệp không có dữ liệu!"),
                'total_records': 0,
                'legal_records': 0,
                'illegal_records': 0
            }

        if sheet.ncols < 4:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': "Lỗi định dạng tài liệu nhập!",
            }

        attribute_obj = self.env['bas.attribute']
        attribute_line_obj = self.env['bas.attribute.line']
        attribute_value_obj = self.env['bas.attribute.value']

        total_records = 0
        error_records = 0

        error_msg = []
        error_content = {}
        last_col = 0
        new_attribute_line_dict = {}

        for row in range(sheet.nrows):
            if row < 2:
                continue
            row_values = sheet.row_values(row)
            last_col = len(row_values)
            col = 0
            row_code = str(row_values[col]).strip().replace('.0', '')
            col += 1
            row_name = str(row_values[col]).strip()
            col += 1
            row_attribute_code = str(row_values[col]).strip().replace('.0', '')
            col += 1
            row_attribute_name = str(row_values[col]).strip()
            col += 1

            total_records += 1

            if not row_name:
                error_msg.append(_(f"Dòng {row + 1}: Tên thuộc tính bị trống!"))
                common.import_error(error_content, row, f"Tên thuộc tính bị trống!")

            if not row_code:
                error_msg.append(_(f"Dòng {row + 1}: Mã thuộc tính bị trống!"))
                common.import_error(error_content, row, f"Mã thuộc tính bị trống!")

            if not row_attribute_code:
                error_msg.append(_(f"Dòng {row + 1}: Mã giá trị thuộc tính bị trống!"))
                common.import_error(error_content, row, f"Mã giá trị thuộc tính bị trống!")

            if not row_attribute_name:
                error_msg.append(_(f"Dòng {row + 1}: Tên giá trị thuộc tính bị trống!"))
                common.import_error(error_content, row, f"Tên giá trị thuộc tính bị trống!")

            if not row_name or not row_code or not row_attribute_code or not row_attribute_name:
                error_records += 1
                continue

            val_attributes = {}
            exited_attribute = attribute_obj.search([('code', '=', row_code)], limit=1)
            if exited_attribute:
                if exited_attribute.name.lower().strip() != row_name.lower().strip():
                    val_attributes['name'] = row_name
                if val_attributes:
                    exited_attribute.write(val_attributes)
                attribute = exited_attribute
            else:
                val_attributes['name'] = row_name
                val_attributes['code'] = row_code
                attribute = attribute_obj.create(val_attributes)

            exited_attribute_line = attribute_line_obj.search(
                [('attribute_id', '=', attribute.id), ('attribute_value_id.code', '=', row_attribute_code)], limit=1)
            if exited_attribute_line:
                if not new_attribute_line_dict.get(exited_attribute_line.id, False):
                    error_msg.append(_(f"Dòng {row + 1}: Giá trị thuộc tính đã tồn tại!"))
                    common.import_error(error_content, row, f"Giá trị thuộc tính đã tồn tại!")
                    error_records += 1
                else:
                    error_msg.append(_("Dòng {}: Giá trị thuộc tính trùng với dòng {}!".format(row + 1, new_attribute_line_dict[exited_attribute_line.id])))
                    common.import_error(error_content, row, "Dòng {}: Giá trị thuộc tính trùng với dòng số {}!".format(row + 1, new_attribute_line_dict[exited_attribute_line.id]))
                    error_records += 1
            else:
                try:
                    value_id = attribute_value_obj.create({
                        'name': row_attribute_name,
                        'code': row_attribute_code,
                    })
                    attribute_line_id = attribute_line_obj.create({
                        'attribute_id': attribute.id,
                        'attribute_value_id': value_id.id
                    })

                    new_attribute_line_dict[attribute_line_id.id] = row + 1
                except Exception as e:
                    error_records += 1
                    error_msg.append(e.__repr__())
        if error_msg:
            self.env.cr.rollback()
            error_id_name = common.generate_error_id_name(self.env.user.id)
            error_id = common.create_error_excel(data, error_content, last_col + 1, error_id_name)
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': "Nhập dữ liệu thất bại!",
                'reason': error_msg,
                'error_id': error_id,
                'total_records': total_records,
                'legal_records': total_records - error_records,
                'illegal_records': error_records
            }
        else:
            return {
                'RESULT': _('SUCCESS'),
                'MESSAGE': _('Nhập dữ liệu thành công!'),
                'total_records': total_records,
            }

    @api.model
    def get_all_attribute(self, page, limit):
        offset = limit * (page - 1)

        attributes = self.search([], limit=limit, offset=offset)
        total_records = self.search([], count=True)
        attribute_list = []

        for attr in attributes:
            attribute_value = []

            for attr_value in attr.line_ids.mapped('attribute_value_id'):
                attribute_value.append({
                    'attribute_value_id': attr_value.id,
                    'attribute_value': attr_value.name,
                    'attribute_code': attr_value.code or '',
                    'attribute_id': attr.id,
                })

            attr_value = {
                'attribute_id': attr.id,
                'attribute': attr.name,
                'code': attr.code or '',
                'attribute_value': attribute_value,
            }

            attribute_list.append(attr_value)
        return attribute_list, total_records

    @api.model
    def get_attribute_for_undefined(self, page, limit, type_id):
        if not type_id.attribute_ids._ids:
            total_records = 0
        else:
            total_records = len(type_id.attribute_ids._ids)
        attribute_list = []
        for attr in type_id.attribute_ids.sorted(lambda x: x.code):
            attribute_value = []

            for attr_value in attr.line_ids.mapped('attribute_value_id'):
                attribute_value.append({
                    'id': attr_value.id,
                    'name': attr_value.name,
                    'code': attr_value.code or '',
                })

            attr_value = dict(attr._get_dict_values(type_id.is_fund), value_ids=attribute_value)

            attribute_list.append(attr_value)
        return attribute_list, total_records

    @api.model
    def get_attribute_for_api(self, json_value):
        type_id = json_value.get('type_id', False)
        page = json_value.get('page', 1)
        limit = json_value.get('limit', 20)
        category_id = json_value.get('category_id', False)
        type = json_value.get('type', '')
        if not self.env['ir.config_parameter'].sudo().check_limit_records_response(limit):
            return {
                "RESULT": "ERROR",
                "MESSAGE": "The limit parameter passed in exceeds the allowed number!",
                "STATUS_CODE": "05"
            }

        if not type_id:
            attribute_list, total_records = self.get_all_attribute(page, limit)

            res = {
                'RESULT': 'SUCCESS',
                'MESSAGE': '',
                'attribute': attribute_list,
                'total_records': total_records,
            }
            return res

        request_type = self.env['request.type'].search([('id', '=', type_id)])

        if not request_type:
            res = {
                'RESULT': 'ERROR',
                'MESSAGE': 'Không tìm thấy chủ đề "{}"!'.format(type_id),
            }
            return res

        if request_type.undefined:
            attribute_list, total_records = self.get_attribute_for_undefined(page, limit, request_type)

            res = {
                'RESULT': 'SUCCESS',
                'MESSAGE': '',
                'attribute': attribute_list,
                'total_records': total_records,
            }
            return res

        #   Lay du lieu trong quy tac giao viec voi chu de da chon
        generic_assign_policy = self.env['generic.assign.policy'].search([('type_id', '=', type_id)])
        generic_assign_policy_rule = generic_assign_policy.rule_ids
        generic_assign_policy_rule = generic_assign_policy_rule.filtered(lambda r: category_id in r.categ_ids.ids)
        generic_assign_policy_attr_value = generic_assign_policy_rule.mapped('attribute_value_ids').mapped(
            'attribute_value_id')

        #   Lay du lieu trong workflow voi chu de da chon
        domain_kind_lines = [('request_type_id', '=', type_id)]
        domain_kind_lines.append(('category_id.id', '=', category_id))
        kind_lines = self.env['request.kind.line'].search(domain_kind_lines)
        kind_line_attr_value = kind_lines.mapped('attribute_value_ids')

        attr_value_ids = list(set(generic_assign_policy_attr_value.ids + kind_line_attr_value.ids))

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'attribute': [],
            'total_records': 0,
        }

        #   Lay du lieu theo chi tiet chu de loc theo loai cong viec va kieu cong viec
        if category_id:
            categ_line_by_request_type = request_type.categ_line_ids.filtered(lambda r: r.categ_ids.id == category_id)
            if not categ_line_by_request_type:
                return res
            attr_value_ids_by_category = request_type.attribute_ids.line_ids.mapped('attribute_value_id.id')
            attr_value_ids = list(set(attr_value_ids) & set(attr_value_ids_by_category))
            if type:
                type_by_categ_line = categ_line_by_request_type.type_ids.mapped('code')
                if type not in type_by_categ_line:
                    attr_value_ids = []

        if not attr_value_ids:
            return res

        attr_values = self.env['bas.attribute.value'].browse(attr_value_ids)

        atrribute_dict = {}
        for attr_value in attr_values:
            # find attr for attr value
            bas_attr_lines = self.env['bas.attribute.line'].search(
                [('attribute_value_id', '=', attr_value.id), ('attribute_id', '!=', False)]
            )
            attrs = bas_attr_lines.mapped('attribute_id')
            if not attrs:
                continue

            attr = attrs[0]

            if not atrribute_dict.get(attr, False):
                atrribute_dict[attr] = []
            atrribute_dict[attr].append({
                'id': attr_value.id,
                'name': attr_value.name,
                'code': attr_value.code or '',
            })

        atrribute_list = []
        for attr in atrribute_dict.keys():
            atrribute_list.append(dict(attr._get_dict_values(request_type.is_fund), value_ids=atrribute_dict[attr]))

        res = {
            'RESULT': 'SUCCESS',
            'MESSAGE': '',
            'attribute': self.process_page_limit(atrribute_list, page, limit),
            'total_records': len(atrribute_list),
        }
        return res

    def _get_dict_values(self, **kwargs):
        return {
            'attribute_id': self.id,
            'attribute': self.name,
            'code': self.code,
            'is_required': True
        }

    def process_page_limit(self, atrribute_list, page, limit):
        start_index = limit * (page - 1)
        end_index = start_index + limit

        return atrribute_list[start_index:end_index]

    @api.model
    def get_ordered_list_for_request_type(self, type_id, keyword=None, limit=100, page=1, sort='code'):
        """
            API list for request_type update form
        """
        request_type = self.env['request.type'].with_context(active_test=False).search([('id', '=', type_id)])

        if not request_type:
            raise MissingError(f'Chủ đề với ID {type_id} không tồn tại trong hệ thống!')

        common_domain = []
        if keyword:
            common_domain.extend(['|', ('name', 'ilike', keyword), ('code', 'ilike', keyword)])

        checked_records = self.env['bas.attribute'].search(
            [('id', 'in', request_type.attribute_ids.ids)] + common_domain,
            limit=limit, order=sort, offset=(page - 1) * limit
        )
        checked_records_count = self.env['bas.attribute'].search_count(
            [('id', 'in', request_type.attribute_ids.ids)] + common_domain
        )

        unchecked_limit = limit - len(checked_records.ids)
        unchecked_offset = max(0, (page - 1) * limit - checked_records_count)
        unchecked_records = self.env['bas.attribute'].search(
            [('id', 'not in', request_type.attribute_ids.ids)] + common_domain,
            limit=unchecked_limit, order=sort, offset=unchecked_offset
        )

        unchecked_records_count = self.env['bas.attribute'].search_count(
            [('id', 'not in', request_type.attribute_ids.ids)] + common_domain
        )
        attributes = checked_records + unchecked_records
        # data = []
        # for attr in attributes:
        #
        #
        # ids_checked = request_type.attribute_ids.ids
        # attributes_checked = [r for r in all_attributes if r.id in ids_checked]
        # attributes_unchecked = [r for r in all_attributes if r.id not in ids_checked]
        # all_attributes_ordered = attributes_checked + attributes_unchecked
        # if limit <= 0:
        #     attributes_in_range = all_attributes_ordered
        # else:
        #     attributes_in_range = self.process_page_limit(all_attributes_ordered, page, limit)

        return {
            'records': self.__formatted_attribute_list_map(attributes),
            'total_record': checked_records_count + unchecked_records_count,
        }

    def __formatted_attribute_list_map(self, attributes):
        return [self.__formatted_attribute_map(attr) for attr in attributes]

    @staticmethod
    def __formatted_attribute_map(attribute):
        attribute_values = []
        for attr_value in attribute.line_ids.mapped('attribute_value_id'):
            attribute_values.append({
                'attribute_value_id': attr_value.id,
                'attribute_value': attr_value.name,
                'attribute_code': attr_value.code or '',
                'attribute_id': attribute.id,
            })
        return {
            'attribute_id': attribute.id,
            'attribute': attribute.name,
            'code': attribute.code or '',
            'attribute_value': attribute_values,
        }

    # for export
    def build_data_bas_attribute_for_excel(self, filter_condition=None):
        utils = self.env['request.utils']
        domain = self.get_domain_from_filter_conditions(filter_condition)
        attributes = self.search(domain)
        result = []
        for attribute in attributes:
            for line in attribute.line_ids.sorted(lambda x: x.attribute_value_id.code):
                result.append({
                    'name': line.attribute_id.name,
                    'code': line.attribute_id.code,
                    'active': line.attribute_id.active,
                    'is_fund': line.attribute_id.is_fund,
                    'attribute_value_code': line.attribute_value_code,
                    'attribute_value_name': line.attribute_value_id.name,
                    'create_uid': line.attribute_id.create_uid.name,
                    'create_date': utils.change_utc_to_local_datetime(line.attribute_id.create_date, '%Y-%m-%d %H:%M'),
                })
        return result

    def _create_bas_attribute_file(self, data, sheet, style_dict):
        sheet.fit_to_pages(1, 0)
        sheet.set_column(0, 0, 20)
        sheet.set_column(1, 1, 20)
        sheet.set_column(2, 2, 25)
        sheet.set_column(3, 3, 25)
        sheet.set_column(4, 4, 30)
        sheet.set_column(5, 5, 20)
        sheet.set_column(6, 6, 25)
        sheet.set_column(7, 7, 25)

        row_pos = 2
        sheet.set_row(row_pos - 1, 40)
        header = u'DANH SÁCH THUỘC TÍNH'
        sheet.merge_range('A{row_pos}:H{row_pos}'.format(row_pos=row_pos), header,
                          style_dict['eighteen_normal_header_center'])

        row_pos += 2
        sheet.write('A{row_pos}'.format(row_pos=row_pos), u'Mã thuộc tính', style_dict['table_header_center'])
        sheet.write('B{row_pos}'.format(row_pos=row_pos), u'Tên thuộc tính', style_dict['table_header_center'])
        sheet.write('C{row_pos}'.format(row_pos=row_pos), u'Dành cho giá trị ngân sách',
                    style_dict['table_header_center'])
        sheet.write('D{row_pos}'.format(row_pos=row_pos), u'Mã giá trị thuộc tính',
                    style_dict['table_header_center'])
        sheet.write('E{row_pos}'.format(row_pos=row_pos), u'Tên giá trị thuộc tính',
                    style_dict['table_header_center'])
        sheet.write('F{row_pos}'.format(row_pos=row_pos), u'Trạng thái', style_dict['table_header_center'])
        sheet.write('G{row_pos}'.format(row_pos=row_pos), u'Người tạo', style_dict['table_header_center'])
        sheet.write('H{row_pos}'.format(row_pos=row_pos), u'Ngày tạo', style_dict['table_header_center'])
        row_pos += 1

        for item in data:
            sheet.write('A{row_pos}'.format(row_pos=row_pos), item.get('code', ''),
                        style_dict['table_normal_left'])
            sheet.write('B{row_pos}'.format(row_pos=row_pos), item.get('name', ''),
                        style_dict['table_normal_left'])
            is_fund = ''
            if item.get('is_fund', False):
                is_fund = 'x'
            sheet.write('C{row_pos}'.format(row_pos=row_pos), is_fund,
                        style_dict['table_normal_left'])
            sheet.write('D{row_pos}'.format(row_pos=row_pos), item.get('attribute_value_code', ''),
                        style_dict['table_normal_left'])
            sheet.write('E{row_pos}'.format(row_pos=row_pos), item.get('attribute_value_name', ''),
                        style_dict['table_normal_left'])
            active = 'Hết hiệu lực'
            if item.get('active', False):
                active = 'Hiệu lực'
            sheet.write('F{row_pos}'.format(row_pos=row_pos), active,
                        style_dict['table_normal_left'])
            sheet.write('G{row_pos}'.format(row_pos=row_pos), item.get('create_uid', ''),
                        style_dict['table_normal_left'])
            sheet.write('H{row_pos}'.format(row_pos=row_pos), item.get('create_date', ''),
                        style_dict['table_normal_left'])
            row_pos += 1

    def _create_export_excel_file(self, data):
        file = BytesIO()
        workbook = xlsxwriter.Workbook(file)
        sheet = workbook.add_worksheet()
        style_dict = self.env['request.utils'].get_cell_format(workbook)
        self._create_bas_attribute_file(data, sheet, style_dict)
        workbook.close()
        file.seek(0)
        return file

    def export_bas_attribute(self, **kwargs):
        filter_condition = json.loads(kwargs.get('params', '{}')).get('filter_conditions', {})
        if not isinstance(filter_condition, dict):
            filter_condition = json.loads(filter_condition)
            if not isinstance(filter_condition, dict):
                filter_condition = {}
        data = self.build_data_bas_attribute_for_excel(filter_condition)
        file = self._create_export_excel_file(data)
        file_name = "Danh sách thuộc tính.xlsx"
        return file.read(), file_name
