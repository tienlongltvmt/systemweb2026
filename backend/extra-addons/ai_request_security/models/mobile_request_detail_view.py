from odoo import models, fields, _, api


CMS_CONFIG_VIEW_ELEMENT_VISIBLE = {
    'mobile_cms_content_block': {
        'label': 'Khối view Thông tin hồ sơ',
        'key': 'mobile_cms_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_final_opinion_block': {
        'label': 'Khối view Nội dung ý kiến cuối cùng',
        'key': 'mobile_final_opinion_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["closed", "flag_reject"]',
                    'not request.parent_id or request.is_last_request_by_actual_completion_date()'
                ],
                'options': []
            },
        ]
    },
    'mobile_hr_info_block': {
        'label': 'Khối view Thông tin nhân sự',
        'key': 'mobile_hr_info_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_process_result_tab': {
        'label': 'Tab Kết quả xử lý',
        'key': 'mobile_process_result_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["doing", "closed", "flag_reject", "flag_cancel"] or (request.status in ["started"] and request.parent_id)',
                ],
                'options': []
            },
        ]
    },
    'mobile_attachment_tab': {
        'label': 'Tab File đính kèm',
        'key': 'mobile_attachment_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_discuss_content_tab': {
        'label': 'Tab Nội dung trao đổi',
        'key': 'mobile_discuss_content_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_additional_info_tab': {
        'label': 'Tab Thông tin bổ sung',
        'key': 'mobile_additional_info_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                    'request.is_fund_request',
                ],
                'options': []
            },
        ]
    },
    'mobile_chat_group_tab': {
        'label': 'Tab Nhóm trao đổi',
        'key': 'mobile_chat_group_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_fund_info_tab': {
        'label': 'Tab Thông tin Ngân Sách',
        'key': 'mobile_fund_info_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel"]',
                    'request.is_fund_request',
                ],
                'options': []
            },
        ]
    },
    'mobile_rating_tab': {
        'label': 'Đánh giá',
        'key': 'mobile_rating_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["closed"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_task_service_desk_block': {
        'label': 'Khối view Thông tin công việc/dịch vụ',
        'key': 'mobile_task_service_desk_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in []',
                ],
                'options': []
            },
        ]
    },

}

TASK_SERVICE_DESK_CONFIG_VIEW_ELEMENT_VISIBLE = {
    'mobile_task_service_desk_block': {
        'label': 'Khối view Thông tin công việc/dịch vụ',
        'key': 'mobile_task_service_desk_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_final_opinion_block': {
        'label': 'Khối view Nội dung ý kiến cuối cùng',
        'key': 'mobile_final_opinion_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["closed", "flag_reject"]',
                    'not request.parent_id or request.is_last_request_by_actual_completion_date()',
                    'request.parent_id or request.child_ids'
                ],
                'options': []
            },
        ]
    },
    'mobile_hr_info_block': {
        'label': 'Khối view Thông tin nhân sự',
        'key': 'mobile_hr_info_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_process_result_tab': {
        'label': 'Tab Kết quả xử lý',
        'key': 'mobile_process_result_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_attachment_tab': {
        'label': 'Tab File đính kèm',
        'key': 'mobile_attachment_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_discuss_content_tab': {
        'label': 'Tab Nội dung trao đổi',
        'key': 'mobile_discuss_content_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_additional_info_tab': {
        'label': 'Tab Thông tin bổ sung',
        'key': 'mobile_additional_info_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in []',
                ],
                'options': []
            },
        ]
    },
    'mobile_chat_group_tab': {
        'label': 'Tab Nhóm trao đổi',
        'key': 'mobile_chat_group_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["started", "doing", "closed", "flag_reject", "flag_cancel", "refuse_done", "waiting_done"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_fund_info_tab': {
        'label': 'Tab Thông tin Ngân Sách',
        'key': 'mobile_fund_info_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in []',
                    'request.is_fund_request',
                ],
                'options': []
            },
        ]
    },
    'mobile_rating_tab': {
        'label': 'Đánh giá',
        'key': 'mobile_rating_tab',
        'show_conditions': [
            {
                'required': [
                    'request.status in ["closed"]',
                ],
                'options': []
            },
        ]
    },
    'mobile_cms_content_block': {
        'label': 'Khối view Thông tin hồ sơ',
        'key': 'mobile_cms_content_block',
        'show_conditions': [
            {
                'required': [
                    'request.status in []',
                ],
                'options': []
            },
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

    def is_last_request(self):
        self.ensure_one()

        if self.child_ids:
            return False

        if self.next_request_ids:
            return False

        if self._is_additional_request():
            return False

        return True

    def is_last_request_by_actual_completion_date(self):
        self.ensure_one()

        if not self.is_last_request():
            return False

        last_requests = self.root_request_id.child_ids.filtered(
            lambda r: r.is_last_request() and r.actual_completion_date
        ).sorted(lambda r: r.actual_completion_date, reverse=True)

        if not last_requests:
            return True

        return last_requests[0] == self

    def get_mobile_detail_view_elements(self):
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
        elements = element_configs['mobile']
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
