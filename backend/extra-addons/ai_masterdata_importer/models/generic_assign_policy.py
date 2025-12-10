# Created by trananhdung on 26/11/2021
# -*- coding: utf-8 -*-

import base64
import io
import xlrd
# from odoo.addons.ai_common_api.models.base import has_authorize

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError
from odoo.osv import expression
from odoo.tools.misc import get_lang
from . import common
import itertools
import json


class GenericAssignPolicyRule(models.Model):
    _inherit = 'generic.assign.policy.rule'

    def _get_published_model_action(self):
        published_model_action = super(GenericAssignPolicyRule, self)._get_published_model_action()
        published_model_action.extend([
            'create_assignment_rule',
            'get_detail',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(GenericAssignPolicyRule, self)._get_model_action_permissions()
        published_action_permissions.update({
            'create_assignment_rule': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
            'get_detail': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
        })
        return published_action_permissions

    def get_detail(self):
        lang = get_lang(self.env)
        create_date = lang.get_format_datetime_for_api(self.create_date,
                                                       type='datetime_format')
        active_from = lang.get_format_datetime_for_api(
            self.active_from, type='date_format') if self.active_from else False
        active_to = lang.get_format_datetime_for_api(
            self.active_to, type='date_format') if self.active_to else False
        categ = self.categ_ids[:1]
        data = {
            'id': self.id,
            'active': self.active,
            'request_type': {
                'id': self.policy_id.type_id.id,
                'code': self.policy_id.type_id.code,
                'name': self.policy_id.type_id.name,
            },
            'request_category': {
                'id': categ.id,
                'code': categ.code,
                'name': categ.name
            },
            'counter_unit': {
                'id': self.counter_unit_id.id or 0,
                'name': self.counter_unit_id.name or '',
                'code': self.counter_unit_id.code or ''
            },
            "performance_standard": self.performance_standard,
            'department': {
                'id': self.department_id.id,
                'code': self.department_id.code,
                'name': self.department_id.name,
            },
            'attributes': [{
                'id': att.attribute_value_id.id,
                'attr_code': att.attribute_id.code,
                'attr_name': att.attribute_id.name,
                'attr_value_code': att.attribute_value_id.code,
                'attr_value_name': att.attribute_value_id.name
            } for att in self.attribute_value_ids],
            'assignment_code': {
                'id': self.assignment_code_id.id,
                'code': self.assignment_code_id.code,
                'employee_code': self.assignment_code_id.employee_code,
                'employee_name': self.assignment_code_id.employee_name,
                'employee_email': self.assignment_code_id.employee_mail,
                'position': {
                    'id': self.assignment_code_id.employee_position_id.job_id.id or 0,
                    'name': self.assignment_code_id.employee_position_id.job_id.name or '',
                    'code': self.assignment_code_id.employee_position_id.job_id.code or '',
                },
            },
            'sla_normal': self.sla_normal,
            'sla_emergency': self.sla_emergency,
            "create_uid": {
                "id": self.create_uid.id,
                "name": self.create_uid.name
            },
            "create_date": create_date,
            "active_from": active_from,
            "active_to": active_to,
            "admin": self.admin
        }
        return data

    def create_assignment_rule(self, values=None):
        if not 'type_id' in values:
            raise MissingError('Chọn CNNV')
        if not 'category_id' in values:
            raise MissingError('Chọn loại công việc')
        if not 'department_id' in values:
            raise MissingError('Chọn đơn vị')
        if not 'assignment_code_id' in values:
            raise MissingError('Chọn mã giao việc')
        if not 'sla_normal' in values:
            raise MissingError('Nhập SLA thường')
        if not 'sla_emergency' in values:
            raise MissingError('Nhập SLA khẩn')
        if not (isinstance(values['sla_normal'], int) or (isinstance(values['sla_normal'], float)) and values[
            'sla_normal'] > 0):
            raise ValidationError('SLA thường phải là giá trị số và phải lớn hơn 0!')
        if not (isinstance(values['sla_emergency'], int) or isinstance(values['sla_emergency'], float) and values[
            'sla_emergency'] > 0):
            raise ValidationError('SLA khẩn phải là giá trị số và phải lớn hơn 0!')
        if values['sla_emergency'] > values['sla_normal']:
            raise ValidationError('SLA thường phải lớn hơn SLA khẩn')
        request_type = self.env['request.type'].search([('id', '=', values['type_id'])])
        hr_department = self.env['hr.department'].search([('id', '=', values['department_id'])])
        for category_id in values['category_id']:
            if not self.env['request.category'].search([('id', '=', category_id)]):
                raise MissingError(f" Không tìm thấy loại công việc với ID {values['category_id']} trong hệ thống!")
        assignment_rule_code = self.env['assignment.rule.code'].search([('id', '=', values['assignment_code_id'])])
        if not request_type:
            raise MissingError(f"Không tìm thấy CNNV với ID {values['type_id']} trong hệ thống!")
        if not hr_department:
            raise MissingError(f" Không tìm thấy phòng ban với ID {values['department_id']} trong hệ thống!")
        if not assignment_rule_code:
            raise MissingError(f" Không tìm thấy mã giao việc với ID {values['assignment_code_id']} trong hệ thống!")
        assignment_rule = []
        attr_values = []
        if 'attribute_ids' in values and 'attribute_value_ids' in values:
            attribute_line = self.env['bas.attribute.line'].search(
                [('attribute_value_id', 'in', values['attribute_value_ids']),
                 ('attribute_id', 'in', values['attribute_ids'])])
            attr_values = attribute_line.ids
        assign_policy = self.env['generic.assign.policy'].search([('type_id', '=', values['type_id'])], limit=1)
        if not assign_policy.id:
            assign_policy = self.env['generic.assign.policy'].create(
                self.env['generic.assign.policy']._prepare_assign_policy_vals(request_type))
        assign_code_name = self.env['assignment.rule.code'].search([('id', '=', values['assignment_code_id'])])
        assignment_rule.append({
            'name': assign_code_name.code,
            'policy_id': assign_policy.id,
            'type_id': values['type_id'],
            'categ_ids': values['category_id'],
            'assignment_code_id': values['assignment_code_id'],
            'department_id': values['department_id'],
            'sla_normal': values['sla_normal'],
            'sla_emergency': values['sla_emergency'],
            'performance_standard': values['performance_standard'],
            'counter_unit_id': values['counter_unit_id'],
            'attribute_value_ids': attr_values if attr_values else False,
            'admin': values['admin']
        })
        a_r = self.create(assignment_rule)
        check_assignment_rule = self.search([
            ('id', '!=', a_r.id),
            ('type_id', '=', a_r.type_id.id),
            ('categ_ids', '=', a_r.categ_ids.ids),
            ('department_id', '=', a_r.department_id.id)
        ])

        new_attr_by_id = {}
        configured_attrs_new = set()
        for attr_val in a_r.attribute_value_ids:
            attr_id = attr_val.attribute_id.id
            configured_attrs_new.add(attr_id)
            if attr_id not in new_attr_by_id:
                new_attr_by_id[attr_id] = set()
            new_attr_by_id[attr_id].add(attr_val.id)

        for check in check_assignment_rule:
            check_attr_by_id = {}
            configured_attrs_check = set()
            for attr_val in check.attribute_value_ids:
                attr_id = attr_val.attribute_id.id
                configured_attrs_check.add(attr_id)
                if attr_id not in check_attr_by_id:
                    check_attr_by_id[attr_id] = set()
                check_attr_by_id[attr_id].add(attr_val.id)

            conflict = True

            common_configured_attrs = configured_attrs_new & configured_attrs_check
            for attr_id in common_configured_attrs:
                if not (new_attr_by_id[attr_id] & check_attr_by_id[attr_id]):
                    conflict = False
                    break

            if conflict:
                conflict_info = []
                conflict_info.append("Mã: {}".format(check.name))

                if check.policy_id.type_id:
                    conflict_info.append("CNNV: {}".format(check.policy_id.type_id.name))

                if check.categ_ids:
                    categ_names = [categ.name for categ in check.categ_ids]
                    conflict_info.append("Loại công việc: {}".format(', '.join(categ_names)))

                if check.department_id:
                    conflict_info.append("Phòng ban: {}".format(check.department_id.name))

                if check.assignment_code_id:
                    conflict_info.append("Mã giao việc: {}".format(check.assignment_code_id.code))

                if check.attribute_value_ids:
                    attr_info = []
                    for attr_val in check.attribute_value_ids:
                        attr_info.append("{}: {}".format(attr_val.attribute_id.name, attr_val.attribute_value_id.name))
                    conflict_info.append("Thuộc tính: {}".format(', '.join(attr_info)))

                conflict_detail = "\n".join(conflict_info)
                self.env.cr.rollback()
                raise ValidationError(f"Quy tắc giao việc đã tồn tại!\nQuy tắc xung đột:\n{conflict_detail}")
        return a_r.id

    def prepare_active_inactive(self, vals):
        if 'active_to' in vals.keys() and 'active' in vals.keys():
            if vals['active']:
                if self.active:
                    vals.pop('active_to', None)
            else:
                if not self.active:
                    vals.pop('active_to', None)


class GenericAssignPolicy(models.Model):
    _inherit = 'generic.assign.policy'

    file_name = fields.Binary()  # Using for testing in backend Odoo

    def _get_model_action_permissions(self):
        published_action_permissions = super(GenericAssignPolicy, self)._get_model_action_permissions()
        published_action_permissions.update({
            'import_master_data': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
            'update_assignment_rule': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
            'delete_assignment_rule': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
            'export_generic_assign_policy': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
            'list_assignment_rule': ['ai_masterdata_importer.res_permissions_masterdata_assignment_rule'],
        })
        return published_action_permissions

    def _check_exists_admin_rule_for_department(self, admin, department_obj):
        """
        Check AR already exists in the department.
        :param admin:
        :param department_obj:
        :return:
        """
        if not admin:
            return False

        existed_admin_rule = self.env['generic.assign.policy.rule'].search([('admin', '=', True),
                                                                            ('department_id', '=', department_obj.id)])

        return bool(existed_admin_rule)

    def _prepare_assign_policy_rule_vals(self, request_categ_obj, attributes, assignment_code_obj, department_obj, n, a,
                                         admin, active, counter_unit_id=False, performance_standard=0):
        """
        Prepare assignment rule line values
        """
        self.ensure_one()
        return {
            'policy_id': self.id,
            'name': assignment_code_obj.code,
            'categ_ids': [(4, request_categ_obj.id)],
            'attribute_value_ids': [(6, False, attributes)],
            'assignment_code_id': assignment_code_obj.id,
            'department_id': department_obj.id,  # TODO: Check if department need to get from file
            'sla_normal': n,
            'sla_emergency': a,
            'admin': admin,
            'active': active,
            'counter_unit_id': counter_unit_id,
            'performance_standard': performance_standard,
        }

    def _prepare_assign_policy_vals(self, request_type):
        """
        Prepare assignment rule values
        """
        model_request_request = self.env['ir.model'].search([('model', '=', 'request.request')], limit=1)
        if not model_request_request:
            raise ValidationError(_('Can not find model request.request in system!'))
        return {
            'name': f'[{request_type.code}] {request_type.name}',
            'type_id': request_type.id,
            'model_id': model_request_request.id,
        }

    @api.model
    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def import_data_generic_assign_policy(self, file_contents=None):
        """

        @param file_contents: binary string
        """
        error_msg = []
        error_content = {}

        if file_contents is None:
            b64data = self.file_name
            file_contents = io.BytesIO(base64.b64decode(b64data))
        wb = xlrd.open_workbook(file_contents=file_contents)
        sheet = wb.sheet_by_index(0)
        if sheet.nrows <= 3:
            return {
                'RESULT': _('ERROR'),
                'MESSAGE': _('Import thất bại!'),
                'reason': _("Tệp không có dữ liệu!"),
                'total_records': 0,
                'legal_records': 0,
                'illegal_records': 0
            }

        assignment_code_model = self.env['assignment.rule.code']  # ma quy tac giao viec
        request_type_model = self.env['request.type']  # chu de
        request_categ_model = self.env['request.category']  # loai cong viec
        department_model = self.env['hr.department']  # phong ban
        counter_unit_model = self.env['request.artifact.counter.unit']  # mã đơn vị tính

        attribute_rage = []
        create_dict = {}
        existed_rule_ids = []
        true_data_row = {}

        #   Kiem tra du lieu
        for row in range(sheet.nrows):
            info_row = ""

            if row == 1:
                for col in range(sheet.ncols):
                    if sheet.cell_value(row, col) == 'Thuộc tính' or (
                            len(attribute_rage) > 0 and sheet.cell_value(row, col) == ''):
                        attribute_name = sheet.cell_value(2, col)
                        # Convert to string, handling float/int values from Excel
                        if isinstance(attribute_name, float) and attribute_name.is_integer():
                            attribute_name = str(int(attribute_name))
                        else:
                            attribute_name = str(attribute_name) if attribute_name else ''
                        attribute_code = attribute_name.replace(' ', '').split('-')[0].split('–')[0]
                        attribute_rage.append((col, attribute_code))

            if row < 4:
                continue

            # Check request type - Chu de
            request_type_code = sheet.cell_value(row, 1)
            if not request_type_code:
                error_msg.append(_(f'Dòng {row + 1}: Mã CNNV bị trống!'))
                common.import_error(error_content, row, _("Mã CNNV bị trống!"))
                continue
            request_type_obj = request_type_model.search(
                [('code', '=', request_type_code), '|', ('active', '=', False), ('active', '=', True)], limit=1)
            if not request_type_obj:
                error_msg.append(_(f'Dòng {row + 1}: Không tìm thấy CNNV mã {request_type_code}!'))
                common.import_error(error_content, row, _(f"Không tìm thấy CNNV mã {request_type_code}!"))
                continue
            else:
                if not request_type_obj.active:
                    error_msg.append(_(f'Dòng {row + 1}: CNNV {request_type_code} đã hết hiệu lực!'))
                    common.import_error(error_content, row, _(f"CNNV {request_type_code} đã hết hiệu lực!"))
                    continue
            info_row += str(request_type_code) + str('/')

            # Check request category - Loai cong viec
            request_categ_code = sheet.cell_value(row, 3)
            if not request_categ_code:
                error_msg.append(_(f'Dòng {row + 1}: Mã loại công việc bị trống!'))
                common.import_error(error_content, row, _("Mã loại công việc bị trống!"))
                continue
            if isinstance(request_categ_code, (int, float)):
                request_categ_code = str(int(request_categ_code))
            request_categ_obj = request_categ_model.search([('code', '=', request_categ_code)], limit=1)
            if not request_categ_obj:
                error_msg.append(_(f'Dòng {row + 1}: Không tìm thấy loại công việc mã {request_categ_code}!'))
                common.import_error(error_content, row, _(f"Không tìm thấy loại công việc mã {request_categ_code}!"))
                continue
            info_row += str(request_categ_code) + str('/')

            #   Check loai cong viec dung voi chu de da duoc thiet lap trong he thong
            if request_type_obj and request_categ_obj:
                if request_categ_obj[0].id not in request_type_obj[0].categ_ids.ids:
                    error_msg.append(
                        _(f'Dòng {row + 1}: CNNV mã {request_type_code} không chứa loại công việc mã {request_categ_code}!'))
                    common.import_error(error_content, row,
                                        _(f"CNNV mã {request_type_code} không chứa loại công việc mã {request_categ_code}!"))
                    continue

            # Check attribute - Kiem tra thuoc tinh, gia tri thuoc tinh
            arr_attributes = []
            attributes = self.env['bas.attribute.line']
            if request_type_obj:
                for col, attr_code in attribute_rage:
                    attr_value = sheet.cell_value(row, col)
                    if attr_value:
                        #   Import nhiều giá trị thuộc tính (phân cách nhau bằng dấu ",")
                        bas_attribute = self.env['bas.attribute'].search([('code', '=', attr_code)], limit=1)
                        # Convert to string, handling float/int values from Excel
                        if isinstance(attr_value, float) and attr_value.is_integer():
                            attr_value = str(int(attr_value))
                        else:
                            attr_value = str(attr_value) if attr_value else ''
                        arr_attr_value_code = attr_value.replace(' ', '').split(',')
                        attrs = []
                        for attr_value_code in arr_attr_value_code:
                            if bas_attribute.id in request_type_obj.attribute_ids.ids:
                                attr = attributes.search([('attribute_id.code', '=', attr_code),
                                                          ('attribute_value_id.code', '=', attr_value_code)], limit=1)
                                if not attr:
                                    error_msg.append(
                                        _(f'Dòng {row + 1}: Giá trị thuộc tính {attr_value_code} không tồn tại!'))
                                    common.import_error(error_content, row,
                                                        _(f"Giá trị thuộc tính  {attr_value_code} không tồn tại!"))
                                    break
                                attrs.append(attr)
                            else:
                                if attr_code:
                                    error_msg.append(
                                        _(f'Dòng {row + 1}: Thuộc tính {attr_code} không thuộc CNNV {request_type_obj.code}!'))
                                    common.import_error(error_content, row,
                                                        _(f"Thuộc tính [{attr_code}] không thuộc CNNV {request_type_obj.code}!"))
                                    break
                                else:
                                    if not attr_code:
                                        error_msg.append(_(f'Cột {col + 1}: Mã thuộc tính bị trống!'))
                                        break
                            info_row += str(attr_value_code) + str('/')
                        arr_attributes.append(attrs)
                        if error_msg:
                            break

            # Lấy tổ hợp các thuộc tính
            combination_attributes = self.env['generic.assign.policy'].set_combination_attributes(arr_attributes)

            # Check department code - Phong ban
            department_code = sheet.cell_value(row, 5 + len(attribute_rage))
            if isinstance(department_code, (int, float)):
                department_code = str(int(department_code))
            if not department_code:
                error_msg.append(_(f'Dòng {row + 1}: Mã phòng ban bị trống!'))
                common.import_error(error_content, row, _("Mã phòng ban bị trống!"))
                continue
            else:
                department_obj = department_model.search([('code', '=', department_code)], limit=1)
                if not department_obj:
                    error_msg.append(_(f'Dòng {row + 1}: Không tìm thấy mã phòng ban {department_code}!'))
                    common.import_error(error_content, row, _(f"Không tìm thấy mã phòng ban {department_code}!"))
                    continue
            info_row += str(department_code) + str('/')

            # Check assignment code
            assignment_code = sheet.cell_value(row, 7 + len(attribute_rage))
            if isinstance(assignment_code, (int, float)):
                assignment_code = str(int(assignment_code))
            if assignment_code:
                assignment_code_obj = assignment_code_model.search([('code', '=', assignment_code)], limit=1)
                if not assignment_code_obj:
                    error_msg.append(_(f'Dòng {row + 1}: Không tìm thấy mã giao việc {assignment_code}!'))
                    common.import_error(error_content, row, _(f"Không tìm thấy mã giao việc {assignment_code}!"))
                    continue
            else:
                error_msg.append(_(f'Dòng {row + 1}: Mã giao việc bị trống!'))
                common.import_error(error_content, row, _("Mã giao việc bị trống!"))
                continue

            # Check SLA - SLA khan & SLA thuong
            n_sla = sheet.cell_value(row, 8 + len(attribute_rage))
            performance_standard = sheet.cell_value(row, 9 + len(attribute_rage))
            if not isinstance(performance_standard, (int, float)):
                error_msg.append(
                    _(f'Dòng {row + 1}: Giá trị Định mức hiệu suất không hợp lệ!'))
                common.import_error(error_content, row,
                                    _('Giá trị Định mức hiệu suất không hợp lệ!'))
                continue
            e_sla = 0.1

            if not n_sla and n_sla != 0:
                error_msg.append(_(f'Dòng {row + 1}: Định mức thời hạn bị trống!'))
                common.import_error(error_content, row, _('Định mức thời hạn bị trống!'))
                continue
            else:
                if not isinstance(n_sla, (int, float)):
                    error_msg.append(_(f'Dòng {row + 1}: Giá trị Định mức thời hạn không hợp lệ!'))
                    common.import_error(error_content, row, _('Giá trị Định mức thời hạn không hợp lệ!'))
                    continue
                if n_sla < 0:
                    error_msg.append(_(f'Dòng {row + 1}: Định mức thời hạn phải lớn hơn hoặc bằng 0!'))
                    common.import_error(error_content, row, _('Định mức thời hạn phải lớn hơn hoặc bằng 0!'))
                    continue

            if not e_sla and e_sla != 0:
                error_msg.append(_(f'Dòng {row + 1}: SLA khẩn bị trống!'))
                common.import_error(error_content, row, _('SLA khẩn bị trống!'))
                continue
            else:
                if not isinstance(e_sla, (int, float)):
                    error_msg.append(_(f'Dòng {row + 1}: Giá trị SLA khẩn không hợp lệ!'))
                    common.import_error(error_content, row, _('Giá trị SLA khẩn không hợp lệ!'))
                    continue
                if e_sla < 0:
                    error_msg.append(_(f'Dòng {row + 1}: SLA khẩn phải lớn hơn hoặc bằng 0!'))
                    common.import_error(error_content, row, _('SLA khẩn phải lớn hơn hoặc bằng 0!'))
                    continue

            if n_sla < e_sla:
                error_msg.append(_(f'Dòng {row + 1}: Định mức thời hạn phải lớn hơn SLA khẩn!'))
                common.import_error(error_content, row, _('Định mức thời hạn phải lớn hơn SLA khẩn!'))
                continue

            # Check Active
            active = str(sheet.cell_value(row, 11 + len(attribute_rage)))
            if active in ('1.0', '1'):
                active = True
            elif active in ('0.0', '0'):
                active = False
            else:
                error_msg.append(_(f'Dòng {row + 1}: Giá trị hiệu lực không hợp lệ!'))
                common.import_error(error_content, row, _('Giá trị hiệu lực không hợp lệ!'))
                continue

            # Check Admin
            admin = str(sheet.cell_value(row, 10 + len(attribute_rage))) or False
            if admin:
                if admin in ('x', 'X', '1.0', '1'):
                    admin = True
                    info_row += str(admin)
                else:
                    error_msg.append(_(f'Dòng {row + 1}: Giá trị Admin không hợp lệ!'))
                    common.import_error(error_content, row, _('Giá trị Admin không hợp lệ!'))
                    continue
            else:
                info_row += str(admin)

            # Check duplicate row
            if str(info_row) in true_data_row:
                mess = _(f'Dòng {row + 1}: Quy tắc giao việc bị trùng với dòng {true_data_row[str(info_row)]}')
                error_msg.append(mess)
                common.import_error(error_content, row, mess)
            else:
                true_data_row.update({
                    str(info_row): row + 1
                })

            # Check trung quy tac giao viec sau de uu tien loi trung dong hon
            # Khi nao thay doi logic ham _constraint_unique_assignment_rule() thi sua ca doan duoi day
            if admin:
                # Check assignment rule when admin = true
                existed_admin_rule =  self.env['generic.assign.policy.rule'].search([('admin', '=', True),
                                                  ('department_id', '=', department_obj.id)
                                                  ], limit=1)
                if existed_admin_rule:
                    mess = _(
                        f'Quy tắc giao việc Admin cho phòng ban [{department_obj.code}]-{department_obj.name} đã tồn tại!')
                    error_msg.append(mess)
                    common.import_error(error_content, row, mess)
                    continue
            else:
                # Check assignment rule when admin = false
                compare = lambda x, y: set(x) == set(y)
                for a in combination_attributes:
                    attr_ids = []
                    for i in a:
                        attr_ids.append(i.id)
                    rule_ids = self.env['generic.assign.policy.rule'].search(
                        [('type_id', '=', request_type_obj.id), ('admin', '=', False),
                         ('department_id', '=', department_obj.id)]).filtered(
                        lambda l: compare(request_categ_obj.ids, l.categ_ids.ids) and compare(attr_ids,
                                                                                              l.attribute_value_ids.ids))
                    if rule_ids:
                        mess = _(f"Dòng {row + 1}: Quy tắc giao việc đã tồn tại!")
                        error_msg.append(mess)
                        common.import_error(error_content, row, mess)
                        break

        # Return if wrong data import
        last_col = 13 + len(attribute_rage)
        if error_msg:
            error_id_name = common.generate_error_id_name(self.env.user.id)
            error_id = common.create_error_excel(file_contents, error_content, last_col, error_id_name)
            return {
                'RESULT': 'ERROR',
                'MESSAGE': error_msg,
                'error_id': error_id,
                'total_records': sheet.nrows - 4,
                'legal_records': sheet.nrows - 4 - len(error_content),
            }

        #   Tao moi du lieu
        for row in range(sheet.nrows):

            if row < 4:
                continue

            # Get request type
            request_type_code = sheet.cell_value(row, 1)
            request_type_obj = request_type_model.search(
                    [('code', '=', request_type_code), '|', ('active', '=', False), ('active', '=', True)], limit=1)

            # Get request category
            request_categ_code = sheet.cell_value(row, 3)
            request_categ_obj = request_categ_model.search([('code', '=', request_categ_code)], limit=1)

            # Get attribute
            arr_attributes = []
            attributes = self.env['bas.attribute.line']
            if request_type_obj:
                for col, attr_code in attribute_rage:
                    attr_value = sheet.cell_value(row, col)
                    if attr_value:
                        bas_attribute = self.env['bas.attribute'].search([('code', '=', attr_code)], limit=1)
                        # Convert to string, handling float/int values from Excel
                        if isinstance(attr_value, float) and attr_value.is_integer():
                            attr_value = str(int(attr_value))
                        else:
                            attr_value = str(attr_value) if attr_value else ''
                        arr_attr_value_code = attr_value.replace(' ', '').split(',')
                        attrs = []
                        for attr_value_code in arr_attr_value_code:
                            if bas_attribute.id in request_type_obj.attribute_ids.ids:
                                attr = attributes.search([('attribute_id.code', '=', attr_code),
                                                          ('attribute_value_id.code', '=', attr_value_code)],
                                                         limit=1)
                                attrs.append(attr)
                        arr_attributes.append(attrs)

            # Lấy tổ hợp các thuộc tính
            combination_attributes = self.env['generic.assign.policy'].set_combination_attributes(arr_attributes)

            # Get department code
            department_code = sheet.cell_value(row, 5 + len(attribute_rage))
            if isinstance(department_code, (int, float)):
                department_code = str(int(department_code))
            department_obj = department_model.search([('code', '=', department_code)], limit=1)

            # Get assignment code
            assignment_code = sheet.cell_value(row, 7 + len(attribute_rage))
            if isinstance(assignment_code, (int, float)):
                assignment_code = str(int(assignment_code))
            assignment_code_obj = assignment_code_model.search([('code', '=', assignment_code)], limit=1)

            #   Get SLA - SLA khan & SLA thuong
            n_sla = sheet.cell_value(row, 8 + len(attribute_rage)) # Định mức thời hạn
            performance_standard = sheet.cell_value(row, 9 + len(attribute_rage)) # Định mức hiệu suất
            e_sla = 1 # SLA khẩn => bỏ, ko dùng

            # Get info Admin
            admin = str(sheet.cell_value(row, 10 + len(attribute_rage))) or False
            if admin in ('x', 'X', '1.0', '1'):
                admin = True

            # Get info active
            active = str(sheet.cell_value(row, 11 + len(attribute_rage)))
            counter_unit_code = str(sheet.cell_value(row, 12 + len(attribute_rage))) # Mã đơn vị tính
            counter_unit_id = False
            if counter_unit_code:
                counter_unit = counter_unit_model.search([('code', '=', counter_unit_code)], limit=1)
                if counter_unit:
                    counter_unit_id = counter_unit.id
            if active in ('1.0', '1'):
                active = True
            elif active in ('0.0', '0'):
                active = False

            # Check assignment rule
            assign_policy = self.env['generic.assign.policy']
            if request_type_obj and assignment_code_obj and department_obj:
                assign_policy = self.search([('type_id', '=', request_type_obj.id)], limit=1)
                if not assign_policy.id:
                    assign_policy = self.env['generic.assign.policy'].create(
                        self.env['generic.assign.policy']._prepare_assign_policy_vals(request_type_obj))

            # Tao moi chi tiet quy tac giao viec
            existed_rule_ids.clear()
            ctx = self.env.context.copy()
            ctx.update(existed_rule_ids=existed_rule_ids)
            try:
                if assignment_code_obj and department_obj and request_categ_obj:
                    assignment_model = self.env['generic.assign.policy.rule'].with_context(ctx)
                    if not combination_attributes:
                        attr_ids = []
                        assiment_obj = assignment_model.create(
                            assign_policy._prepare_assign_policy_rule_vals(
                                request_categ_obj, attr_ids, assignment_code_obj, department_obj, n_sla, e_sla, admin,
                                active, counter_unit_id, performance_standard
                            )
                        )
                        create_dict[assiment_obj.id] = str(row + 1)
                    else:
                        for a in combination_attributes:
                            attr_ids = []
                            for i in a:
                                attr_ids.append(i.id)
                            assiment_obj = assignment_model.create(
                                assign_policy._prepare_assign_policy_rule_vals(request_categ_obj, attr_ids,
                                                                               assignment_code_obj, department_obj,
                                                                               n_sla, e_sla, admin, active, counter_unit_id, performance_standard)
                            )
                            create_dict[assiment_obj.id] = str(row + 1)
                # sla_tag_line = self.env['request.sla.rule'].create_or_update_from_import(
                #     request_type_obj, request_categ_obj, department_obj, attributes, n_sla,
                #     e_sla, admin, active)
                # rule.sla_tag_id = sla_tag_line
            except ValidationError as e:
                if existed_rule_ids:
                    list_row = []
                    for exit in existed_rule_ids:
                        if create_dict.get(exit, False):
                            list_row.append(create_dict[exit])
                    if not list_row:
                        mess = 'Dòng {}: Quy tắc giao việc đã tồn tại'.format(row + 1)
                    else:
                        list_row_str = ', '.join(list_row)
                        mess = 'Dòng {}: Quy tắc giao việc bị trùng với dòng {}'.format(row + 1, list_row_str)
                    error_msg.append(mess)
                    common.import_error(error_content, row, mess)
            except Exception as e:
                error_msg.append(e.__repr__())

        last_col = 13 + len(attribute_rage)
        if error_msg:
            self.env.cr.rollback()
            error_id_name = common.generate_error_id_name(self.env.user.id)
            error_id = common.create_error_excel(file_contents, error_content, last_col, error_id_name)
            return {
                'RESULT': 'ERROR',
                'MESSAGE': error_msg,
                'error_id': error_id,
                'total_records': sheet.nrows - 4,
                'legal_records': sheet.nrows - 4 - len(error_content),
            }
        else:
            return {
                'RESULT': 'SUCCESS',
                'MESSAGE': 'Import Successful',
                'total_records': sheet.nrows - 4,
                'legal_records': sheet.nrows - 4 - len(error_content),
            }

    @api.model
    def list_assignment_rule(self, filter_condition=None, limit=None, page=None, sort='create_date DESC'):
        """
        filter_condition = {
            "request_type_id": int, // id CNNV, optional
            "request_categ_id": int // id của loại công việc, optional
            "department_id": int, // id của phòng ban/đơn vị, optional
            "active": "all" | true | flase, // "all" nếu muốn lấy tất cả, true(bool) nếu muốn chỉ lấy các record có
            hiệu lực, false(bool) nếu muốn chỉ lấy các record hết hiệu lực,
            "assignment_code": Mã giao việc
        }

        """
        if filter_condition is None:
            filter_condition = {}

        department = self.env.user.current_department_id
        domain = ['|', ('create_uid', '=', self.env.user.id), ('department_id', 'child_of', department.id)]
        if 'department_id' in filter_condition:
            domain.append(('department_id', '=', filter_condition['department_id']))
        if 'request_type_id' in filter_condition:
            domain.append(('policy_id.type_id', '=', filter_condition['request_type_id']))
        if 'request_categ_id' in filter_condition:
            filter_category_ids = filter_condition.get('request_categ_id')
            if not isinstance(filter_category_ids, list):
                filter_category_ids = [filter_category_ids]
            domain.append(('categ_ids', 'in', filter_category_ids))

        admin = filter_condition.get('admin', None)
        if isinstance(admin, bool):
            domain.append(('admin', '=', admin))

        if filter_condition.get('active') == 'all':
            domain = expression.AND([['|', ('active', '=', True), ('active', '=', False)], domain])

        elif 'active' in filter_condition.keys():
            domain.append(('active', '=', filter_condition['active']))

        active_from = filter_condition.get('active_from', False)
        if active_from:
            domain.append(("active_from", ">=", active_from))
        active_to = filter_condition.get('active_to', False)
        if active_to:
            domain.append(("active_to", "<=", active_to))

        assignment_code = filter_condition.get('assignment_code', False)
        if assignment_code:
            domain.append(("assignment_code_id.code", "ilike", assignment_code.strip()))

        related_workflow_line_id = filter_condition.get('related_workflow_line_id', False)
        if related_workflow_line_id:
            domain.append(("related_workflow_line_ids", "=", related_workflow_line_id))

        offset = ((page - 1) * limit) if isinstance(page, int) and isinstance(limit, int) else None
        assignment_rules = self.env['generic.assign.policy.rule'].search(domain, limit=limit, offset=offset, order=sort)
        assignment_rule_count = self.env['generic.assign.policy.rule'].search_count(domain)

        result = []
        lang = get_lang(self.env)

        for rule in assignment_rules:
            create_date = lang.get_format_datetime_for_api(rule.create_date, type='datetime_format')
            active_from = lang.get_format_datetime_for_api(
                rule.active_from, type='date_format') if rule.active_from else False
            active_to = lang.get_format_datetime_for_api(
                rule.active_to, type='date_format') if rule.active_to else False
            categ = rule.categ_ids[:1]
            result.append({
                'id': rule.id,
                'active': rule.active,
                'request_type': {
                    'id': rule.policy_id.type_id.id,
                    'code': rule.policy_id.type_id.code,
                    'name': rule.policy_id.type_id.name,
                },
                'request_category': {
                    'id': categ.id,
                    'code': categ.code,
                    'name': categ.name
                },
                'counter_unit': {
                    'id': rule.counter_unit_id.id or 0,
                    'name': rule.counter_unit_id.name or '',
                    'code': rule.counter_unit_id.code or ''
                },
                "performance_standard": rule.performance_standard,
                'department': {
                    'id': rule.department_id.id,
                    'code': rule.department_id.code,
                    'name': rule.department_id.name,
                },
                'attributes': [{
                    'id': att.attribute_value_id.id,
                    'attr_code': att.attribute_id.code,
                    'attr_name': att.attribute_id.name,
                    'attr_value_code': att.attribute_value_id.code,
                    'attr_value_name': att.attribute_value_id.name
                } for att in rule.attribute_value_ids],
                'assignment_code': {
                    'id': rule.assignment_code_id.id,
                    'code': rule.assignment_code_id.code,
                    'employee_code': rule.assignment_code_id.employee_code,
                    'employee_name': rule.assignment_code_id.employee_name,
                    'employee_email': rule.assignment_code_id.employee_mail,
                    'position': {
                        'id': rule.assignment_code_id.employee_position_id.job_id.id or 0,
                        'name': rule.assignment_code_id.employee_position_id.job_id.name or '',
                        'code': rule.assignment_code_id.employee_position_id.job_id.code or '',
                    },
                },
                'sla_normal': rule.sla_normal,
                'sla_emergency': rule.sla_emergency,
                "create_uid": {
                    "id": rule.create_uid.id,
                    "name": rule.create_uid.name
                },
                "create_date": create_date,
                "active_from": active_from,
                "active_to": active_to,
                "admin": rule.admin
            })
        return {
            'records': result,
            'total_records': assignment_rule_count
        }

    def _group_attributes(self, attribute_list):
        grouped = {}
        for attr in attribute_list:
            key = attr['attr_code']
            if key not in grouped:
                grouped[key] = {
                    'attr_code': key,
                    'attr_name': attr['attr_name'],
                    'values': []
                }
            grouped[key]['values'].append({
                'id': attr['id'],
                'attr_value_code': attr['attr_value_code'],
                'attr_value_name': attr['attr_value_name']
            })
        return list(grouped.values())

    @api.model
    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def delete_assignment_rule(self, rule_id, request_categ_id):
        """
        rule_id: int,
        request_categ_id: int,
        """
        rule_id = int(rule_id) if rule_id else False
        request_categ_id = int(request_categ_id) if request_categ_id else False
        rules = self.env['generic.assign.policy.rule'].search([('id', '=', rule_id)])
        for rule in rules:
            if len(rule.categ_ids.ids) == 1:
                rule.unlink()
            else:
                rule.write({'categ_ids': [(3, request_categ_id)]})
        return True

    @api.model
    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def update_assignment_rule(self, data):
        """
        data = {
            'id': int or list,
            'ids': int or list,
            'assignment_code_id': int,
            'sla_normal': float,
            'sla_emergency': float,
            'active': true | false,
            'active_from': 'YYYY-mm-dd' | false,
            'active_to': 'YYYY-mm-dd' | false,
            'department_id': int,
            'attribute_values': [] (list ids): int,
            'admin': true | false
        }
        """
        list_id = []
        if data.get('ids'):
            list_id = data.get('ids') if isinstance(data.get('ids'), list) else [data.get('ids')]
        elif data.get('id'):
            list_id = data.get('id') if isinstance(data.get('id'), list) else [data.get('id')]
        assignment_code_id = data.get('assignment_code_id', None)
        sla_normal = data.get('sla_normal', None)
        sla_emergency = data.get('sla_emergency', None)
        active = data.get('active', None)
        department_id = data.get('department_id', None)
        counter_unit_id = data.get('counter_unit_id', None)
        performance_standard = data.get('performance_standard', None)
        attribute_values = data.get('attribute_values', None)
        admin = data.get('admin', None)
        vals = {}
        if assignment_code_id is not None:
            vals.update(assignment_code_id=int(assignment_code_id))
        if sla_normal is not None:
            vals.update(sla_normal=float(sla_normal))
        if sla_emergency is not None:
            vals.update(sla_emergency=float(sla_emergency))
        if active is not None:
            vals.update(active=active)
        if department_id is not None:
            vals.update(department_id=int(department_id))
        if counter_unit_id is not None:
            if counter_unit_id:
                vals.update(counter_unit_id=int(counter_unit_id))
            else:
                vals.update(counter_unit_id=False)
        if performance_standard is not None:
            vals.update(performance_standard=performance_standard)
        if attribute_values is not None:
            attribute_values = [v for v in attribute_values if v]
            attribute_value_ids = self.env['bas.attribute.line'].search(
                [('attribute_value_id', 'in', attribute_values)]).ids
            vals.update(attribute_value_ids=[(6, 0, attribute_value_ids)])
        if admin is not None:
            vals.update(admin=admin)

        active_from = data.get('active_from', None)
        if active_from is not None:
            vals.update(active_from=active_from)

        active_to = data.get('active_to', None)
        if active_to is not None:
            vals.update(active_to=active_to)

        for rule_id in list_id:
            rule = self.env['generic.assign.policy.rule'].browse(int(rule_id))
            temp_rule = rule.with_context(action_from_assignment_rule=True, action_from_copy=True).copy(vals)
            check_assignment_rule = self.env['generic.assign.policy.rule'].search([
                ('id', '!=', temp_rule.id),
                ('id', '!=', rule.id),
                ('type_id', '=', temp_rule.type_id.id),
                ('categ_ids', '=', temp_rule.categ_ids.ids),
                ('department_id', '=', temp_rule.department_id.id)
            ])
            new_attr_by_id = {}
            configured_attrs_new = set()
            for attr_val in temp_rule.attribute_value_ids:
                attr_id = attr_val.attribute_id.id
                configured_attrs_new.add(attr_id)
                if attr_id not in new_attr_by_id:
                    new_attr_by_id[attr_id] = set()
                new_attr_by_id[attr_id].add(attr_val.id)

            conflict_found = False
            for check in check_assignment_rule:
                check_attr_by_id = {}
                configured_attrs_check = set()
                for attr_val in check.attribute_value_ids:
                    attr_id = attr_val.attribute_id.id
                    configured_attrs_check.add(attr_id)
                    if attr_id not in check_attr_by_id:
                        check_attr_by_id[attr_id] = set()
                    check_attr_by_id[attr_id].add(attr_val.id)

                conflict = True

                common_configured_attrs = configured_attrs_new & configured_attrs_check
                for attr_id in common_configured_attrs:
                    if not (new_attr_by_id[attr_id] & check_attr_by_id[attr_id]):
                        conflict = False
                        break

                if conflict:
                    conflict_found = True
                    conflict_info = []
                    conflict_info.append("Mã: {}".format(check.name))

                    if check.policy_id.type_id:
                        conflict_info.append("CNNV: {}".format(check.policy_id.type_id.name))

                    if check.categ_ids:
                        categ_names = [categ.name for categ in check.categ_ids]
                        conflict_info.append("Loại công việc: {}".format(', '.join(categ_names)))

                    if check.department_id:
                        conflict_info.append("Phòng ban: {}".format(check.department_id.name))

                    if check.assignment_code_id:
                        conflict_info.append("Mã giao việc: {}".format(check.assignment_code_id.code))

                    if check.attribute_value_ids:
                        attr_info = []
                        for attr_val in check.attribute_value_ids:
                            attr_info.append("{}: {}".format(attr_val.attribute_id.name, attr_val.attribute_value_id.name))
                        conflict_info.append("Thuộc tính: {}".format(', '.join(attr_info)))

                    conflict_detail = "\n".join(conflict_info)
                    conflict_message = "Quy tắc giao việc đã tồn tại!\nQuy tắc xung đột:\n{}".format(conflict_detail)
                    break

            temp_rule.unlink()
            if conflict_found:
                raise ValidationError(conflict_message)

            rule.prepare_active_inactive(vals)
            rule.write(vals)

        return True

    # @has_authorize('sz2_servicedesk_customize.bas_group_request_configuration')
    def export_generic_assign_policy(self, department, request_type, work_type, active, assignment_code):
        department_id = self.env.user.current_department_id
        domain = ['|', ('create_uid', '=', self.env.user.id), ('department_id', 'child_of', department_id.id)]

        if department:
            domain.extend([('department_id', '=', department)])
        if assignment_code:
            domain.extend([('assignment_code_id', '=', assignment_code)])
        if work_type:
            domain.extend([('categ_ids', 'in', work_type)])
        if active is not None:
            if active:
                domain.extend([('active', '=', True)])
            else:
                domain.extend([('active', '=', False)])
        else:
            domain.extend(['|', ('active', '=', True), ('active', '=', False)])

        records = self.env['generic.assign.policy.rule'].search(domain)
        if request_type:
            records = records.filtered(lambda rec: rec.policy_id.type_id.id == request_type)
        report_id_name = common.generate_error_id_name(self.env.user.id)
        report_id = common.create_excel_file(records, type='generic_assign_policy', report_id=report_id_name)

        if report_id:
            return True, report_id, 'Tạo file thành công'
        else:
            return False, False, 'Tạo file không thành công'

    # Tổ hợp các thuộc tính
    def set_combination_attributes(self, arr_attributes):
        combination_attributes = []
        len_attributes = len(arr_attributes)
        if len_attributes == 1:
            combination_attributes = arr_attributes[0]
        elif len_attributes == 2:
            combination_attributes = list(itertools.product(arr_attributes[0], arr_attributes[1]))
        elif len_attributes == 3:
            combination_attributes = list(
                itertools.product(arr_attributes[0], arr_attributes[1], arr_attributes[2]))
        elif len_attributes == 4:
            combination_attributes = list(
                itertools.product(arr_attributes[0], arr_attributes[1], arr_attributes[2], arr_attributes[3]))
        elif len_attributes == 5:
            combination_attributes = list(
                itertools.product(arr_attributes[0], arr_attributes[1], arr_attributes[2], arr_attributes[3],
                                  arr_attributes[4]))
        elif len_attributes == 6:
            combination_attributes = list(
                itertools.product(arr_attributes[0], arr_attributes[1], arr_attributes[2], arr_attributes[3],
                                  arr_attributes[4], arr_attributes[5]))
        elif len_attributes == 7:
            combination_attributes = list(
                itertools.product(arr_attributes[0], arr_attributes[1], arr_attributes[2], arr_attributes[3],
                                  arr_attributes[4], arr_attributes[5], arr_attributes[6]))
        elif len_attributes == 8:
            combination_attributes = list(
                itertools.product(arr_attributes[0], arr_attributes[1], arr_attributes[2], arr_attributes[3],
                                  arr_attributes[4], arr_attributes[5], arr_attributes[6], arr_attributes[7]))

        return combination_attributes
