from odoo import models, fields, _, api

CMS_CONFIG_VIEW_ELEMENT_VISIBLE = {
    'cms_content_tab': {
        'label': 'Tab Nội dung Hồ Sơ',
        'key': 'cms_content_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            },
        ]
    },
    'process_result': {
        'label': 'Tab Kết quả xử lý',
        'key': 'process_result',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["doing", "closed", "flag_reject", "flag_cancel"] or (request.status in ["started"] and request.parent_id)',
                ],
                'options': []
            }
        ]
    },
    'attachments_tab': {
        'label': 'Tab File Đính Kèm',
        'key': 'attachments_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            }
        ]
    },
    'discuss_content_tab': {
        'label': 'Tab Nội dung trao đổi',
        'key': 'discuss_content_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            }
        ]
    },
    'addition_info_tab': {
        'label': 'Tab Thông tin bổ sung',
        'key': 'addition_info_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                    'request.is_fund_request',
                ],
                'options': []
            }
        ]
    },
    'discuss_group_tab': {
        'label': 'Tab Nhóm trao đổi',
        'key': 'discuss_group_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            }
        ]
    },
    'last_approval_content_block': {
        'label': 'Khối view Nội dung ý kiến cuối cùng',
        'key': 'last_approval_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.type == "cms"',
                    'request.root_request_id.status in ["closed", "flag_reject"]',
                    'request.id == request.root_request_id.id or request.id == request._get_last_approval_request_id()'
                ],
                'options': []
            }
        ]
    },
    'public_last_request_content_block': {
        'label': 'Khối view Nội dung ý kiến cuối cùng công khai',
        'key': 'public_last_request_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.type == "cms"',
                    'request.check_is_last_private_request()'
                ],
                'options': []
            }
        ]
    },
    'cms_content_block': {
        'label': 'Khối view Nội dung Hồ Sơ',
        'key': 'cms_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in []'
                ],
                'options': []
            }
        ]
    },
    'fund_tab': {
        'label': 'Tab Thông tin Ngân Sách',
        'key': 'fund_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                    'request.is_fund_request',
                ],
                'options': []
            }
        ]
    },
    'rating_tab': {
        'label': 'Đánh giá',
        'key': 'rating_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["closed"]',
                ],
                'options': []
            }
        ]
    },
    'history_SLA_tab': {
        'label': 'Tab Lịch sử SLA',
        'key': 'history_SLA_tab',
        'show_conditions': [
            {
                'required': ['request.hidden_in_parent_request()'],
                'options': []
            }
        ]
    },
    'cms_related_tab': {
        'label': 'Hồ sơ liên quan',
        'key': 'cms_related_tab',
        'show_conditions': [
            {
                'required': [
                    'bool(request.root_request_id.related_request_ids.ids)'
                ],
                'options': []
            }
        ]
    },
    'history_tab': {
        'label': 'Lịch sử',
        'key': 'history_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            }
        ]
    },
}

TASK_SERVICE_DESK_CONFIG_VIEW_ELEMENT_VISIBLE = {
    'cms_content_tab': {
        'label': 'Tab Nội dung Hồ Sơ',
        'key': 'cms_content_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            }
        ]
    },
    'process_result': {
        'label': 'Tab Kết quả xử lý',
        'key': 'process_result',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            }
        ]
    },
    'attachments_tab': {
        'label': 'Tab File Đính Kèm',
        'key': 'attachments_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            }
        ]
    },
    'discuss_content_tab': {
        'label': 'Tab Nội dung trao đổi',
        'key': 'discuss_content_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            }
        ]
    },
    'addition_info_tab': {
        'label': 'Tab Thông tin bổ sung',
        'key': 'addition_info_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                    'request.root_request_id.is_fund_request',
                    'request._is_additional_request()',
                ],
                'options': []
            }
        ]
    },
    'discuss_group_tab': {
        'label': 'Tab Nhóm trao đổi',
        'key': 'discuss_group_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            }
        ]
    },
    'last_approval_content_block': {
        'label': 'Khối view Nội dung ý kiến cuối cùng',
        'key': 'last_approval_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.root_request_id.status in ["closed", "flag_reject"]',
                    '(not request.parent_id and request.child_ids) or (request.parent_id and not request.next_request_ids)',
                    'not (not request.child_ids and not request.wkf_request)',
                    'not request.is_fund_advance_approval',
                ],
                'options': []
            }
        ]
    },
    'public_last_request_content_block': {
        'label': 'Khối view Nội dung ý kiến cuối cùng công khai',
        'key': 'public_last_request_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.check_is_last_private_request()'
                ],
                'options': []
            }
        ]
    },
    'cms_content_block': {
        'label': 'Khối view Nội dung Hồ Sơ',
        'key': 'cms_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in []',
                ],
                'options': []
            }
        ]
    },
    'fund_tab': {
        'label': 'Tab Thông tin Ngân Sách',
        'key': 'fund_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                    'request.root_request_id.is_fund_request',
                    'request._is_additional_request()',
                ],
                'options': []
            }
        ]
    },
    'rating_tab': {
        'label': 'Đánh giá',
        'key': 'rating_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["closed"]',
                ],
                'options': []
            }
        ]
    },
    'history_SLA_tab': {
        'label': 'Tab Lịch sử SLA',
        'key': 'history_SLA_tab',
        'show_conditions': [
            {
                'required': ['request.hidden_in_parent_request()'],
                'options': []
            }
        ]
    },
    'cms_related_tab': {
        'label': 'Hồ sơ liên quan',
        'key': 'cms_related_tab',
        'show_conditions': [
            {
                'required': [
                    'bool(request.root_request_id.returned_request_ids.ids)'
                ],
                'options': []
            }
        ]
    },
    'history_tab': {
        'label': 'Lịch sử',
        'key': 'history_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            }
        ]
    },
}

CONFIG_VIEW_ELEMENT_VISIBLE = {
    'CMS': {
        'condition': 'request.type == "cms"',
        'config': CMS_CONFIG_VIEW_ELEMENT_VISIBLE
    },
    'TASK_SERVICE_DESK': {
        'condition': 'request.type in ["task", "project", "service_desk"]',
        'config': TASK_SERVICE_DESK_CONFIG_VIEW_ELEMENT_VISIBLE
    }
}


class RequestRequest(models.Model):
    _inherit = "request.request"

    def hidden_in_parent_request(self):
        if self.child_ids:
            return False
        return True

    # def hidden_in_draft_cms_request(self):
    #     if self.started and self.type == 'cms':
    #         return False
    #     return True

    def detail_view_elements_check_config_required(self, required):
        request = self
        for r in required:
            check = eval(r)
            if not check:
                return False

        return True

    def detail_view_elements_check_config_options(self, options):
        if not options:
            return True

        for option in options:
            check = self.detail_view_elements_check_config_required(option)
            if check:
                return True
        return False

    def get_detail_view_elements(self):
        request = self
        #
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
        element_configs = self.env['access.info.screen'].sudo().get_fields(
            permissions, 'request.request', 'detail_request')
        elements = element_configs['web']
        elements = dict((element['key'], element) for element in elements).values()

        selected_config = False
        for config_key in CONFIG_VIEW_ELEMENT_VISIBLE.keys():
            config = CONFIG_VIEW_ELEMENT_VISIBLE[config_key]
            condition = config['condition']

            check = eval(condition)
            if check:
                selected_config = config
                break

        if not selected_config:
            return elements

        filter_elements = []
        for element in elements:
            element_key = element['key']
            element_config = selected_config['config'].get(element_key)

            if not element_config:
                continue

            show_conditions = element_config.get('show_conditions', [])

            for condition in show_conditions:
                condition_check = request.detail_view_elements_check_condition(condition)

                if condition_check:
                    filter_elements.append(element)
                    break

        elements = list(elements)
        for element in elements:
            if element not in filter_elements:
                element['invisible'] = True

        return elements

    def detail_view_elements_check_condition(self, condition):
        required = condition['required']
        required_check = self.detail_view_elements_check_config_required(required)

        if not required_check:
            return False

        options = condition['options']
        options_check = self.detail_view_elements_check_config_options(options)

        if not options_check:
            return False

        return True

    def get_views(self, view_type='web'):
        res = super().get_views(view_type=view_type)

        if view_type == 'web':
            view_elements = self.get_detail_view_elements()
        else:
            view_elements = self.get_mobile_detail_view_elements()

        res['fields'] = view_elements
        return res
