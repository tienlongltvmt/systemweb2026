import xlrd
from odoo import fields, models, api, _
from datetime import datetime, timedelta, date
from odoo.addons.ai_masterdata_importer.models import common
import collections
# from odoo.addons.ai_common_api.models.base import has_authorize
from odoo.addons.ai_common_api.models.base import has_role_permission


class RequestRequest(models.Model):
    _inherit = "request.request"

    def action_push_notify(self, action):
        if self.env.context.get('created_from_schedule'):
            return super(RequestRequest, self).with_delay(eta=self.bas_from_date).action_push_notify(action)

        else:
            return super(RequestRequest, self).action_push_notify(action)

    def _is_not_type_task(self, type_id, category_id):
        """
        Check request type is not task.
        :param type_id:
        :return:
        """
        wrong_categs = []
        bas_categ_line = type_id.categ_line_ids.filtered(lambda c: category_id.id in c.mapped('categ_ids').ids)
        if 'task' not in bas_categ_line.mapped('type_ids').mapped('code'):
            wrong_categs.append(category_id.code)

        return wrong_categs

    def _is_department_satisfy_conditions(self, user_id):
        """
        Is the assign's department a child of the user's department has leader group?
        :param user_id:
        :return: True/False
        """
        department_list = []
        # leader_group = self.env.ref('sz2_servicedesk_customize.bas_group_leader')
        #
        # for group_department in self.env.user.group_department_ids:
        #     if group_department.group_id._check_group_implied(leader_group):
        #         department_list.extend(group_department.department_id.child_ids.ids)
        permission_leader_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_access_child_department_request').id
        for d_r in self.env.user.department_role_ids:
            if permission_leader_id in d_r.role_id.permission_ids.ids:
                department_list.extend(d_r.department_id.child_ids.ids)

        if all(d.department_id.id not in department_list for d in user_id.department_role_ids):
            return False

        return True

    def _get_request_deadline_date(self):
        """
        Calculate deadline date of request base on SLA rule.
        :return: dateline date
        """
        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()

        deadline_date_sla_rule = False
        tag_line_ids = self.get_sla_rule(self)
        if tag_line_ids:
            if self.attribute_value_ids:
                tag_line_ids = tag_line_ids.filtered(
                    lambda l: compare(l.attr_value_ids.ids, self.attribute_value_ids.ids))

            else:
                tag_line_ids = tag_line_ids.filtered(lambda l: not l.attr_value_ids)

            if tag_line_ids:
                tag_line_ids = tag_line_ids[0].tag_line_ids.filtered(
                    lambda l: l.default_urgency == self.default_urgency or l.default_urgency == '0')

                if tag_line_ids:
                    tag_line_id = tag_line_ids[0]
                    deadline_date_sla_rule = tag_line_id._get_deadline_date(self.bas_from_date, 'cus', self.bas_limit_time)

        return deadline_date_sla_rule

    def _get_attribute_ids(self, attributes_list, data, row, hrow, col):
        """
        Get list attributes from excel file.
        :param attributes_list:
        :param data:
        :param row:
        :param hrow:
        :param col:
        :return:
        """
        book = xlrd.open_workbook(file_contents=data)
        sheet = book.sheets()[0]
        if sheet.cell_value(row, col) and (sheet.cell_value(row-hrow, col) == 'Thuộc tính' or sheet.cell_value(row-hrow, col) == ''):
            attributes_list.append(sheet.cell_value(row, col))
        else:
            return attributes_list, col

        col += 1
        return self._get_attribute_ids(attributes_list, data, row, hrow, col)

    def get_attribute_from_rule(self, rule_ids):
        attribute_list = []

        for rule_id in rule_ids:
            for attr_val in rule_id.attribute_value_ids:
                attr = attr_val.attribute_value_id.get_single_attribute()
                if attr:
                    attr_code = attr.code
                    if attr_code in attribute_list:
                        continue
                    attribute_list.append(attr_code)

        return attribute_list

    def _get_attribute_column_mapping(self, row_data, attr_range):
        """

        @param row_data: list
        @param attr_range: range
        @return:
        """
        attr_mapping = {}
        attr_model = self.env['bas.attribute']
        for col in attr_range:
            attr_code = row_data[col]
            attr = attr_model.search([('code', '=', attr_code)], limit=1)
            attr_mapping[col] = attr
        return attr_mapping

    # @has_role_permission('ai_masterdata_importer.res_permissions_masterdata_assignment_code')
    def import_data_from_file(self, data=None):
        if data:
            book = xlrd.open_workbook(file_contents=data)
            sheet = book.sheets()[0]
            if sheet.nrows <= 5:
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Import thất bại!'),
                    'reason': _("Tệp không có dữ liệu!"),
                    'total_records': 0,
                    'legal_records': 0,
                    'illegal_records': 0
                }

            if sheet.ncols < 21:
                return {
                    'RESULT': _('ERROR'),
                    'MESSAGE': "Lỗi định dạng tài liệu nhập!",
                }

            attribute_rage = 0

            for col in range(sheet.ncols):
                if sheet.cell_value(3, col) == 'Thuộc tính' or (
                        attribute_rage > 0 and sheet.cell_value(3, col) == ''):
                    attribute_rage += 1
                    if sheet.cell_value(3, col + 1) == 'Mã dự án':
                        break

            attribute_cols = self._get_attribute_column_mapping(sheet.row_values(4), range(7, 7 + attribute_rage))

            error_content = {}
            error_msg = []

            service_list = []
            type_list = []
            category_list = []
            project_list = []
            user_list = []
            department_list = []
            s_user_list = []
            attributes_list = []

            last_col = 0
            mda_col = 0
            hrow = 2
            diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()

            for row in range(sheet.nrows):
                col = 1
                if row < 5:
                    continue
                service_list.append(sheet.cell_value(row, col))
                col += 2
                type_list.append(sheet.cell_value(row, col))
                col += 2
                category_list.append(sheet.cell_value(row, col))
                col += 2

                # if row == 5:
                    # attributes_list, mda_col = self._get_attribute_ids(attributes_list, data, row - 1, hrow, col)
                col += attribute_rage

                project_list.append(sheet.cell_value(row, col))
                col += 1
                department_list.append(sheet.cell_value(row, col))
                col += 2
                user_list.append(sheet.cell_value(row, col))
                col += 1
                department_list.append(sheet.cell_value(row, col))
                col += 1
                s_user_list.append(sheet.cell_value(row, col))

                row += 1

            attr_line_model = self.env['bas.attribute.line']
            generic_service = self.env['generic.service'].search([('code', 'in', service_list)])
            request_type = self.env['request.type'].search(['|', ('active', '=', True), ('active', '=', False),
                                                            ('code', 'in', type_list)])
            request_category = self.env['request.category'].search([('code', 'in', category_list)])
            hr_department = self.env['hr.department'].search([('code', 'in', department_list)])
            bas_project_management = self.env['bas.project.management'].search([('code', 'in', project_list)])
            res_users = self.env['res.users'].search([('login', 'in', user_list)])
            s_user = self.env['res.users'].search([('login', 'in', s_user_list)])
            # attribute_ids = self.env['bas.attribute'].search([('code', 'in', attributes_list)])

            service_dict = dict(zip([x.code for x in generic_service], generic_service))
            type_dict = dict(zip([x.code for x in request_type], request_type))
            category_dict = dict(zip([x.code for x in request_category], request_category))
            project_dict = dict(zip([x.code for x in bas_project_management], bas_project_management))
            user_dict = dict(zip([x.login for x in res_users], res_users))
            department_dict = dict(zip([x.code for x in hr_department], hr_department))
            s_user_dict = dict(zip([x.login for x in s_user], s_user))

            for row in range(sheet.nrows):
                if row < 5:
                    continue

                row_values = sheet.row_values(row)
                last_col = len(row_values)

                col = 1
                row_service = row_values[col]
                col += 2
                row_type = str(row_values[col])
                col += 2
                row_category = str(row_values[col])
                col += 2

                # attributes_value_list = []
                # attributes_value_list, _col = self._get_attribute_ids(attributes_value_list, data, row, hrow, 7)
                # hrow += 1
                attributes = self.env['bas.attribute']
                attribute_values = self.env['bas.attribute.value']
                for attr_col in range(col, col + attribute_rage):
                    attr_value_code = row_values[attr_col]
                    if not attr_value_code:
                        continue
                    attribute = attribute_cols[attr_col]
                    attributes |= attribute
                    # attr_value = attribute.line_ids.filtered(lambda x: x.attribute_value_id.code == attr_value_code).attribute_value_id
                    attr_line = attr_line_model.search([('attribute_value_id.code', '=', attr_value_code),
                                                         ('attribute_id', '=', attribute.id)], limit=1)
                    attribute_values |= attr_line.attribute_value_id


                col += attribute_rage
                row_project = row_values[col]
                col += 1
                row_assign_department = row_values[col]
                col += 2
                row_user = row_values[col]
                col += 1
                row_partner_department = row_values[col]
                col += 1
                row_s_user = row_values[col]
                col += 1
                row_name_request = str(row_values[col])
                col += 1
                row_request_text = str(row_values[col]).replace('\n', '<br/>')
                col += 1
                # row_normal_urgency = row_values[col]
                # col += 1
                # row_urgency = row_values[col]
                # col += 1
                row_normal_impact = row_values[col]
                col += 1
                row_importance_impact = row_values[col]
                col += 1
                row_very_importance_impact = row_values[col]
                col += 1
                row_from_date = row_values[col]
                col += 1
                row_deadline_date = row_values[col]
                col += 1
                row_password = row_values[col]

                if not row_service:
                    error_msg.append(_(f"Dòng {row + 1}: Mã nhóm chức năng bị trống!"))
                    common.import_error(error_content, row, f"Mã nhóm chức năng bị trống!")

                if not row_type:
                    error_msg.append(_(f"Dòng {row + 1}: Mã chủ đề bị trống!"))
                    common.import_error(error_content, row, f"Mã chủ đề bị trống!")

                type_id = type_dict.get(row_type)

                if not row_category:
                    error_msg.append(_(f"Dòng {row + 1}: Mã loại công việc bị trống!"))
                    common.import_error(error_content, row, f"Mã loại công việc bị trống!")

                category_id = category_dict.get(row_category)

                # attribute_value_ids = self.env['bas.attribute.value'].search(
                #     [('code', 'in', attributes_value_list),
                #      ('id', 'in', attribute_ids.line_ids.mapped('attribute_value_id').ids)])

                project_id = project_dict.get(row_project)
                assign_department_id = department_dict.get(row_assign_department)

                if row_s_user:
                    if not row_partner_department:
                        error_msg.append(_(f"Dòng {row + 1}: Mã phòng ban chủ trì {row_partner_department} bị trống!"))
                        common.import_error(error_content, row,
                                            f"Mã phòng ban chủ trì {row_partner_department} bị trống!")

                if row_partner_department:
                    if not row_s_user:
                        error_msg.append(_(f"Dòng {row + 1}: Email người chủ trì {row_s_user} bị trống!"))
                        common.import_error(error_content, row, f"Email người chủ trì {row_s_user} bị trống!")

                if not row_user:
                    error_msg.append(_(f"Dòng {row + 1}: Email người thực hiện bị trống!"))
                    common.import_error(error_content, row, f"Email người thực hiện  bị trống!")

                user_id = user_dict.get(row_user)
                partner_department_id = department_dict.get(row_partner_department)
                s_user_id = s_user_dict.get(row_s_user)

                if not row_name_request:
                    error_msg.append(_(f"Dòng {row + 1}: Tiêu đề bị trống!"))
                    common.import_error(error_content, row, f"Tiêu đề bị trống!")

                if not row_request_text:
                    error_msg.append(_(f"Dòng {row + 1}: Mô tả công việc bị trống!"))
                    common.import_error(error_content, row, f"Mô tả công việc bị trống!")

                # if not row_normal_urgency and not row_urgency:
                #     default_urgency = False
                #     error_msg.append(_(f"Dòng {row + 1}: Mức độ ưu tiên bị trống!"))
                #     common.import_error(error_content, row, f"Mức độ ưu tiên bị trống!")
                #
                # elif row_normal_urgency and row_urgency:
                #     error_msg.append(_(f"Dòng {row + 1}: Mức độ ưu tiên chỉ được tích chọn 1!"))
                #     common.import_error(error_content, row, f"Mức độ ưu tiên chỉ được tích chọn 1!")

                if not row_normal_impact and not row_importance_impact and not row_very_importance_impact:
                    default_impact = False
                    error_msg.append(_(f"Dòng {row + 1}: Mức độ quan trọng bị trống!"))
                    common.import_error(error_content, row, f"Mức độ quan trọng bị trống!")

                elif sum(len(x) for x in [row_normal_impact, row_importance_impact, row_very_importance_impact]) > 1:
                    error_msg.append(_(f"Dòng {row + 1}: Mức độ quan trọng chỉ được tích chọn 1!"))
                    common.import_error(error_content, row, f"Mức độ quan trọng chỉ được tích chọn 1!")

                if not row_deadline_date:
                    error_msg.append(_(f"Dòng {row + 1}: Deadline yêu cầu bị trống!"))
                    common.import_error(error_content, row, f"Deadline yêu cầu bị trống!")

                service_id = service_dict.get(row_service)
                if not service_id:
                    error_msg.append(_(f"Dòng {row+1}: Mã nhóm chức năng {row_service} chưa tồn tại!"))
                    common.import_error(error_content, row, f"Mã nhóm chức năng {row_service} chưa tồn tại!")

                if type_id:
                    attr_value_not_in_qtgv = False
                    attr_value_not_in_wf = False
                    attr_not_in_wf = False
                    attr_not_in_qtgv = False
                    attr_list_wf = []
                    attr_list_qtgv = []
                    attr_not_in_wf_list = []
                    attr_not_in_qtgv_list = []
                    attr_list = []
                    attr_value_list = []
                    type_attribute_ids = type_id.attribute_ids.mapped('code')
                    for attr in attributes_list:
                        if attr in type_attribute_ids:
                            continue

                        error_msg.append(_(f"Dòng {row + 1}: Thuộc tính {attr} không thuộc chủ đề {type_id.name}!"))
                        common.import_error(error_content, row, f"Dòng {row + 1}: Thuộc tính {attr} không thuộc chủ đề {type_id.name}!")

                    kind_ids = self.env['request.kind.line'].search([('request_type_id', '=', type_id.id)])
                    if kind_ids:
                        kind_attribute_list = kind_ids.mapped('attribute_ids.code')
                        for attr in attributes_list:
                            if attr in kind_attribute_list:
                                continue

                            attr_not_in_wf_list.append(attr)
                            if not attr_not_in_wf:
                                attr_not_in_wf = True

                        kind_attribute_value_list = kind_ids.mapped('attribute_value_id.code')
                        for attr in attribute_values.mapped('code'):
                            if attr in kind_attribute_value_list:
                                continue

                            attr_list_wf.append(attr)
                            if not attr_value_not_in_wf:
                                attr_value_not_in_wf = True

                    policy_id = self.env['generic.assign.policy'].search([('type_id', '=', type_id.id)])
                    if policy_id:
                        rule_ids = policy_id.rule_ids
                        if rule_ids:
                            rule_attribute_value_list = policy_id.rule_ids.mapped('attribute_value_ids.attribute_value_id.code')
                            for attr in attribute_values.mapped('code'):
                                if attr in rule_attribute_value_list:
                                    continue

                                attr_list_qtgv.append(attr)
                                if not attr_value_not_in_qtgv:
                                    attr_value_not_in_qtgv = True

                            rule_attribute_list = self.get_attribute_from_rule(rule_ids)
                            for attr in attributes_list:
                                if attr in rule_attribute_list:
                                    continue

                                attr_not_in_qtgv_list.append(attr)
                                if not attr_not_in_qtgv:
                                    attr_not_in_qtgv = True

                    if attr_value_not_in_wf and attr_value_not_in_qtgv:
                        duplicate_record = set(attr_list_wf) & set(attr_list_qtgv)
                        if duplicate_record:
                            for attr in duplicate_record:
                                if attr in attributes.mapped('line_ids.attribute_value_id.code'):
                                    continue

                                attr_value_list.append(attr)

                    if attr_not_in_wf and attr_not_in_qtgv:
                        duplicate_record = set(attr_not_in_wf_list) & set(attr_not_in_qtgv_list)
                        if duplicate_record:
                            for attr in duplicate_record:
                                attr_list.append(attr)

                    if attr_list or attr_value_list:
                        if attr_value_list:
                            for attr in attr_value_list:
                                error_msg.append(_(f"Dòng {row + 1}: Thuộc tính {attr} chưa khai báo Workflow hoặc QTGV!"))
                                common.import_error(error_content, row, f"Dòng {row + 1}: Thuộc tính {attr} chưa khai báo Workflow hoặc QTGV!")

                        if attr_list:
                            for attr in attr_list:
                                error_msg.append(_(f"Dòng {row + 1}: Giá trị thuộc tính {attr} chưa khai báo QTGV & SLA hoặc Workflow!"))
                                common.import_error(error_content, row, f"Dòng {row + 1}: Giá trị thuộc tính {attr} chưa khai báo QTGV & SLA hoặc Workflow!")

                    if not type_id.start_stage_id:
                        error_msg.append(
                            _(f"Dòng {row + 1}: Loại chủ đề {row_type} không có giai đoạn bắt đầu được xác định!"))
                        common.import_error(error_content, row, f"Dòng {row + 1}: Loại chủ đề {row_type} không có giai đoạn bắt đầu được xác định!")

                    if service_id and service_id.id not in type_id.service_ids.ids:
                        error_msg.append(_(f"Dòng {row + 1}: Mã chủ đề {row_type} không thuộc nhóm chức năng {row_service}!"))
                        common.import_error(error_content, row, f"Dòng {row + 1}: Mã chủ đề {row_type} không thuộc nhóm chức năng {row_service}!")

                    if category_id:
                        if category_id.id not in type_id.categ_line_ids.mapped('categ_ids').ids:
                            error_msg.append(_(f"Dòng {row + 1}: Mã loại công việc {row_category} không thuộc chủ đề {row_type}!"))
                            common.import_error(error_content, row, f"Mã loại công việc {row_category} không thuộc chủ đề {row_type}!")

                        categ_wrong = self._is_not_type_task(type_id, category_id)
                        if categ_wrong:
                            error_msg.append(
                                _(f"Dòng {row + 1}: Mã công việc {categ_wrong} không phải là loại giao việc!"))
                            common.import_error(error_content, row,
                                                f"Dòng {row + 1}: Mã công việc {categ_wrong} không phải là loại giao việc!")

                else:
                    error_msg.append(_(f"Dòng {row+1}: Mã chủ đề {row_type} chưa tồn tại!"))
                    common.import_error(error_content, row, f"Mã chủ đề {row_type} chưa tồn tại!")

                if not category_id:
                    error_msg.append(_(f"Dòng {row+1}: Mã loại công việc {row_category} chưa tồn tại!"))
                    common.import_error(error_content, row, f"Mã loại công việc {row_category} chưa tồn tại!")

                if row_partner_department and not partner_department_id:
                    error_msg.append(_(f"Dòng {row+1}: Không có mã phòng ban chủ trì {row_partner_department}!"))
                    common.import_error(error_content, row, f"Không có mã phòng ban chủ trì {row_partner_department}!")

                if row_s_user:
                    if not s_user_id:
                        error_msg.append(_(f"Dòng {row+1}: Không có Email người chủ trì {row_s_user}!"))
                        common.import_error(error_content, row, f"Không có Email người chủ trì {row_s_user}!")

                    else:
                        if not s_user_id.employee_id.active:
                            error_msg.append(_(f"Dòng {row + 1}: Người chủ trì {row_s_user} đã nghỉ việc!"))
                            common.import_error(error_content, row, f"Người chủ trì {row_s_user} đã nghỉ việc!")

                        if partner_department_id and s_user_id.employee_id.id not in partner_department_id.member_ids.ids:
                            error_msg.append(_(f"Dòng {row + 1}: Email người chủ trì {row_s_user} không thuộc Phòng ban chủ trì {row_partner_department}!"))
                            common.import_error(error_content, row, f"Email người chủ trì {row_s_user} không thuộc Phòng ban chủ trì {row_partner_department}!")

                if user_id:
                    user_departments = user_id.department_role_ids.mapped('department_id').ids
                    current_user_departments = self.env.user.department_role_ids.mapped('department_id').ids

                    if not user_id.employee_id.active:
                        error_msg.append(_(f"Dòng {row + 1}: Người thực hiện {row_user} đã nghỉ việc!"))
                        common.import_error(error_content, row, f"Người thực hiện {row_user} đã nghỉ việc!")

                    if assign_department_id and assign_department_id.id not in user_departments:
                        error_msg.append(_(f"Dòng {row + 1}: Người thực hiện {row_user} không thuộc phòng ban {assign_department_id.code} {assign_department_id.name}!"))
                        common.import_error(error_content, row, f"Người thực hiện {row_user} không thuộc phòng ban {assign_department_id.code} {assign_department_id.name}!")

                    if not bool(set(user_departments).intersection(current_user_departments)):
                        if not self._is_department_satisfy_conditions(user_id):
                            error_msg.append(_(f"Dòng {row + 1}: Bạn không có quyền giao việc cho {row_user}!"))
                            common.import_error(error_content, row, f"Bạn không có quyền giao việc cho {row_user}!")

                    if project_id:
                        if user_id.employee_id.id not in project_id.project_employee_ids.mapped('employee_id').ids:
                            error_msg.append(_(f"Dòng {row + 1}: Người thực hiện {row_user} không thuộc dự án {row_project}!"))
                            common.import_error(error_content, row, f"Người thực hiện {row_user} không thuộc dự án {row_project}!")

                    if s_user_id:
                        if user_id.employee_id.parent_id.id != s_user_id.employee_id.id:
                            error_msg.append(
                                _(f"Dòng {row + 1}: Người thực hiện {row_user} không thuộc quản lý của người chủ trì {row_s_user}!"))
                            common.import_error(error_content, row,
                                                f"Người thực hiện {row_user} không thuộc quản lý của người chủ trì {row_s_user}")

                else:
                    error_msg.append(_(f"Dòng {row+1}: Email người thực hiện chưa tồn tại!"))
                    common.import_error(error_content, row, f"Email người thực hiện chưa tồn tại!")

                default_urgency = '1'
                # if row_normal_urgency == 'x':
                #     default_urgency = '1'
                # elif row_urgency == 'x':
                #     if type_id and not type_id.allow_urgent:
                #         error_msg.append(_(f"Dòng {row + 1}: Mã chủ đề {row_type} không được phép ghi khẩn!"))
                #         common.import_error(error_content, row, f"Mã chủ đề {row_type} không được phép ghi khẩn!")
                #
                #     default_urgency = '2'

                default_impact = False
                if row_normal_impact == 'x':
                    default_impact = '1'
                elif row_importance_impact == 'x':
                    default_impact = '2'
                elif row_very_importance_impact == 'x':
                    default_impact = '3'

                request_password = ''
                if default_impact == '3':
                    if not row_password or row_password in [None, '']:
                        error_msg.append(
                            _(f"Dòng {row + 1}: Mật khẩu không hợp lệ!"))
                        common.import_error(error_content, row,
                                            f"Mật khẩu không hợp lệ")
                    else:
                        request_password = self.env['request.request'].get_request_encrypted_password(row_password)

                try:
                    if not row_from_date:
                        bas_from_date = datetime.now() + timedelta(hours=diff_hour)

                    elif type(row_from_date) == str:
                        try:
                            datetime.strptime(row_from_date, '%d/%m/%Y %H:%M:%S')
                        except Exception as e:
                            error_msg.append(f"Dòng {row + 1}: Sai định dạng thời gian bắt đầu!")
                            common.import_error(error_content, row, "Sai định dạng thời gian bắt đầu!")

                        bas_from_date = datetime.strptime(row_from_date, '%d/%m/%Y %H:%M:%S')

                    elif type(row_from_date) == float:
                        bas_from_date = datetime.strptime(datetime.utcfromtimestamp((row_from_date - 25569) * 86400.0).strftime('%Y-%m-%d %H:%M'),
                                                    '%Y-%m-%d %H:%M') if row_from_date else datetime.now() + timedelta(hours=diff_hour)
                    else:
                        error_msg.append(_(f"Dòng {row + 1}: Sai định dạng thời gian bắt đầu!"))
                        common.import_error(error_content, row, "Sai định dạng thời gian bắt đầu!")

                    if row_from_date and bas_from_date - timedelta(hours=diff_hour) < datetime.now():
                        error_msg.append(_(f"Dòng {row + 1}: Thời gian bắt đầu không được nhỏ hơn thời gian hiện tại!"))
                        common.import_error(error_content, row, "Thời gian bắt đầu không được nhỏ hơn thời gian hiện tại!")

                    if type(row_deadline_date) != float:
                        error_msg.append(_(f"Dòng {row + 1}: Sai định dạng Deadline yêu cầu!"))
                        common.import_error(error_content, row, "Sai định dạng Deadline yêu cầu!")

                    deadline_date = datetime.strptime(datetime.utcfromtimestamp((row_deadline_date - 25569) * 86400.0).strftime('%Y-%m-%d %H:%M'),
                                                    '%Y-%m-%d %H:%M') - timedelta(hours=diff_hour)
                    if deadline_date < bas_from_date:
                        error_msg.append(_(f"Dòng {row + 1}: Deadline không được nhỏ hơn thời gian bắt đầu!"))
                        common.import_error(error_content, row,
                                            "Deadline không được nhỏ hơn thời gian bắt đầu!")

                    if error_msg:
                        continue

                except Exception as e:
                    self.env.cr.rollback()
                    error_msg.append(f"Dòng {row + 1}: {e.__repr__()}!")
                    common.import_error(error_content, row, e.__repr__())
                    continue

                else:
                    try:
                        # Default main department of user if not specific in importing file,
                        # if user not set which department is main, we will get user's current department
                        assign_department = assign_department_id if assign_department_id else (
                                user_id.department_role_ids.filtered(
                            lambda x: x.is_main_department)[:1].department_id or user_id.current_department_id
                        )

                        request = self.env['request.request'].create({
                            'name_request': row_name_request,
                            'request_text': row_request_text,
                            'type': 'task',
                            'service_id': service_id.id,
                            'type_id': type_id.id,
                            'category_id': category_id.id,
                            'attribute_ids': [(6, 0, attributes.ids)],
                            'attribute_value_ids': [(6, 0, attribute_values.ids)],
                            'project_management_id': project_id.id if project_id else False,
                            'user_id': user_id.id,
                            'partner_department_id': partner_department_id.id if partner_department_id else False,
                            'assign_department': assign_department.id,
                            's_user_id': s_user_id.id if s_user_id else False,
                            'default_urgency': default_urgency,
                            'default_impact': default_impact,
                            'date_created': datetime.now(),
                            'bas_from_date': bas_from_date - timedelta(hours=diff_hour),
                            'deadline_date': deadline_date,
                            'request_password': request_password,
                        })

                        workflow = request._get_workflow()
                        if workflow:
                            request.user_id = False
                            request.with_context(created_from_schedule=True, force_do_action=True).action_start()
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
                    'MESSAGE': error_msg,
                    'error_id': error_id,
                    'total_records': sheet.nrows - 5,
                    'legal_records': sheet.nrows - 5 - len(error_content),
                    'illegal_records': len(error_content)
                }
            else:
                return {
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Nhập dữ liệu thành công!'),
                    'total_records': sheet.nrows - 5,
                }
