from odoo import models, fields, _
from odoo.tools.safe_eval import safe_eval
import base64

cms_root_request = {
    'filters': 'not request.wkf_request and request.type == "cms" and not request.parent_id',
    'states': {
        'start': {
            'start_request': {
                'key': 'start_request',
                'label': 'Gửi hồ sơ',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Huy',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'edit': {
                'key': 'edit',
                'label': 'Chinh sua',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    'any([child.user_id.id == self.env.user.id and child.status == "started" and child.active_to_noti for child in request.child_ids]) or '
                    'any([descendant.user_id.id == self.env.user.id and descendant.status == "started" and descendant.active_to_noti for descendant in self.env["request.request"].search([("parent_id", "child_of", request.id), ("id", "!=", request.id)])])'
                ]
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'add_file_attachments': {
                'key': 'add_file_attachments',
                'label': 'Bổ sung File đính kèm',
                'required': [
                    'False',  # Ẩn button này ở trạng thái Lưu nháp
                    'request._is_create_uid()'
                ]
            }
        },
        'doing': {
            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Huy',
                'required': [
                    'request._is_create_uid()',
                    'request.check_cancellable()',
                    'not any([child.status not in ["started", "doing"] for child in request.child_ids])'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_manager() or '
                    'any([child.user_id.id == self.env.user.id and child.status in ["started", "doing", "flag_reject", "rejected"] for child in request.child_ids]) or '
                    'any([descendant.user_id.id == self.env.user.id and descendant.status in ["started", "doing", "flag_reject", "rejected"] for descendant in self.env["request.request"].search([("parent_id", "child_of", request.id), ("id", "!=", request.id)])])'
                ]
            },
            'level_pass': {
                'key': 'level_pass',
                'label': 'Trinh vuot cap',
                'required': [
                    'request._is_create_uid()',
                    'request.check_level_pass()'
                ]
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tai to trinh',
                'required': []
            },
            'add_file_attachments': {
                'key': 'add_file_attachments',
                'label': 'Bổ sung File đính kèm',
                'required': [
                    'request._is_create_uid()'
                ]
            },
        },

        'closed': {
            'download_report': {
                'key': 'download_report',
                'label': 'Tai to trinh',
                'required': []
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    'request._is_create_uid() or '
                    'any([child.user_id.id == self.env.user.id for child in request.child_ids]) or '
                    'any([descendant.user_id.id == self.env.user.id for descendant in self.env["request.request"].search([("parent_id", "child_of", request.id), ("id", "!=", request.id)])])'
                ]
            },
            'department_reviews': {
                'key': 'department_reviews',
                'label': 'Danh gia phong ban',
                'required': [
                    'request.is_rating_department()'
                ]
            },
            'invite_rating': {
                'key': 'invite_rating',
                'label': 'Moi danh gia',
                'required': [
                    'request._is_create_uid()'
                ]
            }
        },
        'cancelled': {
        },
        'rejected': {
            'download_report': {
                'key': 'download_report',
                'label': 'Tai to trinh',
                'required': []
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    'request._is_create_uid() or '
                    'any([child.user_id.id == self.env.user.id for child in request.child_ids]) or '
                    'any([descendant.user_id.id == self.env.user.id and descendant.status in ["started", "doing", "flag_reject", "rejected"] for descendant in self.env["request.request"].search([("parent_id", "child_of", request.id), ("id", "!=", request.id)])])'
                ]
            }
        }
    },
}

workflow_request = {
    'filters': 'request.wkf_request or (not request.child_ids and request.is_fund_advance_approval)',
    'states': {
        'start': {
            'start_request_receipt': {
                'key': 'start_request_receipt',
                'label': 'Tiep nhan',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.active_to_noti'
                ]
            },

            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Hủy',
                'required': [
                    'not request.parent_id',
                    'request._is_create_uid() or request._is_assigned() or request._is_assign_user() or request._is_manager()',
                    'request.check_cancellable()',
                    'not any([child.status not in ["started", "doing", "flag_reject"] for child in request.child_ids])'
                ]
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    'not (self.env.user.id == request.user_id.id and request.status == "started" and not request.active_to_noti) and ('
                    '(self.env.user.id == request.user_id.id and request.active_to_noti) or '
                    '(request._is_manager() and not request.parent_id) or '
                    '(request.parent_id and request.parent_id._is_create_uid()) or '
                    '(request.public and self.env.user.current_department_id.id == request.assign_department.id) or '
                    '(request.create_uid.id == request.user_id.id and request.status == "started" and request.active_to_noti and request._is_create_uid())'
                    ')',
                    'not request.bid_request_ids.ids',
                    'not (request.parent_id and request.parent_id._is_create_uid() and request.root_request_id.type == "cms" and request.create_uid.id != request.user_id.id) or (request._is_create_uid() and request._is_assign_user()) or (request.parent_id and request.parent_id._is_create_uid())',
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    'request._is_create_uid() or '
                    '(request.parent_id and request.parent_id._is_create_uid() and not any([child.user_id.id == self.env.user.id and child.stage_id.started for child in request.child_ids])) or '
                    '(request._is_assign_user() and request.active_to_noti and not request._is_last_approval_request_in_workflow_request()) or '
                    '(any([child.user_id.id == self.env.user.id and child.status in ["started", "doing", "flag_reject"] for child in request.child_ids]) and request._is_assign_user())'
                ]
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': []
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    '(request.parent_id and request.parent_id._is_create_uid() and request.status == "started") or request.active_to_noti',
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned() or (request.parent_id and request.parent_id._is_create_uid())',
                    'request._is_allow_adjust() or (request.parent_id and request.parent_id._is_create_uid() and request.status == "started")'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': [
                    # 'request.status in ["started", "doing", "refuse_done"]',
                ]
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_approved_request_request': {
                'key': 'action_approved_request_request',
                'label': 'Duyệt hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_request_request': {
                'key': 'action_refuse_request_request',
                'label': 'Từ chối duyệt',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_save_request_request': {
                'key': 'action_save_request_request',
                'label': 'Lưu hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "save_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_after_approved_request_request': {
                'key': 'action_refuse_after_approved_request_request',
                'label': 'Hủy hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_after_approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            }
        },
        'doing': {
            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Hủy',
                'required': [
                    'not request.parent_id',
                    'request._is_create_uid() or request._is_assigned() or request._is_assign_user() or request._is_manager()',
                    'request.check_cancellable()',
                    'not any([child.status not in ["started", "doing", "flag_reject"] for child in request.child_ids])'
                ]
            },
            'action_execute_done': {
                'key': 'action_execute_done',
                'label': 'Thuc hien',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request.check_create_bid_cms()',
                    'not request.is_bid_forwarding',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            # 'action_wait_done': {
            #     'key': 'action_wait_done',
            #     'label': 'Đồng ý',
            #     'required': [
            #         'self.env.user.id == request.user_id.id',
            #         'request.active_to_noti',
            #         'not request._is_last_approval_request_in_workflow_request()'
            #     ]
            # },
            'add_file_attachments': {
                'key': 'add_file_attachments',
                'label': 'Bổ sung File đính kèm',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'action_done': {
                'key': 'action_done',
                'label': 'Phe Duyet',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request.check_create_bid_cms()',
                    'not request.is_bid_forwarding',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_create_bid_cms': {
                'key': 'action_create_bid_cms',
                'label': 'Chuyển thầu',
                'required': [
                    'request.check_create_bid_cms()',
                    'self.env.user.id == request.user_id.id'
                ]
            },

            'action_reject': {
                'key': 'action_reject',
                'label': 'Không đồng ý',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            # 'action_reject': {
            #     'key': 'action_reject',
            #     'label': 'Tra lai',
            #     'required': [
            #         'self.env.user.id == request.user_id.id',
            #         'not request.parent_stage_id.approved',
            #         'not request.bid_request_ids.ids',
            #         'not request._is_last_approval_request_in_workflow_request()'
            #     ]
            # },

            'action_reject_approve': {
                'key': 'action_reject_approve',
                'label': 'Tu choi',
                'required': [
                    'False',  # Ẩn button này
                    'self.env.user.id == request.user_id.id',
                    'request.parent_stage_id.approved',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_manager()'
                ]
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    '(self.env.user.id == request.user_id.id or request._is_manager() or (request.create_uid.id == request.user_id.id and request._is_create_uid())) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)',
                    'not request.bid_request_ids.ids',
                    'not (request.parent_id and request.parent_id._is_create_uid() and request.root_request_id.type == "cms") or (request.create_uid.id == request.user_id.id)',
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_approved_request_request': {
                'key': 'action_approved_request_request',
                'label': 'Duyệt hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_request_request': {
                'key': 'action_refuse_request_request',
                'label': 'Từ chối duyệt',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_save_request_request': {
                'key': 'action_save_request_request',
                'label': 'Lưu hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "save_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_after_approved_request_request': {
                'key': 'action_refuse_after_approved_request_request',
                'label': 'Hủy hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_after_approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            }
        },
        'waiting_done': {
            'confirm_done': {
                'key': 'confirm_done',
                'label': 'Xác nhận hoàn thành',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'reject_done': {
                'key': 'reject_done',
                'label': 'Từ chối xác nhận',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    '(request._is_create_uid() or request._is_assign_user() or request._is_manager()) and not any([child.user_id.id == self.env.user.id for child in request.child_ids])'
                ]
            }
        },
        'closed': {
            'personal_reviews': {
                'key': 'personal_reviews',
                'label': 'Danh gia',
                'required': [
                    'request.is_rating_personal()',
                    'self.env.user.id not in request.follower_ids.ids'
                ]
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': []
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    'request._is_create_uid() or any([child.user_id.id == self.env.user.id for child in request.child_ids])'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'invite_rating': {
                'key': 'invite_rating',
                'label': 'Moi danh gia',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_approved_request_request': {
                'key': 'action_approved_request_request',
                'label': 'Duyệt hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_request_request': {
                'key': 'action_refuse_request_request',
                'label': 'Từ chối duyệt',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_save_request_request': {
                'key': 'action_save_request_request',
                'label': 'Lưu hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "save_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_after_approved_request_request': {
                'key': 'action_refuse_after_approved_request_request',
                'label': 'Hủy hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_after_approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            }
        },
        'refuse_done': {
            'action_wait_done': {
                'key': 'action_wait_done',
                'label': 'Đồng ý',
                'required': [
                    'self.env.user.id == request.user_id.id'
                ]
            },
            'action_reject': {
                'key': 'action_reject',
                'label': 'Không đồng ý',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    '(request._is_create_uid() or request._is_assign_user() or request._is_manager() or any([child.user_id.id == self.env.user.id for child in request.child_ids]))'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phân công lại',
                'required': [
                    '(self.env.user.id == request.user_id.id or request._is_create_uid() or request._is_manager()) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'level_pass': {
                'key': 'level_pass',
                'label': 'Trình vượt cấp',
                'required': [
                    'request.parent_id and request.parent_id._is_create_uid()',
                    'request.check_level_pass()'
                ]
            }
        },
        'rejected': {
            'level_pass': {
                'key': 'level_pass',
                'label': 'Trình vượt cấp',
                'required': [
                    'request.parent_id and request.parent_id._is_create_uid()',
                    'request.check_level_pass()'
                ]
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': []
            }
        }
    },
}

non_workflow_request = {
    'filters': "not request.wkf_request and request.type != 'cms' and not request.child_ids.ids",
    'states': {
        'start': {
            'start_request_receipt': {
                'key': 'start_request_receipt',
                'label': 'Tiep nhan',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.active_to_noti'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_wait_done': {
                'key': 'action_wait_done',
                'label': 'Phe duyet',
                'required': [
                    'request._check_need_receive()',
                    'self.env.user.id == request.user_id.id',
                    'request.active_to_noti',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse': {
                'key': 'action_refuse',
                'label': 'Tu choi',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.active_to_noti'
                ]
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    'not request.user_id or (self.env.user.id == request.user_id.id or request._is_create_uid() or request._is_manager()) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_manager()'
                ]
            },
            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Huy',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'add_file_attachments': {
                'key': 'add_file_attachments',
                'label': 'Bổ sung File đính kèm',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'action_approved_request_request': {
                'key': 'action_approved_request_request',
                'label': 'Duyệt hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_request_request': {
                'key': 'action_refuse_request_request',
                'label': 'Từ chối duyệt',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_save_request_request': {
                'key': 'action_save_request_request',
                'label': 'Lưu hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "save_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_after_approved_request_request': {
                'key': 'action_refuse_after_approved_request_request',
                'label': 'Hủy hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_after_approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            }
        },
        'doing': {
            'action_wait_done': {
                'key': 'action_wait_done',
                'label': 'Thuc hien',
                'required': [
                    'self.env.user.id == request.user_id.id'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_reject': {
                'key': 'action_reject',
                'label': 'Tra lai',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': []
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    '((self.env.user.id == request.user_id.id and request.active_to_noti) or request._is_create_uid() or request._is_manager()) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Huy',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'add_file_attachments': {
                'key': 'add_file_attachments',
                'label': 'Bổ sung File đính kèm',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'action_approved_request_request': {
                'key': 'action_approved_request_request',
                'label': 'Duyệt hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_request_request': {
                'key': 'action_refuse_request_request',
                'label': 'Từ chối duyệt',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_save_request_request': {
                'key': 'action_save_request_request',
                'label': 'Lưu hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "save_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_after_approved_request_request': {
                'key': 'action_refuse_after_approved_request_request',
                'label': 'Hủy hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_after_approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            }
        },
        'waiting_done': {
            'confirm_done': {
                'key': 'confirm_done',
                'label': 'Xac nhan hoan thanh',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'reject_done': {
                'key': 'reject_done',
                'label': 'Tu choi xac nhan',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': []
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            }
        },
        'closed': {
            'personal_reviews': {
                'key': 'personal_reviews',
                'label': 'Danh gia',
                'required': [
                    'request.is_rating_personal()'
                ]
            },
            'invite_rating': {
                'key': 'invite_rating',
                'label': 'Moi danh gia',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_approved_request_request': {
                'key': 'action_approved_request_request',
                'label': 'Duyệt hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_request_request': {
                'key': 'action_refuse_request_request',
                'label': 'Từ chối duyệt',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_save_request_request': {
                'key': 'action_save_request_request',
                'label': 'Lưu hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "save_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_refuse_after_approved_request_request': {
                'key': 'action_refuse_after_approved_request_request',
                'label': 'Hủy hồ sơ',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'request.root_request_id.type == "cms"',
                    'request.root_request_id.flag_closed_change_status != "refuse_after_approved_request_request"',
                    'request.active_to_noti',
                    'request._is_last_approval_request_in_workflow_request()'
                ]
            }
        },
        'refuse_done': {
            'action_wait_done': {
                'key': 'action_wait_done',
                'label': 'Thuc hien',
                'required': [
                    'self.env.user.id == request.user_id.id'
                ]
            },
            'action_reject': {
                'key': 'action_reject',
                'label': 'Tra lai',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': []
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    '(self.env.user.id == request.user_id.id or request._is_create_uid() or request._is_manager()) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'action_un_private': {
                'key': 'action_un_private',
                'label': 'Công khai',
                'required': [
                    'request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            },
            'action_make_private': {
                'key': 'action_make_private',
                'label': 'Riêng tư',
                'required': [
                    'not request.is_private',
                    'request.user_id.id == self.env.user.id',
                    'request.parent_id.is_private_workflow'
                ]
            }
        },

        'cancelled': {
        }
    },
}

task_or_service_desk_root_request = {
    'filters': 'not request.wkf_request and request.type != "cms" and request.child_ids.ids and not request.parent_id.id',
    'states': {
        'start': {
            'start_request_receipt': {
                'key': 'start_request_receipt',
                'label': 'Tiếp nhận',
                'required': [
                    'request._is_assign_user()'
                ]
            },
            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Huy',
                'required': [
                    'request._is_create_uid()',
                    'request.check_cancellable()',
                    'request.child_ids'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': []
            },
            'add_file_attachments': {
                'key': 'add_file_attachments',
                'label': 'Bổ sung File đính kèm',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'action_refuse': {
                'key': 'action_refuse',
                'label': 'Tu choi',
                'required': [
                    'self.env.user.id == request.user_id.id'
                ]
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    'not request.user_id or (self.env.user.id == request.user_id.id or request._is_create_uid() or request._is_manager()) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Thêm công việc',
                'required': []
            },
        },
        'doing': {
            'action_cancel': {
                'key': 'action_cancel',
                'label': 'Huy',
                'required': [
                    'request._is_create_uid() or request._is_assign_user()',
                    'request.check_cancellable()',
                    'request.child_ids'
                ]

            },
            'action_wait_done': {
                'key': 'action_wait_done',
                'label': 'Thuc hien',
                'required': [
                    'self.env.user.id == request.user_id.id'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': []
            },
            'action_reject': {
                'key': 'action_reject',
                'label': 'Tra lai',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    '((self.env.user.id == request.user_id.id and request.active_to_noti) or request._is_create_uid() or request._is_manager()) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_manager()'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
            'add_file_attachments': {
                'key': 'add_file_attachments',
                'label': 'Bổ sung File đính kèm',
                'required': [
                    'request._is_create_uid() or request._is_assign_user()'
                ]
            }
        },
        'waiting_done': {
            'confirm_done': {
                'key': 'confirm_done',
                'label': 'Xac nhan hoan thanh',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'reject_done': {
                'key': 'reject_done',
                'label': 'Tu choi xac nhan',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_manager()'
                ]
            }
        },
        'closed': {
            'department_reviews': {
                'key': 'department_reviews',
                'label': 'Danh gia phong ban',
                'required': [
                    'request.is_rating_department()'
                ]
            },
            'personal_reviews': {
                'key': 'personal_reviews',
                'label': 'Danh gia',
                'required': [
                    'request.is_rating_personal()'
                ]
            },
            'invite_rating': {
                'key': 'invite_rating',
                'label': 'Moi danh gia',
                'required': [
                    'request._is_create_uid()'
                ]
            },
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': []
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            }
        },
        'refuse_done': {
            'action_wait_done': {
                'key': 'action_wait_done',
                'label': 'Thuc hien',
                'required': [
                    'self.env.user.id == request.user_id.id'
                ]
            },
            'update_progress': {
                'key': 'update_progress',
                'label': 'Cập nhật tiến độ',
                'required': []
            },
            'action_reject': {
                'key': 'action_reject',
                'label': 'Tra lai',
                'required': [
                    'self.env.user.id == request.user_id.id',
                    'not request._is_last_approval_request_in_workflow_request()'
                ]
            },
            'add_request': {
                'key': 'add_request',
                'label': 'Them cong viec',
                'required': []
            },
            'action_reassign': {
                'key': 'action_reassign',
                'label': 'Phan cong lai',
                'required': [
                    '(self.env.user.id == request.user_id.id or request._is_create_uid() or request._is_manager()) or (request.public and self.env.user.current_department_id.id == request.assign_department.id)'
                ]
            },
            'adjust_sla': {
                'key': 'adjust_sla',
                'label': 'Điều chỉnh SLA',
                'required': [
                    'request._is_create_uid() or request._is_assign_user() or request._is_assigned()',
                    'request._is_allow_adjust()'
                ]
            },
        },
        'cancelled': {
        },
        'rejected': {
            'download_report': {
                'key': 'download_report',
                'label': 'Tải tờ trình',
                'required': []
            }
        }
    },
}

# Mô tả:
#      'cms_root_request': Hồ sơ gốc
#      'workflow_request': Hồ sơ/Công việc/Dịch vụ sinh ra từ workflow
#      'non_workflow_request': Công việc đơn lẻ KHôNG sinh ra từ wkf
#      'task_or_service_desk_root_request': Công việc or dịch vụ gốc có workflow

CONFIG_BUTTON_VISIBLE = {
    'cms_root_request': cms_root_request,
    'workflow_request': workflow_request,
    'non_workflow_request': non_workflow_request,
    'task_or_service_desk_root_request': task_or_service_desk_root_request
}


# Bỏ 2 nút từ chối và không đồng ý (Trả lại) theo feature 6354

class RequestRequest(models.Model):
    _inherit = "request.request"

    is_private = fields.Boolean(string='Private', default=False)

    #
    # def action_un_private(self):
    #     for rec in self:
    #         rec.is_private = True
    #
    # def action_make_private(self):
    #     for rec in self:
    #         rec.is_private = False

    def check_cancellable(self):
        """
        Check a request whether cancellable or not
        @return:
        """
        return self.status not in ('closed', 'flag_cancel', 'flag_reject')
        # result = True
        # for child in self.child_ids:
        #     if child.child_count == 0:
        #         if child.status not in ['started', 'flag_reject']:
        #             return False
        #     else:
        #         result = result and child.check_cancellable()
        # return result

    def get_style_by_status(self, default={}):
        """
        Caching style by mutable default value
        @param default:
        @return:
        """
        if self.env.context.get('refresh_cache'):
            default.clear()
        if not default:
            state_style_list = self.env['access.info.screen'].get_states('request.request', 'detail_request')
            state_style_dict = dict((s['code'], s) for s in state_style_list)
            default.update(**state_style_dict)

        return default.get(self.status, {}).copy()

    def _is_allow_adjust(self):
        self.ensure_one()
        if self.child_ids or self.closed or self.flag_cancel:
            return False
        if any([not closed for closed in self.prev_request_ids.mapped('closed')]):
            return False
        if self.bid_request_ids.ids:
            return False
        return True

    def _is_create_uid(self):
        self.ensure_one()
        return self.create_uid.id == self.env.user.id or \
            (self.s_user_id.id == self.env.user.id and self.type in ('task', 'project'))

    def _is_assigned(self):
        self.ensure_one()
        return self.s_user_id.id == self.env.user.id

    def _is_assign_user(self):
        self.ensure_one()
        return self.user_id.id == self.env.user.id

    def _is_manager(self):
        self.ensure_one()
        assign_department = self.assign_department
        if not assign_department:
            return False

        department_roles = self.env.user.department_role_ids.filtered(
            lambda g: g.department_id.id == assign_department.id)
        if not department_roles.ids:
            return False
        # group_manager = self.env.ref('sz2_servicedesk_customize.bas_group_department_manager')
        # group_leader = self.env.ref('sz2_servicedesk_customize.bas_group_leader')
        permission_leader_id = self.env.ref(
            'sz2_servicedesk_customize.res_permissions_request_access_child_department_request').id
        permission_manager_id = self.env.ref(
            'sz2_servicedesk_customize.res_permissions_request_access_department_request').id
        permission_user_id = self.env.ref('sz2_servicedesk_customize.res_permissions_request_general').id
        for d_r in department_roles:
            if permission_leader_id in d_r.role_id.permission_ids.ids or permission_manager_id in d_r.role_id.permission_ids.ids:
                return True
        else:
            return False
        #
        # # thêm đoạn check quyền kế thường
        # for g in self.env.user.group_department_ids:
        #     if g.department_id == assign_department:
        #         if g.group_id == department_manager:
        #             return True
        #         else:
        #             #lấy những thằng res_groups_implied_rel có group_id bằng thằng trên
        #             self.env.cr.execute("SELECT gid FROM res_groups_implied_rel where hid = %s" % department_manager.id)
        #             ids = self.env.cr.dictfetchall()
        #             if ids:
        #                 for id in ids:
        #                     if id['gid'] == g.group_id.id:
        #                         return True
        #
        # assign_department_parent = [assign_department.id, assign_department.parent_id.id]
        #
        # if not assign_department_parent:
        #     return False
        #
        # group_leader = self.env.ref('sz2_servicedesk_customize.bas_group_leader')
        # for g in self.env.user.group_department_ids:
        #     if g.department_id.id in assign_department_parent:
        #         if g.group_id == group_leader:
        #             return True
        #         else:
        #             #lấy những thằng res_groups_implied_rel có group_id bằng thằng trên
        #             self.env.cr.execute("SELECT gid FROM res_groups_implied_rel where hid = %s" % group_leader.id)
        #             ids = self.env.cr.dictfetchall()
        #             if ids:
        #                 for id in ids:
        #                     if id['gid'] == g.group_id.id:
        #                         return True
        # return False

    def check_level_pass(self):
        self.ensure_one()

        if self.status not in ["doing"]:
            return False

        if not self._is_create_uid():
            return False

        reject_childs = self.search(
            [('status', '=', 'flag_reject'), ('parent_id', 'child_of', self.id)]
        ).filtered(lambda r: r.next_request_ids)

        if not reject_childs:
            return False
        return True

    def get_view_state(self):
        """

        @return:
        """
        if self.stage_id.started:
            return 'start'
        elif self.stage_id.flag_reject and self.stage_id.flag_cancel:
            return 'rejected'
        elif self.stage_id.flag_cancel:
            return 'cancelled'
        elif self.stage_id.refuse_done:
            return 'refuse_done'
        elif self.stage_id.waiting_done:
            return 'waiting_done'
        elif self.stage_id.closed:
            return 'closed'
            # if self.root_request_id.flag_closed_change_status == "approved_request_request":
            #     return "approved_request_request"
            # elif self.root_request_id.flag_closed_change_status == "refuse_request_request":
            #     return "refuse_request_request"
            # elif self.root_request_id.flag_closed_change_status == "save_request_request":
            #     return "save_request_request"
            # elif self.root_request_id.flag_closed_change_status == "refuse_after_approved_request_request":
            #     return "refuse_after_approved_request_request"
            # else:
            #     return 'closed'
        else:
            return 'doing'

    def get_views(self, view_type='web'):
        self.ensure_one()

        # current_department_id = self.env.user.current_department_id

        # groups = self.env.user.department_role_ids.filtered(lambda g: g.department_id == current_department_id)
        # group = groups and groups[0] or False
        #
        # if not group:
        #     return {
        #         'RESULT': False,
        #         'MESSAGE': 'User is not assigned to any group !'
        #     }
        screen_code = 'detail_request'
        permissions = self.env.user.get_user_permissions()

        button_configs = self.env['access.info.screen'].sudo().get_buttons(
            permissions, 'request.request', screen_code, self.status)

        buttons = button_configs[view_type]
        buttons = dict((b['key'], b) for b in buttons).values()

        eval_context = {
            'request': self,
            'self': self
        }

        request_type_config = None
        config_key = ''
        for config_key in CONFIG_BUTTON_VISIBLE.keys():
            config = CONFIG_BUTTON_VISIBLE[config_key]
            filters = config['filters']

            if not filters:
                request_type_config = config
                break
            if safe_eval(filters, eval_context):
                # if eval(filters):
                request_type_config = config['states'].get(self.get_view_state(), {})
                break

        if request_type_config is None:
            return {
                'RESULT': False,
                'MESSAGE': 'Config for request not found!'
            }

        old_button_approved = False
        filter_buttons = []
        is_last_request = self._is_last_approval_request()
        for button in buttons:
            button_key = button['key']
            # Nếu trạng thái là Lưu hồ sơ thì ko có button Mời đánh giá (SUAP-1107)
            if self.status == 'closed' and self.flag_closed_change_status == "save_request_request" and button_key == 'invite_rating':
                continue
            # ẩn nút "Lưu hồ sơ" (SUAP-1168)
            if button_key == 'action_save_request_request':
                continue
            # ẩn nút "Hủy sau duyệt" (SUAP-1435)
            if button_key == 'action_refuse_after_approved_request_request':
                continue
            if button_key == 'add_request' and self.status == 'closed' and self.flag_closed_change_status != "save_request_request":
                continue
            # Button Tiến độ công việc hiện tại CHỈ hiển thị ở các trạng thái Đang thực hiện/Thực hiện lại
            if button_key == 'update_progress':
                if self.status not in ('doing', 'refuse_done'):
                    continue
                # Không hiển thị nút Cập nhật tiến độ cho Task cha (có task con)
                if self.child_ids:
                    continue
                # ADDED: Chỉ người tạo, người thực hiện, hoặc quản lý trực tiếp mới thấy
                if not (self._is_create_uid() or self._is_assign_user() or self._is_manager()):
                    continue
            # Nếu là công việc cuối cùng  => không có button "Gửi kqua"
            if is_last_request and button_key == 'action_done':
                continue

            button_config = request_type_config.get(button_key)

            if not button_config:
                # filter_buttons.append(button)
                continue

            # Button Đồng ý: CHỈ hiển thị ở Đang thực hiện (doing) VÀ Thực hiện lại (refuse_done)
            if button_key == 'action_wait_done' and self.status not in ('doing', 'refuse_done'):
                continue

            # Button Hủy: CHỈ hiển thị ở task cha trong trạng thái Chờ tiếp nhận, Cần tiếp nhận và Đang thực hiện
            # if button_key == 'action_cancel':
            #     if not self.child_ids or self.status not in ('started', 'doing'):
            #         continue

            # Button Bổ sung File đính kèm: ẨN khi người tạo xem task con (wkf_request)
            if button_key == 'add_file_attachments':
                # Nếu là workflow request (task con) và user là người tạo => ẩn button
                if self.wkf_request and self._is_create_uid():
                    continue

            # CHỈ hiển thị ở trạng thái Đang thực hiện
            only_doing = (
                'action_refuse_request_request',  # Từ chối duyệt
                'action_approved_request_request',  # Duyệt tờ trình
                'action_refuse',  # Từ chối
            )

            if button_key in only_doing and self.status != 'doing':
                continue

            required = button_config.get('required', [])
            if button['key'] in ('action_done', 'action_wait_done') and self.status == 'started':
                if self.parent_stage_id.approved:
                    button['name'] = 'Phê duyệt'
                    # old_button_approved = button
                else:
                    button['name'] = 'Đồng ý'
            if not required:
                if button['key'] in ('action_done', 'action_wait_done') and self.status == 'started':
                    filter_buttons.insert(2, button)
                else:
                    filter_buttons.append(button)
                continue

            # check = True

            # for condition in required:
            #     check = eval(condition)
            if not all([safe_eval(condition, eval_context) for condition in required]):
                continue
            if button['key'] in ('action_done', 'action_wait_done') and self.status == 'started':
                filter_buttons.insert(2, button)
            else:
                filter_buttons.append(button)

        #   Xóa nút phê duyệt do trùng với nút duyệt hồ sơ ở tính năng mới
        # if old_button_approved and old_button_approved in filter_buttons:
        #     filter_buttons.remove(old_button_approved)

        return {
            'buttons': filter_buttons,
            'request_type': config_key,
        }

    def _get_allowed_actions(self):
        """

        @return:
        """

        allowed_actions = []

        eval_context = {
            'request': self,
            'self': self
        }

        # displaying_button_config = False
        for key, config in CONFIG_BUTTON_VISIBLE.items():
            if safe_eval(config['filters'], eval_context):
                displaying_button_config = config
                break
        else:
            return []

        button_keys = displaying_button_config['states'].get(self.get_view_state(), {})

        for key in button_keys:
            required = button_keys[key].get('required', [])
            if not required:
                allowed_actions.append(key)
                continue
            if all([safe_eval(condition, eval_context) for condition in required]):
                allowed_actions.append(key)

        return allowed_actions

    def _check_permit_action(self, actions):
        """

        @param actions: string or list of string
        @return:
        """
        if isinstance(actions, str):
            actions = [actions]
        allowed_actions = self._get_allowed_actions()
        if (self.status in ['started',
                            'doing'] and self.root_request_id.flag_closed_change_status == 'closed') or self.status == 'closed':
            allowed_actions.extend(['action_done', 'action_execute_done', 'start_request', 'start_request_receipt'])
        return any([action in allowed_actions for action in actions])

    def _check_common_request_security(self):
        """
        TODO: implement action's permission for users and group user
        @return:
        """
        return True

    def _check_request_security(self, actions=None):
        """
        Check security for `request` on actions
        @param actions: string or list of string
        @return:
        """
        if not self.ids:
            return True
        # Always allow superuser & administrator to do any action on request
        if self.env.user.id in (1, 2) or self.env.context.get('force_do_action', False):
            # We need to hardcode superuser (1) & administrator (2) for better performance
            return True

        if not (self._check_permit_action(actions) if actions else True) and self._check_common_request_security():
            raise PermissionError('Bạn không có quyền thực hiện hành động này! (Công việc: %s_%s - Hành động: %s)'
                                  % (self.name, self.category_id.name, str(actions)))

        return True

    # def create_request(self, api_vals, user, token):
    #     """
    #
    #     @param api_vals:
    #     @param user:
    #     @param token:
    #     @return:
    #     """
    #     return super(RequestRequest, self.with_context(force_do_action=True)).create_request(api_vals, user, token)

    def _action_start(self):
        """

        @return:
        """
        self._check_request_security(['start_request', 'start_request_receipt'])
        return super(RequestRequest, self.with_context(force_do_action=True))._action_start()

    def _action_close(self, reason=None):
        """

        @param reason:
        @return:
        """
        if self.status == 'waiting_done':
            self._check_request_security(['confirm_done'])
        else:
            self._check_request_security(['action_done', 'action_execute_done'])
        return super(RequestRequest, self.with_context(force_do_action=True))._action_close(reason)

    def _action_auto_close_parent_request(self):
        """

        @return:
        """
        return super(RequestRequest, self.with_context(force_do_action=True))._action_auto_close_parent_request()

    def _action_reject_root(self, reason=False):
        """

        @param reason:
        @return:
        """
        return super(RequestRequest, self.with_context(force_do_action=True))._action_reject_root(reason)

    def action_waiting_done(self, wait_done_reason='', **kwargs):
        """

        @param wait_done_reason:
        @return: 
        """
        self.ensure_one()
        self._check_request_security(['action_wait_done'])
        return super(RequestRequest, self.with_context(force_do_action=True)).action_waiting_done(wait_done_reason,
                                                                                                  **kwargs)

    def _action_reject(self, reason=False):
        """

        @param reason:
        @return:
        """
        self._check_request_security(['action_reject', 'action_refuse', 'action_reject_approve'])
        return super(RequestRequest, self.with_context(force_do_action=True))._action_reject(reason)

    def action_refuse_done(self, comment=None):
        """
        Not accept the work is done
        @param comment:
        @return:
        """
        self.ensure_one()
        self._check_request_security(['reject_done'])
        return super(RequestRequest, self.with_context(force_do_action=True)).action_refuse_done(comment)

    def action_reasign(self, user_id, request_ids, comment, assign_department, *args, **kwargs):
        """

        @param user_id:
        @param request_ids:
        @param comment:
        @param assign_department:
        @return:
        """
        if isinstance(request_ids, int):
            request_ids = [request_ids]
        requests = self.search([('id', 'in', request_ids)])
        for request in requests:
            request._check_request_security('action_reassign')

        return super(RequestRequest, self.with_context(force_do_action=True)).action_reasign(
            user_id, request_ids, comment, assign_department, *args, **kwargs)

    def offer_change_deadline(self, deadline_date, reason=False):
        """

        @param deadline_date:
        @param reason:
        @return:
        """
        self._check_request_security('adjust_sla')
        return super(RequestRequest, self).offer_change_deadline(deadline_date, reason)

    def get_rating_user_id(self):
        return self.next_request_ids.mapped('user_id').ids

    def is_rating_personal(self):
        # if self.for_rating_user is True and not self.done_rating_ids:
        #     if self.wkf_request:
        #         if self.env.user.id in self.get_rating_user_id():
        #             return True
        #     else:
        #         if self.env.user.id in (self.created_by_id.id, self.s_user_id.id, self.hr_rate_id.id):
        #             return True
        # check thêm điều kiện nhân viên đó có được đánh giá công việc
        request_rating = self.env['request.rating'].search(
            [('request_id', '=', self.id), ('reviewer_id', '=', self.env.user.id), ('state', '=', 'draft')])
        if len(request_rating) > 0:
            return True
        return False

    def is_rating_department(self):
        if self.for_rating_department is True:
            if not self.done_rating_ids or self.done_rating_ids and \
                    list(set(self.child_ids._get_leafs().mapped('assign_department').org_level_4.ids) - set(
                        self.done_rating_ids.mapped('reviewee_department_id').ids)):
                if self.env.user.id in (
                        self.created_by_id.id, self.get_rating_user_id(), self.s_user_id.id, self.hr_rate_id.id):
                    return True
        return False
