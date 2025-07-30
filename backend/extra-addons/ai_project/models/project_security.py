from datetime import datetime, timedelta
import base64
import xlrd
from odoo.addons.ai_masterdata_importer.models import common

import pytz
from odoo import models, fields, api, _
from odoo.osv import expression
from odoo.exceptions import ValidationError, UserError


DETAIL_VIEW_CONFIG_SHOW_FIELDS = {
    'fund_amount_total': {
        'label': u'Tổng giá trị ngân sách',
        'key': 'fund_amount_total',
        'required': [
            'project.get_fund_view_permission()',
        ]
    },
    'actual_fund_amount_total': {
        'label': u'Tổng giá trị thực tế',
        'key': 'actual_fund_amount_total',
        'required': [
            'project.get_fund_view_permission()',
        ]
    },
}


CONFIG_SHOW_BUTTONS = {
    'action_edit': {
        'label': u'Chỉnh sửa',
        'key': 'action_edit',
        'required': [
            'project.is_create_uid() or project.is_manager()',
        ]
    },
    'action_doing': {
        'label': u'Bắt đầu thực hiện',
        'key': 'action_doing',
        'required': [
            'project.is_create_uid() or project.is_manager()',
        ]
    },
    'action_hold': {
        'label': u'Tạm dừng',
        'key': 'action_hold',
        'required': [
            'project.is_director()',
        ]
    },
    'action_hold_to_doing': {
        'label': u'Tiếp tục thực hiện',
        'key': 'action_hold_to_doing',
        'required': [
            'project.is_director()',
        ]
    },
    'action_cancel': {
        'label': u'Hủy',
        'key': 'action_cancel',
        'required': [
            'project.is_director()',
        ]
    },
    'action_completed': {
        'label': u'Hoàn thành',
        'key': 'action_completed',
        'required': [
            'project.is_manager()',
        ]
    },
    'action_continue_doing': {
        'label': u'Tiếp tục thực hiện',
        'key': 'action_continue_doing',
        'required': [
            'project.is_manager()',
        ]
    },
    'action_closed': {
        'label': u'Đã đóng',
        'key': 'action_closed',
        'required': [
            'project.is_director()',
        ]
    },
    'dashboard_and_gantt': {
        'label': u'Dashboard & gantt',
        'key': 'dashboard_and_gantt',
        'required': [
        ]
    },
}


class Project(models.Model):
    _inherit = "bas.project.management"

    def is_create_uid(self):
        self.ensure_one()
        return self.create_uid.id == self.env.user.id

    def is_director(self):
        self.ensure_one()
        return self.director_id.id == self.env.user.id

    def is_manager(self):
        self.ensure_one()
        return self.manager_id.id == self.env.user.id

    def is_member(self):
        self.ensure_one()
        return self.env.user.id in self.project_employee_ids.mapped('user_id').ids

    def detail_project_from_api(self):
        res = super().detail_project_from_api()
        res['VIEW'] = self.get_detail_view()
        return res

    def get_detail_view(self):
        res = {
            'buttons': self.get_detail_view_buttons(),
            'fields': self.get_detail_view_elements(),
        }
        return res

    def get_detail_view_buttons(self, view_type="web"):
        self.ensure_one()

        current_department_id = self.env.user.current_department_id

        # groups = self.env.user.department_role_ids.filtered(lambda g: g.department_id == current_department_id)
        # group = groups and groups[0] or False

        # if not group:
        #     return {
        #         'RESULT': False,
        #         'MESSAGE': 'User is not assigned to any group !'
        #     }
        permissions = self.env.user.get_user_permissions()
        buttons = self.env['access.info.screen'].sudo().get_buttons(
            permissions, 'bas.project.management', 'project_detail', self.state)

        buttons = buttons[view_type]

        buttons = dict((b['key'], b) for b in buttons).values()

        project = self

        filter_buttons = []
        for button in buttons:
            button_key = button['key']

            button_config = CONFIG_SHOW_BUTTONS.get(button_key)

            if not button_config:
                filter_buttons.append(button)
                continue

            required = button_config.get('required', [])

            if not required:
                filter_buttons.append(button)
                continue

            check = True
            for condition in required:
                check = eval(condition)
                if not check:
                    break
            if not check:
                continue

            filter_buttons.append(button)

        filter_buttons = sorted(filter_buttons, key=lambda b: b['sequence'])
        return filter_buttons

    def get_detail_view_elements(self, view_type="web"):
        self.ensure_one()
        project = self

        # current_department_id = self.env.user.current_department_id
        #
        # groups = self.env.user.department_role_ids.filtered(lambda g: g.department_id == current_department_id)
        # group = groups and groups[0] or False
        #
        # if not group:
        #     return {
        #         'RESULT': 'ERROR',
        #         'MESSAGE': 'User is not assigned to any group !'
        #     }
        permissions = self.env.user.get_user_permissions()
        elements = self.env['access.info.screen'].sudo().get_fields(
            permissions, 'bas.project.management', 'project_detail')

        elements = elements[view_type]

        filter_elements = []
        for element in elements:
            element_key = element['key']
            config = DETAIL_VIEW_CONFIG_SHOW_FIELDS.get(element_key)

            if not config:
                filter_elements.append(element)
                continue

            required = config['required']

            if not required:
                filter_elements.append(element)
                continue

            required_check = True
            for r in required:
                required_check = eval(r)

                if not required_check:
                    break

            if required_check:
                filter_elements.append(element)

        return filter_elements

    @api.model
    def get_list_view_elements(self):
        # current_department_id = self.env.user.current_department_id
        #
        # groups = self.env.user.department_role_ids.filtered(lambda g: g.department_id == current_department_id)
        # group = groups and groups[0] or False
        #
        # if not group:
        #     return {
        #         'RESULT': 'ERROR',
        #         'MESSAGE': 'User is not assigned to any group !'
        #     }
        permissions = self.env.user.get_user_permissions()
        elements = self.env['access.info.screen'].sudo().get_fields(
            permissions, 'bas.project.management', 'project_list')

        return elements

    def get_list_view(self):
        res = {
            'buttons': [],
            'fields': self.get_list_view_elements(),
        }
        return res

    @api.model
    def list_project_from_api(self, json_value):
        res = super().list_project_from_api(json_value)
        res['VIEW'] = self.get_list_view()
        return res
