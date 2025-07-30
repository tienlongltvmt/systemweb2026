# -*- coding: utf-8 -*-
import uuid
from odoo import fields, models, api, _
import logging
import base64
from datetime import datetime, timedelta, timezone

_logger = logging.getLogger(__name__)


class BasBudgetSubmissionReason(models.Model):
    _inherit = "budget.submission.reason"

    # Lấy thông tin lý do trình ngân sách
    def get_budget_submission_reason(self, user, limit, page):
        budget_submission_reason = self.search([], order='id desc')
        list_budget_submission_reason = []
        # list_task_order = []
        number_page = int(len(budget_submission_reason) / limit)
        if len(budget_submission_reason) % limit != 0:
            number_page += 1
        if page == 1 and len(budget_submission_reason) == 1:
            for r in budget_submission_reason[:1]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_submission_reason.append(res)
        if page == 1 and len(budget_submission_reason) >= limit and len(budget_submission_reason) != 1:
            for r in budget_submission_reason[:limit]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_submission_reason.append(res)
        if page == 1 and len(budget_submission_reason) < limit and len(budget_submission_reason) != 1:
            for r in budget_submission_reason:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_submission_reason.append(res)
        if page > 1 and page <= number_page and page * limit < len(budget_submission_reason) and len(budget_submission_reason) != 1:
            for r in budget_submission_reason[(page - 1) * limit: page * limit]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_submission_reason.append(res)
        if page > 1 and page <= number_page and page * limit >= len(budget_submission_reason) and len(budget_submission_reason) != 1:
            for r in budget_submission_reason[(page - 1) * limit:]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_submission_reason.append(res)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Lấy danh sách lý do trình NS thành công!'),
            'list_task': list_budget_submission_reason,
            'total_record': len(budget_submission_reason),
        }
        if not list_budget_submission_reason:
            return_data['last_page'] = True
        if list_budget_submission_reason and budget_submission_reason:
            if list_budget_submission_reason[-1]['id'] == budget_submission_reason[-1].id:
                return_data['last_page'] = True
        return return_data

    # Lấy thông tin loại ngân sách
    def get_budget_fund_type(self, user):
        fund_type_select = self.env['request.request']._fields['fund_type'].selection
        fund_type_list = [i[0] for i in fund_type_select]
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Lấy thông tin loại ngân sách thành công!'),
            'fund_type_list': fund_type_list
        }
        return return_data

    # Lấy thông tin lý do trình ngân sách
    def get_budget_document_type(self, user, limit, page):
        budget_document_type = self.env['bas.document.type'].search([], order='id desc')
        list_budget_document_type = []
        # list_task_order = []
        number_page = int(len(budget_document_type) / limit)
        if len(budget_document_type) % limit != 0:
            number_page += 1
        if page == 1 and len(budget_document_type) == 1:
            for r in budget_document_type[:1]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_document_type.append(res)
        if page == 1 and len(budget_document_type) >= limit and len(budget_document_type) != 1:
            for r in budget_document_type[:limit]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_document_type.append(res)
        if page == 1 and len(budget_document_type) < limit and len(budget_document_type) != 1:
            for r in budget_document_type:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_document_type.append(res)
        if page > 1 and page <= number_page and page * limit < len(budget_document_type) and len(budget_document_type) != 1:
            for r in budget_document_type[(page - 1) * limit: page * limit]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_document_type.append(res)
        if page > 1 and page <= number_page and page * limit >= len(budget_document_type) and len(budget_document_type) != 1:
            for r in budget_document_type[(page - 1) * limit:]:
                res = {
                    'id': r.id,
                    'name': r.name or '',
                }
                list_budget_document_type.append(res)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Lấy danh sách loại hồ sơ thành công!'),
            'list_task': list_budget_document_type,
            'total_record': len(budget_document_type),
        }
        if not list_budget_document_type:
            return_data['last_page'] = True
        if list_budget_document_type and budget_document_type:
            if list_budget_document_type[-1]['id'] == budget_document_type[-1].id:
                return_data['last_page'] = True
        return return_data

