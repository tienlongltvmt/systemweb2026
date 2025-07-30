# -*- coding: utf-8 -*-
from odoo import fields, models, api, _
from datetime import datetime, timedelta, timezone
from odoo.osv import expression


class RequestRequest(models.Model):
    _inherit = "request.request"

    @api.model
    def search(self, args, offset=0, limit=None, order=None, count=False):
        args = args or []

        if self.env.context.get('filter_active_to_noti'):
            args = expression.AND([[('active_to_noti', '=', True)], args])

        return super(RequestRequest, self).search(args, offset=offset, limit=limit, order=order, count=count)


class FundCenter(models.Model):
    _inherit = "fund.center"

    def _prepare_request_vals(self, r, process, user_attachment_url, create_attachment_url, res_not_limit):
        """

        @param r:
        @param process:
        @param user_attachment_url:
        @param create_attachment_url:
        @param res_not_limit:
        @return:
        """

        base_url = self.env['ir.config_parameter'].get_param('web.base.url')
        base_image_url = base_url + '/api/image/user_avatar/%s'
        return {
            'id': r.id,
            'name': r.name or '',
            'name_request': r.name_request or '',
            'state': r.stage_id.name or '',
            'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
            'bas_limit_time': r.bas_limit_time or 0,
            'state_color': r.stage_id.res_bg_color or '',
            'type': r.type or '',
            'process': process,
            'started': r.started,
            'closed': r.closed,
            'flag_active': r.flag_active,
            'flag_cancel': r.flag_cancel,
            'flag_reject': r.flag_reject,
            'waiting_done': r.waiting_done,
            'refuse_done': r.refuse_done,
            'flag_approved': r.flag_approved,
            'request_type': r.type,
            'user_id': r.user_id.id if r.user_id else -1,
            'user_id_status': r.get_user_id_status(),
            'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
            'created_by_id': r.created_by_id.id if r.created_by_id else -1,
            'created_by_status': r.get_created_by_status(),
            'count_request': len(res_not_limit) if res_not_limit else 0,
            'create_by_name': r.created_by_id.name if r.created_by_id else '',
            'create_by_avatar_url': create_attachment_url,
            'author_department_name': r.author_department_id.name or '',
            'user_name': r.user_id.name if r.user_id else '',
            'user_avatar_url': user_attachment_url,
            'user': {
                'id': r.user_id.id,
                'email': r.user_id.employee_id.work_email,
                'avatar': r.user_id.id and base_image_url % (r.user_id.id or -1) or None

            },
            'create_uid': {
                'id': r.create_uid.id,
                'email': r.create_uid.employee_id.work_email,
                'avatar': r.create_uid.id and base_image_url % (r.create_uid.id or -1) or None
            },
            'assign_department_name': r.assign_department.name or '',
            'impact_id': r.default_impact or '',
            'urgency_id': r.default_urgency or '',
            'security_level': r.security_level or '',
            'sub_request': 0,
            'parent_id': r.parent_id.id,
            'count_sub_request': len(r.child_ids.ids),
            'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
            'work_email_create': r.created_by_id.employee_id.work_email or '',
            'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
            'work_email_user': r.user_id.employee_id.work_email or '',
            'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
        }

    # Lấy thông tin đơn vị nhận NS
    def get_fund_center_info(self, user, limit, page):
        fund_centers = self.sudo().search([], order='id desc')
        list_fund_center_order = []
        number_page = int((len(fund_centers) / limit))
        if len(fund_centers) % limit != 0:
            number_page += 1
        if page == 1 and len(fund_centers) == 1:
            # list_fund_center_order = fund_centers[:1]
            for d in fund_centers[:1]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'department_id': d.department_id.id}
                list_fund_center_order.append(val)
        if page == 1 and len(fund_centers) >= limit and len(fund_centers) != 1:
            # list_fund_center_order = fund_centers[:limit]
            for d in fund_centers[:limit]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'department_id': d.department_id.id}
                list_fund_center_order.append(val)
        if page == 1 and len(fund_centers) < limit and len(fund_centers) != 1:
            # list_fund_center_order = list_fund_center
            for d in fund_centers:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'department_id': d.department_id.id}
                list_fund_center_order.append(val)
        if page > 1 and page <= number_page and page * limit < len(fund_centers) and len(fund_centers) != 1:
            # list_fund_center_order = fund_centers[(page - 1) * limit: page * limit]
            for d in fund_centers[(page - 1) * limit: page * limit]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'department_id': d.department_id.id}
                list_fund_center_order.append(val)
        if page > 1 and page <= number_page and page * limit >= len(fund_centers) and len(fund_centers) != 1:
            # list_fund_center_order = fund_centers[(page - 1) * limit:]
            for d in fund_centers[(page - 1) * limit:]:
                val = {'id': d.id, 'name': d.name or '', 'code': d.code or '', 'department_id': d.department_id.id}
                list_fund_center_order.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Get fund center info successfully'),
            'list_fund_center': list_fund_center_order,
            'total_record': len(fund_centers)
        }
        if not list_fund_center_order:
            return_data['last_page'] = True
        if list_fund_center_order and fund_centers:
            if list_fund_center_order[-1]['id'] == fund_centers[-1].id:
                return_data['last_page'] = True
        return return_data

    # hành động tìm kiếm trên app
    def action_search(self, model, key, limit, page, user, filter_domain_service, filter_domain_type, filter_domain_ad,
                      filter_domain_pbct, filter_domain_request, filter_domain_project, type, hr_rate_id, type_menu,
                      filter_domain_created_by_id, filter_domain_user_id, filter_domain_urgency_id,
                      filter_domain_important_id, filter_domain_status, deadline_from_date, deadline_to_date, sort_by,
                      flag_sort, flag_statistic, flag_search_rq, request_type_id=False):
        """

        :param model:
        :param key:
        :param limit:
        :param page:
        :param user:
        :param filter_domain_service:
        :param filter_domain_type:
        :param filter_domain_ad:
        :param filter_domain_pbct:
        :param filter_domain_request:
        :param filter_domain_project:
        :param type:
        :param hr_rate_id:
        :param type_menu:
        :param filter_domain_created_by_id:
        :param filter_domain_user_id:
        :param filter_domain_urgency_id:
        :param filter_domain_important_id:
        :param filter_domain_status:
        :param deadline_from_date:
        :param deadline_to_date:
        :param sort_by:
        :param flag_sort:
        :param flag_statistic:
        :param flag_search_rq:
        :param request_type_id:
        :return:
        Note:
        #5897: add request_type_id for search department org_level > 6 in case request_type undefined.
        """
        result = []
        model_obj = self.env[model]
        if model == 'request.request':
            # noway, Don't know what kind of shit in their brains
            model_obj = self.env[model].with_context(filter_active_to_noti=1)
            # tam thoi tra ve sub_request = 0 do chua co cach tinh, TA confirm
            if filter_domain_request == 'received':
                if flag_statistic:
                    domain = [('user_id', '=', user.id), ('closed', '=', False),
                              ('flag_active', '=', False), ('flag_reject', '=', False), ('flag_cancel', '=', False),
                              '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                elif flag_search_rq:
                    domain = ['|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                else:
                    domain = [('user_id', '=', user.id), ('closed', '=', False), '|', ('name', 'ilike', key),
                              ('name_request', 'ilike', key)]

                if filter_domain_created_by_id:
                    domain += [('created_by_id', '=', filter_domain_created_by_id)]
                if filter_domain_user_id:
                    domain += [('user_id', '=', filter_domain_user_id)]
                if filter_domain_urgency_id:
                    domain += [('default_urgency', 'in', filter_domain_urgency_id)]
                if filter_domain_important_id:
                    domain += [('default_impact', 'in', filter_domain_important_id)]
                if filter_domain_status:
                    field = model_obj._fields.get(filter_domain_status)
                    if field:
                        domain += [(field.name, '=', True)]
                if deadline_from_date:
                    domain += [('deadline_date', '>=', deadline_from_date)]
                if deadline_to_date:
                    domain += [('deadline_date', '<=', deadline_to_date)]
                if type_menu:
                    domain += [('type', 'in', type_menu)]
                # res = model_obj.sudo().search(domain, limit=limit, order='id desc')
                if sort_by and flag_sort:
                    reverse = False
                    if flag_sort == 'desc':
                        reverse = True
                    if sort_by == 'name':
                        res_not_limit = model_obj.sudo().search(domain, order='name %s' % flag_sort)
                    elif sort_by == 'name_request':
                        res_not_limit = model_obj.sudo().search(domain, order='name_request %s' % flag_sort)
                    elif sort_by == 'bas_limit_time':
                        res_not_limit = model_obj.sudo().search(domain, order='bas_limit_time %s' % flag_sort)
                    elif sort_by == 'deadline_date':
                        res_not_limit = model_obj.sudo().search(domain, order='deadline_date %s' % flag_sort)
                    elif sort_by == 'state':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.stage_id.name, reverse=reverse)
                    elif sort_by == 'create_by_name':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.created_by_id.name, reverse=reverse)
                    elif sort_by == 'user_name':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.user_id.name, reverse=reverse)
                    elif sort_by == 'category_id':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.category_id.name, reverse=reverse)
                    else:
                        res_not_limit = model_obj.sudo().search(domain, order='id desc')
                else:
                    res_not_limit = model_obj.sudo().search(domain, order='id desc')
                if flag_search_rq:
                    # rule_ids = user.get_rule()
                    if self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_access_child_department_request'):
                        res_not_limit = res_not_limit.filtered(lambda l: user.current_department_id in [l.assign_department, l.assign_department.parent_id])
                    elif self.env.user.has_permission(
                        'sz2_servicedesk_customize.res_permissions_request_access_department_request'):
                        res_not_limit = res_not_limit.filtered(lambda l: user.current_department_id == l.assign_department)
                    elif self.env.user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
                        res_not_limit = res_not_limit.filtered(lambda l: user == l.user_id)
                    else:
                        res_not_limit = self.env['request.request']
                number_page = int(len(res_not_limit) / limit)
                if len(res_not_limit) % limit != 0:
                    number_page += 1
                if page == 1 and len(res_not_limit) == 1:
                    for r in res_not_limit[:1]:
                        web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        # create_ir_att_url = create_attachment.local_url
                        # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        # user_ir_att_url = user_attachment.local_url
                        # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url, res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                    for r in res_not_limit[:limit]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                    for r in res_not_limit:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(res_not_limit) != 1:
                    for r in res_not_limit[(page - 1) * limit: page * limit]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(res_not_limit) != 1:
                    for r in res_not_limit[(page - 1) * limit:]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)

            if filter_domain_request == 'created':
                if flag_statistic:
                    domain = [('created_by_id', '=', user.id), ('closed', '=', False),
                              ('flag_active', '=', False), ('flag_reject', '=', False), ('flag_cancel', '=', False),
                              '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                elif flag_search_rq:
                    domain = ['|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                else:
                    domain = [('created_by_id', '=', user.id), ('closed', '=', False), '|', ('name', 'ilike', key),
                              ('name_request', 'ilike', key)]

                if filter_domain_created_by_id:
                    domain += [('created_by_id', '=', filter_domain_created_by_id)]
                if filter_domain_user_id:
                    domain += [('user_id', '=', filter_domain_user_id)]
                if filter_domain_urgency_id:
                    domain += [('default_urgency', 'in', filter_domain_urgency_id)]
                if filter_domain_important_id:
                    domain += [('default_impact', 'in', filter_domain_important_id)]
                if filter_domain_status:
                    field = model_obj._fields.get(filter_domain_status)
                    if field:
                        domain += [(field.name, '=', True)]
                if deadline_from_date:
                    domain += [('deadline_date', '>=', deadline_from_date)]
                if deadline_to_date:
                    domain += [('deadline_date', '<=', deadline_to_date)]
                if type_menu:
                    domain += [('type', 'in', type_menu)]
                # res = model_obj.sudo().search(domain, limit=limit, order='id desc')
                if sort_by and flag_sort:
                    reverse = False
                    if flag_sort == 'desc':
                        reverse = True
                    if sort_by == 'name':
                        res_not_limit = model_obj.sudo().search(domain, order='name %s' % flag_sort)
                    elif sort_by == 'name_request':
                        res_not_limit = model_obj.sudo().search(domain, order='name_request %s' % flag_sort)
                    elif sort_by == 'bas_limit_time':
                        res_not_limit = model_obj.sudo().search(domain, order='bas_limit_time %s' % flag_sort)
                    elif sort_by == 'deadline_date':
                        res_not_limit = model_obj.sudo().search(domain, order='deadline_date %s' % flag_sort)
                    elif sort_by == 'state':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.stage_id.name,
                                                                               reverse=reverse)
                    elif sort_by == 'create_by_name':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.created_by_id.name,
                                                                               reverse=reverse)
                    elif sort_by == 'user_name':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.user_id.name,
                                                                               reverse=reverse)
                    elif sort_by == 'category_id':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.category_id.name, reverse=reverse)
                    else:
                        res_not_limit = model_obj.sudo().search(domain, order='id desc')
                else:
                    res_not_limit = model_obj.sudo().search(domain, order='id desc')

                if flag_search_rq:
                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.rule_systemz_danhsachgiaovieccuatatcadonviduoi1orglevel') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: user.current_department_id in [l.author_department_id, l.author_department_id.parent_id])
                    elif self.env.ref('sz2_request_security.systemz_xemdanhsachgiaoviectoandonvi') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: user.current_department_id == l.author_department_id)
                    elif self.env.ref('sz2_request_security.systemz_xemdanhsachgiaoviecbanthan') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: user == l.created_by_id)
                    else:
                        res_not_limit = self.env['request.request']
                number_page = int(len(res_not_limit) / limit)
                if len(res_not_limit) % limit != 0:
                    number_page += 1

                if page == 1 and len(res_not_limit) == 1:
                    for r in res_not_limit[:1]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                    for r in res_not_limit[:limit]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                    for r in res_not_limit:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(res_not_limit) != 1:
                    for r in res_not_limit[(page - 1) * limit: page * limit]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(res_not_limit) != 1:
                    for r in res_not_limit[(page - 1) * limit:]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)

            if not filter_domain_request:
                domain = ['|', ('created_by_id', '=', user.id), ('user_id', '=', user.id), '|',
                          ('name', 'ilike', key), ('name_request', 'ilike', key)]
                if filter_domain_created_by_id:
                    domain += [('created_by_id', '=', filter_domain_created_by_id)]
                if filter_domain_user_id:
                    domain += [('user_id', '=', filter_domain_user_id)]
                if filter_domain_urgency_id:
                    domain += [('default_urgency', 'in', filter_domain_urgency_id)]
                if filter_domain_important_id:
                    domain += [('default_impact', 'in', filter_domain_important_id)]
                if filter_domain_status:
                    field = model_obj._fields.get(filter_domain_status)
                    if field:
                        domain += [(field.name, '=', True)]
                if deadline_from_date:
                    domain += [('deadline_date', '>=', deadline_from_date)]
                if deadline_to_date:
                    domain += [('deadline_date', '<=', deadline_to_date)]
                if type_menu:
                    domain += [('type', 'in', type_menu)]
                # res = model_obj.sudo().search(domain, limit=limit, order='id desc')
                if sort_by and flag_sort:
                    reverse = False
                    if flag_sort == 'desc':
                        reverse = True
                    if sort_by == 'name':
                        res_not_limit = model_obj.sudo().search(domain, order='name %s' % flag_sort)
                    elif sort_by == 'name_request':
                        res_not_limit = model_obj.sudo().search(domain, order='name_request %s' % flag_sort)
                    elif sort_by == 'bas_limit_time':
                        res_not_limit = model_obj.sudo().search(domain, order='bas_limit_time %s' % flag_sort)
                    elif sort_by == 'deadline_date':
                        res_not_limit = model_obj.sudo().search(domain, order='deadline_date %s' % flag_sort)
                    elif sort_by == 'state':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.stage_id.name,
                                                                               reverse=reverse)
                    elif sort_by == 'create_by_name':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.created_by_id.name,
                                                                               reverse=reverse)
                    elif sort_by == 'user_name':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.user_id.name,
                                                                               reverse=reverse)
                    elif sort_by == 'category_id':
                        res_not_limit = model_obj.sudo().search(domain).sorted(lambda x: x.category_id.name, reverse=reverse)
                    else:
                        res_not_limit = model_obj.sudo().search(domain, order='id desc')
                else:
                    res_not_limit = model_obj.sudo().search(domain, order='id desc')
                number_page = int(len(res_not_limit) / limit)
                if len(res_not_limit) % limit != 0:
                    number_page += 1
                if page == 1 and len(res_not_limit) == 1:
                    for r in res_not_limit[:1]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                    for r in res_not_limit[:limit]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                    for r in res_not_limit:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(res_not_limit) != 1:
                    for r in res_not_limit[(page - 1) * limit: page * limit]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)
                if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(res_not_limit) != 1:
                    for r in res_not_limit[(page - 1) * limit:]:
                        create_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        create_attachment_url = create_attachment.datas

                        user_attachment = self.env['ir.attachment'].sudo().search(
                            [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                             ('res_model', '=', 'res.partner')], limit=1)
                        user_attachment_url = user_attachment.datas
                        process = False
                        if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                            diff = r.deadline_date - datetime.now()
                            days, seconds = diff.days, diff.seconds
                            process = days * 24 + seconds // 3600
                        val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                         res_not_limit)
                        # val = {
                        #     'id': r.id,
                        #     'name': r.name or '',
                        #     'name_request': r.name_request or '',
                        #     'state': r.stage_id.name or '',
                        #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                        #     'bas_limit_time': r.bas_limit_time or 0,
                        #     'state_color': r.stage_id.res_bg_color or '',
                        #     'type': r.type or '',
                        #     'process': process,
                        #     'started': r.started,
                        #     'closed': r.closed,
                        #     'flag_active': r.flag_active,
                        #     'flag_cancel': r.flag_cancel,
                        #     'flag_reject': r.flag_reject,
                        #     'waiting_done': r.waiting_done,
                        #     'refuse_done': r.refuse_done,
                        #     'flag_approved': r.flag_approved,
                        #     'request_type': r.type,
                        #     'user_id': r.user_id.id if r.user_id else -1,
                        #     'user_id_status': r.get_user_id_status(),
                        #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                        #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
						# 	'created_by_status': r.get_created_by_status(),
                        #     'count_request': len(res_not_limit) if res_not_limit else 0,
                        #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                        #     'create_by_avatar_url': create_attachment_url,
                        #     'author_department_name': r.author_department_id.name or '',
                        #     'user_name': r.user_id.name if r.user_id else '',
                        #     'user_avatar_url': user_attachment_url,
                        #     'assign_department_name': r.assign_department.name or '',
                        #     'impact_id': r.default_impact or '',
                        #     'urgency_id': r.default_urgency or '',
                        #     'security_level': r.security_level or '',
                        #     'sub_request': 0,
                        #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                        #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                        #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                        #     'work_email_user': r.user_id.employee_id.work_email or '',
                        #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                        # }
                        result.append(val)

            # search theo man danh gia cong viec, chi lay cong viec da hoan thanh
            if hr_rate_id:
                if not type:
                    # filter domain_normal
                    domain_normal = [('default_urgency', '=', '1'),
                                     '|', ('waiting_done', '=', True), ('closed', '=', True),
                                     '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                     '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_normal += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_normal += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_normal += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_normal += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_normal += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_normal += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_normal += [('type', 'in', type_menu)]
                    # wait_normal = model_obj.sudo().search(domain_normal, order='id desc')

                    # filter domain_emergency
                    domain_emergency = [('default_urgency', '=', '2'),
                                        '|', ('waiting_done', '=', True), ('closed', '=', True),
                                        '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                        '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_emergency += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_emergency += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_emergency += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_emergency += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_emergency += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_emergency += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_emergency += [('type', 'in', type_menu)]
                    # wait_emergency = model_obj.sudo().search(domain_emergency, order='id desc')

                    # filter domain_usually
                    domain_usually = [('default_impact', '=', '1'),
                                      '|', ('waiting_done', '=', True), ('closed', '=', True),
                                      '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                      '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_usually += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_usually += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_usually += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_usually += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_usually += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_usually += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_usually += [('type', 'in', type_menu)]
                    # wait_usually = model_obj.sudo().search(domain_usually, order='id desc')

                    # filter domain_important
                    domain_important = [('default_impact', '=', '2'),
                                        '|', ('waiting_done', '=', True), ('closed', '=', True),
                                        '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                        '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_important += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_important += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_important += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_important += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_important += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_important += [('type', 'in', type_menu)]
                    # wait_important = model_obj.sudo().search(domain_important, order='id desc')

                    # filter domain_extremely_important
                    domain_extremely_important = [('default_impact', '=', '3'),
                                                  '|', ('waiting_done', '=', True), ('closed', '=', True),
                                                  '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                                  '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_extremely_important += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_extremely_important += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_extremely_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_extremely_important += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_extremely_important += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_extremely_important += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_extremely_important += [('type', 'in', type_menu)]
                    # wait_extremely_important = model_obj.sudo().search(domain_extremely_important, order='id desc')

                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatatcadonviduoi1orglevel') in rule_ids:
                        employee_ids = self.env['hr.department'].search(['|', ('parent_id', '=', user.current_department_id.id), ('id', '=', user.current_department_id.id)]).mapped('member_ids.user_id') | user
                        wait_normal = model_obj.sudo().search(domain_normal, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_emergency = model_obj.sudo().search(domain_emergency, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_usually = model_obj.sudo().search(domain_usually, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_important = model_obj.sudo().search(domain_important, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_extremely_important = model_obj.sudo().search(domain_extremely_important, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatoandonvi') in rule_ids:
                        employee_ids = user.current_department_id.member_ids.mapped('user_id') | user
                        wait_normal = model_obj.sudo().search(domain_normal, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_emergency = model_obj.sudo().search(domain_emergency, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_usually = model_obj.sudo().search(domain_usually, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_important = model_obj.sudo().search(domain_important, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                        wait_extremely_important = model_obj.sudo().search(domain_extremely_important, order='id desc').filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiabanthan') in rule_ids:
                        wait_normal = model_obj.sudo().search(domain_normal, order='id desc').filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                        wait_emergency = model_obj.sudo().search(domain_emergency, order='id desc').filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                        wait_usually = model_obj.sudo().search(domain_usually, order='id desc').filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                        wait_important = model_obj.sudo().search(domain_important, order='id desc').filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                        wait_extremely_important = model_obj.sudo().search(domain_extremely_important, order='id desc').filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                    else:
                        wait_normal = wait_emergency = wait_usually = wait_important = wait_extremely_important = model_obj


                    # all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('id', reverse=True)
                    if sort_by and flag_sort:
                        reverse = False
                        if flag_sort == 'desc':
                            reverse = True
                        if sort_by == 'name':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('name', reverse=reverse)
                        elif sort_by == 'name_request':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('name_request', reverse=reverse)
                        elif sort_by == 'bas_limit_time':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('bas_limit_time', reverse=reverse)
                        elif sort_by == 'deadline_date':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('deadline_date', reverse=reverse)
                        elif sort_by == 'state':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(lambda x: x.stage_id.name, reverse=reverse)
                        elif sort_by == 'create_by_name':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(lambda x: x.created_by_id.name, reverse=reverse)
                        elif sort_by == 'user_name':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(lambda x: x.user_id.name, reverse=reverse)
                        elif sort_by == 'category_id':
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(lambda x: x.category_id.name, reverse=reverse)
                        else:
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('id', reverse=True)
                    else:
                        all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('id', reverse=True)

                    number_page = int(len(all) / limit)
                    if len(all) % limit != 0:
                        number_page += 1
                    if page == 1 and len(all) == 1:
                        for r in all[:1]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             all)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(all) if all else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(all) >= limit and len(all) != 1:
                        for r in all[:limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             all)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(all) if all else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(all) < limit and len(all) != 1:
                        for r in all:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             all)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(all) if all else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(all) and len(all) != 1:
                        for r in all[(page - 1) * limit: page * limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             all)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(all) if all else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(all) and len(all) != 1:
                        for r in all[(page - 1) * limit:]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             all)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(all) if all else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)

                if type == 'normal':
                    domain_normal = [('default_urgency', '=', '1'),
                                     '|', ('waiting_done', '=', True), ('closed', '=', True),
                                     '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                     '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_normal += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_normal += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_normal += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_normal += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_normal += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_normal += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_normal += [('type', 'in', type_menu)]

                    # res_not_limit = model_obj.sudo().search(domain_normal, order='id desc')
                    if sort_by and flag_sort:
                        reverse = False
                        if flag_sort == 'desc':
                            reverse = True
                        if sort_by == 'name':
                            res_not_limit = model_obj.sudo().search(domain_normal, order='name %s' % flag_sort)
                        elif sort_by == 'name_request':
                            res_not_limit = model_obj.sudo().search(domain_normal, order='name_request %s' % flag_sort)
                        elif sort_by == 'bas_limit_time':
                            res_not_limit = model_obj.sudo().search(domain_normal, order='bas_limit_time %s' % flag_sort)
                        elif sort_by == 'deadline_date':
                            res_not_limit = model_obj.sudo().search(domain_normal, order='deadline_date %s' % flag_sort)
                        elif sort_by == 'state':
                            res_not_limit = model_obj.sudo().search(domain_normal).sorted(lambda x: x.stage_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'create_by_name':
                            res_not_limit = model_obj.sudo().search(domain_normal).sorted(lambda x: x.created_by_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'user_name':
                            res_not_limit = model_obj.sudo().search(domain_normal).sorted(lambda x: x.user_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'category_id':
                            res_not_limit = model_obj.sudo().search(domain_normal).sorted(lambda x: x.category_id.name,
                                                                                   reverse=reverse)
                        else:
                            res_not_limit = model_obj.sudo().search(domain_normal, order='id desc')
                    else:
                        res_not_limit = model_obj.sudo().search(domain_normal, order='id desc')

                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatatcadonviduoi1orglevel') in rule_ids:
                        employee_ids = self.env['hr.department'].search(['|', ('parent_id', '=', user.current_department_id.id), ('id', '=', user.current_department_id.id)]).mapped('member_ids.user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatoandonvi') in rule_ids:
                        employee_ids = user.current_department_id.member_ids.mapped('user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiabanthan') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                    else:
                        res_not_limit = model_obj

                    number_page = int(len(res_not_limit) / limit)
                    if len(res_not_limit) % limit != 0:
                        number_page += 1
                    if page == 1 and len(res_not_limit) == 1:
                        for r in res_not_limit[:1]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                        for r in res_not_limit[:limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                        for r in res_not_limit:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit: page * limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit:]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)

                if type == 'emergency':
                    domain_emergency = [('default_urgency', '=', '2'),
                                        '|', ('waiting_done', '=', True), ('closed', '=', True),
                                        '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                        '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_emergency += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_emergency += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_emergency += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_emergency += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_emergency += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_emergency += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_emergency += [('type', 'in', type_menu)]

                    # wait_emergency = model_obj.sudo().search(domain_emergency, limit=limit, order='id desc')
                    # res_not_limit = model_obj.sudo().search(domain_emergency, order='id desc')
                    if sort_by and flag_sort:
                        reverse = False
                        if flag_sort == 'desc':
                            reverse = True
                        if sort_by == 'name':
                            res_not_limit = model_obj.sudo().search(domain_emergency, order='name %s' % flag_sort)
                        elif sort_by == 'name_request':
                            res_not_limit = model_obj.sudo().search(domain_emergency, order='name_request %s' % flag_sort)
                        elif sort_by == 'bas_limit_time':
                            res_not_limit = model_obj.sudo().search(domain_emergency, order='bas_limit_time %s' % flag_sort)
                        elif sort_by == 'deadline_date':
                            res_not_limit = model_obj.sudo().search(domain_emergency, order='deadline_date %s' % flag_sort)
                        elif sort_by == 'state':
                            res_not_limit = model_obj.sudo().search(domain_emergency).sorted(lambda x: x.stage_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'create_by_name':
                            res_not_limit = model_obj.sudo().search(domain_emergency).sorted(lambda x: x.created_by_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'user_name':
                            res_not_limit = model_obj.sudo().search(domain_emergency).sorted(lambda x: x.user_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'category_id':
                            res_not_limit = model_obj.sudo().search(domain_emergency).sorted(lambda x: x.category_id.name,
                                                                                   reverse=reverse)
                        else:
                            res_not_limit = model_obj.sudo().search(domain_emergency, order='id desc')
                    else:
                        res_not_limit = model_obj.sudo().search(domain_emergency, order='id desc')

                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatatcadonviduoi1orglevel') in rule_ids:
                        employee_ids = self.env['hr.department'].search(['|', ('parent_id', '=', user.current_department_id.id), ('id', '=', user.current_department_id.id)]).mapped('member_ids.user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatoandonvi') in rule_ids:
                        employee_ids = user.current_department_id.member_ids.mapped('user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiabanthan') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                    else:
                        res_not_limit = model_obj

                    number_page = int(len(res_not_limit) / limit)
                    if len(res_not_limit) % limit != 0:
                        number_page += 1
                    if page == 1 and len(res_not_limit) == 1:
                        for r in res_not_limit[:1]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							#     'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                        for r in res_not_limit[:limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                        for r in res_not_limit:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit: page * limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit:]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'flag_approved': r.flag_approved,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)

                if type == 'usually':
                    domain_usually = [('default_impact', '=', '1'),
                                      '|', ('waiting_done', '=', True), ('closed', '=', True),
                                      '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                      '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_usually += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_usually += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_usually += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_usually += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_usually += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_usually += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_usually += [('type', 'in', type_menu)]

                    # wait_usually = model_obj.sudo().search(domain_usually, limit=limit, order='id desc')
                    # res_not_limit = model_obj.sudo().search(domain_usually, order='id desc')
                    if sort_by and flag_sort:
                        reverse = False
                        if flag_sort == 'desc':
                            reverse = True
                        if sort_by == 'name':
                            res_not_limit = model_obj.sudo().search(domain_usually, order='name %s' % flag_sort)
                        elif sort_by == 'name_request':
                            res_not_limit = model_obj.sudo().search(domain_usually, order='name_request %s' % flag_sort)
                        elif sort_by == 'bas_limit_time':
                            res_not_limit = model_obj.sudo().search(domain_usually, order='bas_limit_time %s' % flag_sort)
                        elif sort_by == 'deadline_date':
                            res_not_limit = model_obj.sudo().search(domain_usually, order='deadline_date %s' % flag_sort)
                        elif sort_by == 'state':
                            res_not_limit = model_obj.sudo().search(domain_usually).sorted(lambda x: x.stage_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'create_by_name':
                            res_not_limit = model_obj.sudo().search(domain_usually).sorted(lambda x: x.created_by_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'user_name':
                            res_not_limit = model_obj.sudo().search(domain_usually).sorted(lambda x: x.user_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'category_id':
                            res_not_limit = model_obj.sudo().search(domain_usually).sorted(lambda x: x.category_id.name,
                                                                                   reverse=reverse)
                        else:
                            res_not_limit = model_obj.sudo().search(domain_usually, order='id desc')
                    else:
                        res_not_limit = model_obj.sudo().search(domain_usually, order='id desc')

                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatatcadonviduoi1orglevel') in rule_ids:
                        employee_ids = self.env['hr.department'].search(['|', ('parent_id', '=', user.current_department_id.id), ('id', '=', user.current_department_id.id)]).mapped('member_ids.user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatoandonvi') in rule_ids:
                        employee_ids = user.current_department_id.member_ids.mapped('user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiabanthan') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                    else:
                        res_not_limit = model_obj

                    number_page = int(len(res_not_limit) / limit)
                    if len(res_not_limit) % limit != 0:
                        number_page += 1
                    if page == 1 and len(res_not_limit) == 1:
                        for r in res_not_limit[:1]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                        for r in res_not_limit[:limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                        for r in res_not_limit:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit: page * limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit:]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)

                if type == 'important':
                    domain_important = [('default_impact', '=', '2'),
                                        '|', ('waiting_done', '=', True), ('closed', '=', True),
                                        '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                        '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_important += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_important += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_important += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_important += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_important += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_important += [('type', 'in', type_menu)]

                    # wait_important = model_obj.sudo().search(domain_important, limit=limit, order='id desc')
                    # res_not_limit = model_obj.sudo().search(domain_important, order='id desc')
                    if sort_by and flag_sort:
                        reverse = False
                        if flag_sort == 'desc':
                            reverse = True
                        if sort_by == 'name':
                            res_not_limit = model_obj.sudo().search(domain_important, order='name %s' % flag_sort)
                        elif sort_by == 'name_request':
                            res_not_limit = model_obj.sudo().search(domain_important, order='name_request %s' % flag_sort)
                        elif sort_by == 'bas_limit_time':
                            res_not_limit = model_obj.sudo().search(domain_important, order='bas_limit_time %s' % flag_sort)
                        elif sort_by == 'deadline_date':
                            res_not_limit = model_obj.sudo().search(domain_important, order='deadline_date %s' % flag_sort)
                        elif sort_by == 'state':
                            res_not_limit = model_obj.sudo().search(domain_important).sorted(lambda x: x.stage_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'create_by_name':
                            res_not_limit = model_obj.sudo().search(domain_important).sorted(lambda x: x.created_by_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'user_name':
                            res_not_limit = model_obj.sudo().search(domain_important).sorted(lambda x: x.user_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'category_id':
                            res_not_limit = model_obj.sudo().search(domain_important).sorted(lambda x: x.category_id.name,
                                                                                   reverse=reverse)
                        else:
                            res_not_limit = model_obj.sudo().search(domain_important, order='id desc')
                    else:
                        res_not_limit = model_obj.sudo().search(domain_important, order='id desc')

                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatatcadonviduoi1orglevel') in rule_ids:
                        employee_ids = self.env['hr.department'].search(['|', ('parent_id', '=', user.current_department_id.id), ('id', '=', user.current_department_id.id)]).mapped('member_ids.user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatoandonvi') in rule_ids:
                        employee_ids = user.current_department_id.member_ids.mapped('user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiabanthan') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                    else:
                        res_not_limit = model_obj

                    number_page = int(len(res_not_limit) / limit)
                    if len(res_not_limit) % limit != 0:
                        number_page += 1
                    if page == 1 and len(res_not_limit) == 1:
                        for r in res_not_limit[:1]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                        for r in res_not_limit[:limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                        for r in res_not_limit:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                            res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit: page * limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                            res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit:]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)

                if type == 'extremely_important':
                    domain_extremely_important = [('default_impact', '=', '3'),
                                                  '|', ('waiting_done', '=', True), ('closed', '=', True),
                                                  '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                                  '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_extremely_important += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_extremely_important += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_extremely_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_extremely_important += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_extremely_important += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_extremely_important += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_extremely_important += [('type', 'in', type_menu)]

                    # wait_extremely_important = model_obj.sudo().search(domain_extremely_important, limit=limit, order='id desc')
                    # res_not_limit = model_obj.sudo().search(domain_extremely_important, order='id desc')
                    if sort_by and flag_sort:
                        reverse = False
                        if flag_sort == 'desc':
                            reverse = True
                        if sort_by == 'name':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important, order='name %s' % flag_sort)
                        elif sort_by == 'name_request':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important, order='name_request %s' % flag_sort)
                        elif sort_by == 'bas_limit_time':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important, order='bas_limit_time %s' % flag_sort)
                        elif sort_by == 'deadline_date':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important, order='deadline_date %s' % flag_sort)
                        elif sort_by == 'state':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(lambda x: x.stage_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'create_by_name':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(lambda x: x.created_by_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'user_name':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(lambda x: x.user_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'category_id':
                            res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(lambda x: x.category_id.name,
                                                                                   reverse=reverse)
                        else:
                            res_not_limit = model_obj.sudo().search(domain_extremely_important, order='id desc')
                    else:
                        res_not_limit = model_obj.sudo().search(domain_extremely_important, order='id desc')

                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatatcadonviduoi1orglevel') in rule_ids:
                        employee_ids = self.env['hr.department'].search(['|', ('parent_id', '=', user.current_department_id.id), ('id', '=', user.current_department_id.id)]).mapped('member_ids.user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatoandonvi') in rule_ids:
                        employee_ids = user.current_department_id.member_ids.mapped('user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiabanthan') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                    else:
                        res_not_limit = model_obj

                    number_page = int(len(res_not_limit) / limit)
                    if len(res_not_limit) % limit != 0:
                        number_page += 1
                    if page == 1 and len(res_not_limit) == 1:
                        for r in res_not_limit[:1]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                        for r in res_not_limit[:limit]:
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                        for r in res_not_limit:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                            res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit: page * limit]:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                            res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit:]:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)

                if type == 'over_due':
                    domain_over_due = [('deadline_date', '<', datetime.now()),
                                       '|', ('waiting_done', '=', True), ('closed', '=', True),
                                       '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                       '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                    if filter_domain_created_by_id:
                        domain_over_due += [('created_by_id', '=', filter_domain_created_by_id)]
                    if filter_domain_user_id:
                        domain_over_due += [('user_id', '=', filter_domain_user_id)]
                    if filter_domain_urgency_id:
                        domain_over_due += [('default_urgency', 'in', filter_domain_urgency_id)]
                    if filter_domain_important_id:
                        domain_over_due += [('default_impact', 'in', filter_domain_important_id)]
                    # if filter_domain_status:
                    #     field = model_obj._fields.get(filter_domain_status)
                    #     if field:
                    #         domain += [(field.name, '=', True)]
                    if deadline_from_date:
                        domain_over_due += [('deadline_date', '>=', deadline_from_date)]
                    if deadline_to_date:
                        domain_over_due += [('deadline_date', '<=', deadline_to_date)]
                    if type_menu:
                        domain_over_due += [('type', 'in', type_menu)]

                    # wait_over_due = self.env['request.request'].search(domain_over_due, limit=limit, order='id desc')
                    # res_not_limit = model_obj.sudo().search(domain_over_due, order='id desc')
                    if sort_by and flag_sort:
                        reverse = False
                        if flag_sort == 'desc':
                            reverse = True
                        if sort_by == 'name':
                            res_not_limit = model_obj.sudo().search(domain_over_due, order='name %s' % flag_sort)
                        elif sort_by == 'name_request':
                            res_not_limit = model_obj.sudo().search(domain_over_due, order='name_request %s' % flag_sort)
                        elif sort_by == 'bas_limit_time':
                            res_not_limit = model_obj.sudo().search(domain_over_due, order='bas_limit_time %s' % flag_sort)
                        elif sort_by == 'deadline_date':
                            res_not_limit = model_obj.sudo().search(domain_over_due, order='deadline_date %s' % flag_sort)
                        elif sort_by == 'state':
                            res_not_limit = model_obj.sudo().search(domain_over_due).sorted(lambda x: x.stage_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'create_by_name':
                            res_not_limit = model_obj.sudo().search(domain_over_due).sorted(lambda x: x.created_by_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'user_name':
                            res_not_limit = model_obj.sudo().search(domain_over_due).sorted(lambda x: x.user_id.name,
                                                                                   reverse=reverse)
                        elif sort_by == 'category_id':
                            res_not_limit = model_obj.sudo().search(domain_over_due).sorted(lambda x: x.category_id.name,
                                                                                   reverse=reverse)
                        else:
                            res_not_limit = model_obj.sudo().search(domain_over_due, order='id desc')
                    else:
                        res_not_limit = model_obj.sudo().search(domain_over_due, order='id desc')

                    rule_ids = user.get_rule()
                    if self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatatcadonviduoi1orglevel') in rule_ids:
                        employee_ids = self.env['hr.department'].search(['|', ('parent_id', '=', user.current_department_id.id), ('id', '=', user.current_department_id.id)]).mapped('member_ids.user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiatoandonvi') in rule_ids:
                        employee_ids = user.current_department_id.member_ids.mapped('user_id') | user
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id in employee_ids)
                    elif self.env.ref('sz2_request_security.systemz_xemcvchodanhgiabanthan') in rule_ids:
                        res_not_limit = res_not_limit.filtered(lambda l: l.hr_rate_id.id == hr_rate_id)
                    else:
                        res_not_limit = model_obj

                    number_page = int(len(res_not_limit) / limit)
                    if len(res_not_limit) % limit != 0:
                        number_page += 1
                    if page == 1 and len(res_not_limit) == 1:
                        for r in res_not_limit[:1]:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                        for r in res_not_limit[:limit]:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                        for r in res_not_limit:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                            res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit: page * limit]:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                            res_not_limit) != 1:
                        for r in res_not_limit[(page - 1) * limit:]:
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            create_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # create_ir_att_url = create_attachment.local_url
                            # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                            create_attachment_url = create_attachment.datas

                            user_attachment = self.env['ir.attachment'].sudo().search(
                                [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                 ('res_model', '=', 'res.partner')], limit=1)
                            # user_ir_att_url = user_attachment.local_url
                            # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                            user_attachment_url = user_attachment.datas
                            process = False
                            if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                diff = r.deadline_date - datetime.now()
                                days, seconds = diff.days, diff.seconds
                                process = days * 24 + seconds // 3600
                            val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                             res_not_limit)
                            # val = {
                            #     'id': r.id,
                            #     'name': r.name or '',
                            #     'name_request': r.name_request or '',
                            #     'state': r.stage_id.name or '',
                            #     'deadline_date': r.deadline_date.strftime(
                            #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                            #     'bas_limit_time': r.bas_limit_time or 0,
                            #     'state_color': r.stage_id.res_bg_color or '',
                            #     'type': r.type or '',
                            #     'process': process,
                            #     'started': r.started,
                            #     'closed': r.closed,
                            #     'flag_active': r.flag_active,
                            #     'flag_cancel': r.flag_cancel,
                            #     'flag_reject': r.flag_reject,
                            #     'waiting_done': r.waiting_done,
                            #     'refuse_done': r.refuse_done,
                            #     'flag_approved': r.flag_approved,
                            #     'request_type': r.type,
                            #     'user_id': r.user_id.id if r.user_id else -1,
                            #     'user_id_status': r.get_user_id_status(),
                            #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                            #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
							# 	'created_by_status': r.get_created_by_status(),
                            #     'count_request': len(res_not_limit) if res_not_limit else 0,
                            #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                            #     'create_by_avatar_url': create_attachment_url,
                            #     'author_department_name': r.author_department_id.name or '',
                            #     'user_name': r.user_id.name if r.user_id else '',
                            #     'user_avatar_url': user_attachment_url,
                            #     'assign_department_name': r.assign_department.name or '',
                            #     'impact_id': r.default_impact or '',
                            #     'urgency_id': r.default_urgency or '',
                            #     'security_level': r.security_level or '',
                            #     'sub_request': 0,
                            #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                            #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                            #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                            #     'work_email_user': r.user_id.employee_id.work_email or '',
                            #     'date_created': r.date_created.strftime('%Y-%m-%d %H:%M:%S') if r.date_created else '',
                            # }
                            result.append(val)
            else:
                if not (not filter_domain_request or (filter_domain_request and filter_domain_request != 1)):
                    if not type:
                        # filter domain_normal
                        domain_normal = [('default_urgency', '=', '1'),
                                         '|', ('waiting_done', '=', True), ('closed', '=', True),
                                         '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'),
                                         '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_normal += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_normal += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_normal += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_normal += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_normal += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_normal += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_normal += [('type', 'in', type_menu)]

                        wait_normal = model_obj.sudo().search(domain_normal, order='id desc')

                        # filter domain_emergency
                        domain_emergency = [('default_urgency', '=', '2'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_emergency += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_emergency += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_emergency += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_emergency += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_emergency += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_emergency += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_emergency += [('type', 'in', type_menu)]

                        wait_emergency = model_obj.sudo().search(domain_emergency, order='id desc')

                        # filter domain_usually
                        domain_usually = [('default_impact', '=', '1'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_usually += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_usually += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_usually += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_usually += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_usually += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_usually += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_usually += [('type', 'in', type_menu)]

                        wait_usually = model_obj.sudo().search(domain_usually, order='id desc')

                        # filter domain_important
                        domain_important = [('default_impact', '=', '2'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_important += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_important += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_important += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_important += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_important += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_important += [('type', 'in', type_menu)]

                        wait_important = model_obj.sudo().search(domain_important, order='id desc')

                        # filter domain_extremely_important
                        domain_extremely_important = [('default_impact', '=', '3'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_extremely_important += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_extremely_important += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_extremely_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_extremely_important += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_extremely_important += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_extremely_important += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_extremely_important += [('type', 'in', type_menu)]
                        wait_extremely_important = model_obj.sudo().search(domain_extremely_important, order='id desc')

                        # all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('id', reverse=True)
                        if sort_by and flag_sort:
                            reverse = False
                            if flag_sort == 'desc':
                                reverse = True
                            if sort_by == 'name':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    'name', reverse=reverse)
                            elif sort_by == 'name_request':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    'name_request', reverse=reverse)
                            elif sort_by == 'bas_limit_time':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    'bas_limit_time', reverse=reverse)
                            elif sort_by == 'deadline_date':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    'deadline_date', reverse=reverse)
                            elif sort_by == 'state':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    lambda x: x.stage_id.name, reverse=reverse)
                            elif sort_by == 'create_by_name':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    lambda x: x.created_by_id.name, reverse=reverse)
                            elif sort_by == 'user_name':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    lambda x: x.user_id.name, reverse=reverse)
                            elif sort_by == 'category_id':
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted(
                                    lambda x: x.category_id.name, reverse=reverse)
                            else:
                                all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('id', reverse=True)
                        else:
                            all = (wait_normal | wait_emergency | wait_usually | wait_important | wait_extremely_important).sorted('id', reverse=True)

                        number_page = int(len(all) / limit)
                        if len(all) % limit != 0:
                            number_page += 1
                        if page == 1 and len(all) == 1:
                            for r in all[:1]:
                            # if len(result) == limit:
                            #     break
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 all)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(all) if all else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(all) >= limit and len(all) != 1:
                            for r in all[:limit]:
                                # if len(result) == limit:
                                #     break
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 all)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(all) if all else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(all) < limit and len(all) != 1:
                            for r in all:
                                # if len(result) == limit:
                                #     break
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 all)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(all) if all else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit < len(all) and len(all) != 1:
                            for r in all[(page - 1) * limit: page * limit]:
                                # if len(result) == limit:
                                #     break
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 all)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(all) if all else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit >= len(all) and len(all) != 1:
                            for r in all[(page - 1) * limit:]:
                                # if len(result) == limit:
                                #     break
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 all)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(all) if all else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)

                    if type == 'normal':
                        domain_normal = [('default_urgency', '=', '1'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_normal += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_normal += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_normal += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_normal += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_normal += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_normal += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_normal += [('type', 'in', type_menu)]

                        # wait_normal = model_obj.sudo().search(domain_normal, limit=limit, order='id desc')
                        # res_not_limit = model_obj.sudo().search(domain_normal, order='id desc')
                        if sort_by and flag_sort:
                            reverse = False
                            if flag_sort == 'desc':
                                reverse = True
                            if sort_by == 'name':
                                res_not_limit = model_obj.sudo().search(domain_normal, order='name %s' % flag_sort)
                            elif sort_by == 'name_request':
                                res_not_limit = model_obj.sudo().search(domain_normal,
                                                                        order='name_request %s' % flag_sort)
                            elif sort_by == 'bas_limit_time':
                                res_not_limit = model_obj.sudo().search(domain_normal,
                                                                        order='bas_limit_time %s' % flag_sort)
                            elif sort_by == 'deadline_date':
                                res_not_limit = model_obj.sudo().search(domain_normal,
                                                                        order='deadline_date %s' % flag_sort)
                            elif sort_by == 'state':
                                res_not_limit = model_obj.sudo().search(domain_normal).sorted(
                                    lambda x: x.stage_id.name,
                                    reverse=reverse)
                            elif sort_by == 'create_by_name':
                                res_not_limit = model_obj.sudo().search(domain_normal).sorted(
                                    lambda x: x.created_by_id.name,
                                    reverse=reverse)
                            elif sort_by == 'user_name':
                                res_not_limit = model_obj.sudo().search(domain_normal).sorted(
                                    lambda x: x.user_id.name,
                                    reverse=reverse)
                            elif sort_by == 'category_id':
                                res_not_limit = model_obj.sudo().search(domain_normal).sorted(
                                    lambda x: x.category_id.name, reverse=reverse)
                            else:
                                res_not_limit = model_obj.sudo().search(domain_normal, order='id desc')
                        else:
                            res_not_limit = model_obj.sudo().search(domain_normal, order='id desc')

                        number_page = int(len(res_not_limit) / limit)
                        if len(res_not_limit) % limit != 0:
                            number_page += 1
                        if page == 1 and len(res_not_limit) == 1:
                            for r in res_not_limit[:1]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                            for r in res_not_limit[:limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                            for r in res_not_limit:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit: page * limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit:]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)

                    if type == 'emergency':
                        domain_emergency = [('default_urgency', '=', '2'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_emergency += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_emergency += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_emergency += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_emergency += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_emergency += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_emergency += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_emergency += [('type', 'in', type_menu)]

                        # wait_emergency = model_obj.sudo().search(domain_emergency, limit=limit, order='id desc')
                        # res_not_limit = model_obj.sudo().search(domain_emergency, order='id desc')
                        if sort_by and flag_sort:
                            reverse = False
                            if flag_sort == 'desc':
                                reverse = True
                            if sort_by == 'name':
                                res_not_limit = model_obj.sudo().search(domain_emergency, order='name %s' % flag_sort)
                            elif sort_by == 'name_request':
                                res_not_limit = model_obj.sudo().search(domain_emergency,
                                                                        order='name_request %s' % flag_sort)
                            elif sort_by == 'bas_limit_time':
                                res_not_limit = model_obj.sudo().search(domain_emergency,
                                                                        order='bas_limit_time %s' % flag_sort)
                            elif sort_by == 'deadline_date':
                                res_not_limit = model_obj.sudo().search(domain_emergency,
                                                                        order='deadline_date %s' % flag_sort)
                            elif sort_by == 'state':
                                res_not_limit = model_obj.sudo().search(domain_emergency).sorted(
                                    lambda x: x.stage_id.name,
                                    reverse=reverse)
                            elif sort_by == 'create_by_name':
                                res_not_limit = model_obj.sudo().search(domain_emergency).sorted(
                                    lambda x: x.created_by_id.name,
                                    reverse=reverse)
                            elif sort_by == 'user_name':
                                res_not_limit = model_obj.sudo().search(domain_emergency).sorted(
                                    lambda x: x.user_id.name,
                                    reverse=reverse)
                            elif sort_by == 'category_id':
                                res_not_limit = model_obj.sudo().search(domain_emergency).sorted(
                                    lambda x: x.category_id.name,
                                    reverse=reverse)
                            else:
                                res_not_limit = model_obj.sudo().search(domain_emergency, order='id desc')
                        else:
                            res_not_limit = model_obj.sudo().search(domain_emergency, order='id desc')

                        number_page = int(len(res_not_limit) / limit)
                        if len(res_not_limit) % limit != 0:
                            number_page += 1
                        if page == 1 and len(res_not_limit) == 1:
                            for r in res_not_limit[:1]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                            for r in res_not_limit[:limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                            for r in res_not_limit:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit: page * limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit:]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)

                    if type == 'usually':
                        domain_usually = [('default_impact', '=', '1'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_usually += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_usually += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_usually += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_usually += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_usually += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_usually += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_usually += [('type', 'in', type_menu)]

                        # wait_usually = model_obj.sudo().search(domain_usually, limit=limit, order='id desc')
                        # res_not_limit = model_obj.sudo().search(domain_usually, order='id desc')
                        if sort_by and flag_sort:
                            reverse = False
                            if flag_sort == 'desc':
                                reverse = True
                            if sort_by == 'name':
                                res_not_limit = model_obj.sudo().search(domain_usually, order='name %s' % flag_sort)
                            elif sort_by == 'name_request':
                                res_not_limit = model_obj.sudo().search(domain_usually,
                                                                        order='name_request %s' % flag_sort)
                            elif sort_by == 'bas_limit_time':
                                res_not_limit = model_obj.sudo().search(domain_usually,
                                                                        order='bas_limit_time %s' % flag_sort)
                            elif sort_by == 'deadline_date':
                                res_not_limit = model_obj.sudo().search(domain_usually,
                                                                        order='deadline_date %s' % flag_sort)
                            elif sort_by == 'state':
                                res_not_limit = model_obj.sudo().search(domain_usually).sorted(
                                    lambda x: x.stage_id.name,
                                    reverse=reverse)
                            elif sort_by == 'create_by_name':
                                res_not_limit = model_obj.sudo().search(domain_usually).sorted(
                                    lambda x: x.created_by_id.name,
                                    reverse=reverse)
                            elif sort_by == 'user_name':
                                res_not_limit = model_obj.sudo().search(domain_usually).sorted(
                                    lambda x: x.user_id.name,
                                    reverse=reverse)
                            elif sort_by == 'category_id':
                                res_not_limit = model_obj.sudo().search(domain_usually).sorted(
                                    lambda x: x.category_id.name,
                                    reverse=reverse)
                            else:
                                res_not_limit = model_obj.sudo().search(domain_usually, order='id desc')
                        else:
                            res_not_limit = model_obj.sudo().search(domain_usually, order='id desc')

                        number_page = int(len(res_not_limit) / limit)
                        if len(res_not_limit) % limit != 0:
                            number_page += 1
                        if page == 1 and len(res_not_limit) == 1:
                            for r in res_not_limit[:1]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                            for r in res_not_limit[:limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                            for r in res_not_limit:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit: page * limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit:]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)

                    if type == 'important':
                        domain_important = [('default_impact', '=', '2'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_important += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_important += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_important += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_important += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_important += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_important += [('type', 'in', type_menu)]

                        # wait_important = model_obj.sudo().search(domain_important, limit=limit, order='id desc')
                        # res_not_limit = model_obj.sudo().search(domain_important, order='id desc')
                        if sort_by and flag_sort:
                            reverse = False
                            if flag_sort == 'desc':
                                reverse = True
                            if sort_by == 'name':
                                res_not_limit = model_obj.sudo().search(domain_important, order='name %s' % flag_sort)
                            elif sort_by == 'name_request':
                                res_not_limit = model_obj.sudo().search(domain_important,
                                                                        order='name_request %s' % flag_sort)
                            elif sort_by == 'bas_limit_time':
                                res_not_limit = model_obj.sudo().search(domain_important,
                                                                        order='bas_limit_time %s' % flag_sort)
                            elif sort_by == 'deadline_date':
                                res_not_limit = model_obj.sudo().search(domain_important,
                                                                        order='deadline_date %s' % flag_sort)
                            elif sort_by == 'state':
                                res_not_limit = model_obj.sudo().search(domain_important).sorted(
                                    lambda x: x.stage_id.name,
                                    reverse=reverse)
                            elif sort_by == 'create_by_name':
                                res_not_limit = model_obj.sudo().search(domain_important).sorted(
                                    lambda x: x.created_by_id.name,
                                    reverse=reverse)
                            elif sort_by == 'user_name':
                                res_not_limit = model_obj.sudo().search(domain_important).sorted(
                                    lambda x: x.user_id.name,
                                    reverse=reverse)
                            elif sort_by == 'category_id':
                                res_not_limit = model_obj.sudo().search(domain_important).sorted(
                                    lambda x: x.category_id.name,
                                    reverse=reverse)
                            else:
                                res_not_limit = model_obj.sudo().search(domain_important, order='id desc')
                        else:
                            res_not_limit = model_obj.sudo().search(domain_important, order='id desc')

                        number_page = int(len(res_not_limit) / limit)
                        if len(res_not_limit) % limit != 0:
                            number_page += 1
                        if page == 1 and len(res_not_limit) == 1:
                            for r in res_not_limit[:1]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                            for r in res_not_limit[:limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                            for r in res_not_limit:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit: page * limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit:]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)

                    if type == 'extremely_important':
                        domain_extremely_important = [('default_impact', '=', '3'), '|', ('waiting_done', '=', True), ('closed', '=', True), '|', ('personal_attitude', '=', '0'),
                             ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_extremely_important += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_extremely_important += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_extremely_important += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_extremely_important += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_extremely_important += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_extremely_important += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_extremely_important += [('type', 'in', type_menu)]

                        # wait_extremely_important = model_obj.sudo().search(domain_extremely_important, limit=limit, order='id desc')
                        # res_not_limit = model_obj.sudo().search(domain_extremely_important, order='id desc')
                        if sort_by and flag_sort:
                            reverse = False
                            if flag_sort == 'desc':
                                reverse = True
                            if sort_by == 'name':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important, order='name %s' % flag_sort)
                            elif sort_by == 'name_request':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important,
                                                                        order='name_request %s' % flag_sort)
                            elif sort_by == 'bas_limit_time':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important,
                                                                        order='bas_limit_time %s' % flag_sort)
                            elif sort_by == 'deadline_date':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important,
                                                                        order='deadline_date %s' % flag_sort)
                            elif sort_by == 'state':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(
                                    lambda x: x.stage_id.name,
                                    reverse=reverse)
                            elif sort_by == 'create_by_name':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(
                                    lambda x: x.created_by_id.name,
                                    reverse=reverse)
                            elif sort_by == 'user_name':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(
                                    lambda x: x.user_id.name,
                                    reverse=reverse)
                            elif sort_by == 'category_id':
                                res_not_limit = model_obj.sudo().search(domain_extremely_important).sorted(
                                    lambda x: x.category_id.name,
                                    reverse=reverse)
                            else:
                                res_not_limit = model_obj.sudo().search(domain_extremely_important, order='id desc')
                        else:
                            res_not_limit = model_obj.sudo().search(domain_extremely_important, order='id desc')

                        number_page = int(len(res_not_limit) / limit)
                        if len(res_not_limit) % limit != 0:
                            number_page += 1
                        if page == 1 and len(res_not_limit) == 1:
                            for r in res_not_limit[:1]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                            for r in res_not_limit[:limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                            for r in res_not_limit:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit: page * limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit:]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)

                    if type == 'over_due':
                        domain_over_due = [('deadline_date', '<', datetime.now()), ('flag_cancel', '=', False), ('closed', '=', True),
                             '|', ('personal_attitude', '=', '0'), ('quality_of_work', '=', '0'), '|', ('name', 'ilike', key), ('name_request', 'ilike', key)]
                        if filter_domain_created_by_id:
                            domain_over_due += [('created_by_id', '=', filter_domain_created_by_id)]
                        if filter_domain_user_id:
                            domain_over_due += [('user_id', '=', filter_domain_user_id)]
                        if filter_domain_urgency_id:
                            domain_over_due += [('default_urgency', 'in', filter_domain_urgency_id)]
                        if filter_domain_important_id:
                            domain_over_due += [('default_impact', 'in', filter_domain_important_id)]
                        # if filter_domain_status:
                        #     field = model_obj._fields.get(filter_domain_status)
                        #     if field:
                        #         domain += [(field.name, '=', True)]
                        if deadline_from_date:
                            domain_over_due += [('deadline_date', '>=', deadline_from_date)]
                        if deadline_to_date:
                            domain_over_due += [('deadline_date', '<=', deadline_to_date)]
                        if type_menu:
                            domain_over_due += [('type', 'in', type_menu)]

                        # wait_over_due = self.env['request.request'].search(domain_over_due, limit=limit, order='id desc')
                        # res_not_limit = model_obj.sudo().search(domain_over_due, order='id desc')
                        if sort_by and flag_sort:
                            reverse = False
                            if flag_sort == 'desc':
                                reverse = True
                            if sort_by == 'name':
                                res_not_limit = model_obj.sudo().search(domain_over_due, order='name %s' % flag_sort)
                            elif sort_by == 'name_request':
                                res_not_limit = model_obj.sudo().search(domain_over_due,
                                                                        order='name_request %s' % flag_sort)
                            elif sort_by == 'bas_limit_time':
                                res_not_limit = model_obj.sudo().search(domain_over_due,
                                                                        order='bas_limit_time %s' % flag_sort)
                            elif sort_by == 'deadline_date':
                                res_not_limit = model_obj.sudo().search(domain_over_due,
                                                                        order='deadline_date %s' % flag_sort)
                            elif sort_by == 'state':
                                res_not_limit = model_obj.sudo().search(domain_over_due).sorted(
                                    lambda x: x.stage_id.name,
                                    reverse=reverse)
                            elif sort_by == 'create_by_name':
                                res_not_limit = model_obj.sudo().search(domain_over_due).sorted(
                                    lambda x: x.created_by_id.name,
                                    reverse=reverse)
                            elif sort_by == 'user_name':
                                res_not_limit = model_obj.sudo().search(domain_over_due).sorted(
                                    lambda x: x.user_id.name,
                                    reverse=reverse)
                            elif sort_by == 'category_id':
                                res_not_limit = model_obj.sudo().search(domain_over_due).sorted(
                                    lambda x: x.category_id.name,
                                    reverse=reverse)
                            else:
                                res_not_limit = model_obj.sudo().search(domain_over_due, order='id desc')
                        else:
                            res_not_limit = model_obj.sudo().search(domain_over_due, order='id desc')

                        number_page = int(len(res_not_limit) / limit)
                        if len(res_not_limit) % limit != 0:
                            number_page += 1
                        if page == 1 and len(res_not_limit) == 1:
                            for r in res_not_limit[:1]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime('%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) >= limit and len(res_not_limit) != 1:
                            for r in res_not_limit[:limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # create_ir_att_url = create_attachment.local_url
                                # create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page == 1 and len(res_not_limit) < limit and len(res_not_limit) != 1:
                            for r in res_not_limit:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                create_ir_att_url = create_attachment.local_url
                                create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit < len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit: page * limit]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                create_ir_att_url = create_attachment.local_url
                                create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)
                        if page > 1 and page <= number_page and page * limit >= len(res_not_limit) and len(
                                res_not_limit) != 1:
                            for r in res_not_limit[(page - 1) * limit:]:
                                web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                                create_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.created_by_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                create_ir_att_url = create_attachment.local_url
                                create_attachment_url = (web_base_url or '') + (create_ir_att_url or '')
                                create_attachment_url = create_attachment.datas

                                user_attachment = self.env['ir.attachment'].sudo().search(
                                    [('res_id', '=', r.user_id.partner_id.id), ('res_field', '=', 'image_128'),
                                     ('res_model', '=', 'res.partner')], limit=1)
                                # user_ir_att_url = user_attachment.local_url
                                # user_attachment_url = (web_base_url or '') + (user_ir_att_url or '')
                                user_attachment_url = user_attachment.datas
                                process = False
                                if r.deadline_date and not r.flag_cancel and not r.flag_reject and not r.closed:
                                    diff = r.deadline_date - datetime.now()
                                    days, seconds = diff.days, diff.seconds
                                    process = days * 24 + seconds // 3600
                                val = self._prepare_request_vals(r, process, user_attachment_url, create_attachment_url,
                                                                 res_not_limit)
                                # val = {
                                #     'id': r.id,
                                #     'name': r.name or '',
                                #     'name_request': r.name_request or '',
                                #     'state': r.stage_id.name or '',
                                #     'deadline_date': r.deadline_date.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.deadline_date else '',
                                #     'bas_limit_time': r.bas_limit_time or 0,
                                #     'state_color': r.stage_id.res_bg_color or '',
                                #     'type': r.type or '',
                                #     'process': process,
                                #     'started': r.started,
                                #     'closed': r.closed,
                                #     'flag_active': r.flag_active,
                                #     'flag_cancel': r.flag_cancel,
                                #     'flag_reject': r.flag_reject,
                                #     'waiting_done': r.waiting_done,
                                #     'refuse_done': r.refuse_done,
                                #     'flag_approved': r.flag_approved,
                                #     'request_type': r.type,
                                #     'user_id': r.user_id.id if r.user_id else -1,
                                #     'user_id_status': r.get_user_id_status(),
                                #     'hr_rate_id': r.hr_rate_id.id if r.hr_rate_id else -1,
                                #     'created_by_id': r.created_by_id.id if r.created_by_id else -1,
								#     'created_by_status': r.get_created_by_status(),
                                #     'count_request': len(res_not_limit) if res_not_limit else 0,
                                #     'create_by_name': r.created_by_id.name if r.created_by_id else '',
                                #     'create_by_avatar_url': create_attachment_url,
                                #     'author_department_name': r.author_department_id.name or '',
                                #     'user_name': r.user_id.name if r.user_id else '',
                                #     'user_avatar_url': user_attachment_url,
                                #     'assign_department_name': r.assign_department.name or '',
                                #     'impact_id': r.default_impact or '',
                                #     'urgency_id': r.default_urgency or '',
                                #     'security_level': r.security_level or '',
                                #     'sub_request': 0,
                                #     'mobile_phone_create': r.created_by_id.employee_id.mobile_phone or '',
                                #     'work_email_create': r.created_by_id.employee_id.work_email or '',
                                #     'mobile_phone_user': r.user_id.employee_id.mobile_phone or '',
                                #     'work_email_user': r.user_id.employee_id.work_email or '',
                                #     'date_created': r.date_created.strftime(
                                #         '%Y-%m-%d %H:%M:%S') if r.date_created else '',
                                # }
                                result.append(val)

        if model == 'generic.service':
            if type_menu == 'service_desk':
                res = model_obj.sudo().search(
                    [('is_service_desk', '=', True), '|', ('name', 'ilike', key), ('code', 'ilike', key)], limit=limit,
                    order='id desc')
                for r in res:
                    val = {
                        'id': r.id,
                        'code': r.code or '',
                        'name': r.name or ''
                    }
                    result.append(val)
            else:
                res = model_obj.sudo().search(['|', ('name', 'ilike', key), ('code', 'ilike', key)], limit=limit, order='id desc')
                for r in res:
                    val = {
                        'id': r.id,
                        'code': r.code or '',
                        'name': r.name or ''
                    }
                    result.append(val)
        if model in ('bas.project.management', 'fund.center', 'commitment.group'):
            res = model_obj.sudo().search(['|', ('name', 'ilike', key), ('code', 'ilike', key)], limit=limit, order='id desc')
            for r in res:
                val = {
                    'id': r.id,
                    'code': r.code or '',
                    'name': r.name or ''
                }
                result.append(val)
        if model == 'request.type':
            if filter_domain_service:
                if type_menu == 'service_desk':
                    ar_type_ids = self.env['generic.assign.policy'].search([('type_id', '!=', False)]).mapped('type_id').ids
                    res = model_obj.sudo().search([('service_ids', '=', filter_domain_service), ('child_ids', '=', False),
                                                   ('id', 'in', ar_type_ids),
                                                   '|', ('name', 'ilike', key), ('code', 'ilike', key)
                                                   ], limit=limit, order='id desc')
                else:
                    res = model_obj.sudo().search(
                        [('service_ids', '=', filter_domain_service), ('child_ids', '=', False), '|',
                         ('name', 'ilike', key),
                         ('code', 'ilike', key)], limit=limit, order='id desc')
                for r in res:
                    if not (r.categ_line_ids.filtered(lambda x: type_menu in x.mapped('type_ids').mapped('code') or
                                                                (not x.type_ids and type_menu != 'cms'))):
                        continue
                    val = r._get_details()
                    result.append(val)
            else:
                if type_menu == 'service_desk':
                    ar_type_ids = self.env['generic.assign.policy'].search([('type_id', '!=', False)]).mapped('type_id').ids
                    res = model_obj.sudo().search([('child_ids', '=', False), ('id', 'in', ar_type_ids),
                                                   '|', ('name', 'ilike', key), ('code', 'ilike', key)], limit=limit, order='id desc')
                else:
                    res = model_obj.sudo().search([('child_ids', '=', False), '|', ('name', 'ilike', key),
                                                   ('code', 'ilike', key)], limit=limit, order='id desc')
                for r in res:
                    if not (r.categ_line_ids.filtered(lambda x: type_menu in x.mapped('type_ids').mapped('code') or
                                                                (not x.type_ids and type_menu != 'cms'))):
                        continue
                    val = {
                        'id': r.id,
                        'code': r.code or '',
                        'name': r.name or ''
                    }
                    result.append(val)
        if model == 'request.category':
            if filter_domain_type:
                request_type_id = self.env['request.type'].sudo().search([('id', '=', filter_domain_type)])
                if request_type_id and request_type_id.categ_line_ids.mapped('categ_ids'):
                    categ_ids = []
                    for line in request_type_id.categ_line_ids:
                        if line.categ_ids and (type_menu in line.type_ids.mapped('code') or (not line.type_ids and type_menu != 'cms')):
                            for c in line.categ_ids:
                                categ_ids.append(c.id)
                    res = model_obj.sudo().search([('id', 'in', categ_ids), '|', ('name', 'ilike', key),
                                                   ('code', 'ilike', key)], limit=limit, order='id desc')
                    for r in res:
                        val = {
                            'id': r.id,
                            'code': r.code or '',
                            'name': r.name or ''
                        }
                        result.append(val)
            else:
                res = model_obj.sudo().search(['|', ('name', 'ilike', key), ('code', 'ilike', key)], limit=limit, order='id desc')
                for r in res:
                    val = {
                        'id': r.id,
                        'code': r.code or '',
                        'name': r.name or ''
                    }
                    result.append(val)
        if model == 'hr.department':
            department_domain = []
            if request_type_id:
                request_type_obj = self.env['request.type'].sudo().search([('id', '=', request_type_id)])
                if type_menu == 'cms' and request_type_obj.undefined:
                    department_domain = expression.AND([
                        department_domain,
                        [('org_level', '<', 7)]
                    ])
            if filter_domain_service:
                department_domain = expression.AND([
                    department_domain,
                    [('service_ids', '=', filter_domain_service), '|', '|', ('name_short', 'ilike', key),
                     ('name', 'ilike', key), ('code', 'ilike', key)]
                ])
                res = model_obj.sudo().search(department_domain, limit=limit, order='code asc')
                for r in res:
                    val = {
                        'id': r.id,
                        'code': r.code or '',
                        'name': r.name or '',
                        'name_parent': r.parent_id.name or '',
                        'name_grand_parent': r.parent_id.parent_id.name or '',
                    }
                    result.append(val)
            else:
                department_domain = expression.AND([
                    department_domain,
                    ['|', '|', ('name_short', 'ilike', key), ('name', 'ilike', key), ('code', 'ilike', key)]
                ])
                res = model_obj.sudo().search(department_domain, limit=limit, order='code asc')
                for r in res:
                    val = {
                        'id': r.id,
                        'code': r.code or '',
                        'name': r.name or '',
                        'name_parent': r.parent_id.name or '',
                        'name_grand_parent': r.parent_id.parent_id.name or '',
                    }
                    result.append(val)
        if model == 'mail.channel':
            res = model_obj.sudo().search([('name', 'ilike', key)], order='id desc')
            for r in res:
                if user.partner_id in r.channel_partner_ids:
                    attachment = self.env['ir.attachment'].sudo().search([('res_id', '=', r.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'mail.channel')],
                                                                         limit=1)
                    ir_att_url = attachment.local_url
                    web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                    avatar_url = (web_base_url or '') + (ir_att_url or '')
                    val = {
                        'id': r.id,
                        'name': r.name or '',
                        'avatar_url': avatar_url
                    }
                    result.append(val)
        if model == 'res.users':
            if filter_domain_ad:
                department_id = self.env['hr.department'].search([('id', '=', filter_domain_ad)])
                depart_ids = []

                # def get_all_child(child):
                #     depart_ids.append(child.id)
                #     for c in child.child_ids:
                #         get_all_child(c)
                if department_id.child_ids:
                    for cl in department_id.child_ids:
                        depart_ids.append(cl.id)
                depart_ids.append(filter_domain_ad)

                employee = self.env['hr.employee'].sudo().search([('department_id', 'in', depart_ids), '|', '|', ('name', 'ilike', key),
                                                                  ('barcode', 'ilike', key), ('work_email', 'ilike', key)], order='name asc')
            elif filter_domain_pbct:
                department_id = self.env['hr.department'].search([('id', '=', filter_domain_ad)])
                depart_ids = []

                # def get_all_child(child):
                #     depart_ids.append(child.id)
                #     for c in child.child_ids:
                #         get_all_child(c)
                if department_id.child_ids:
                    for cl in department_id.child_ids:
                        depart_ids.append(cl.id)
                depart_ids.append(filter_domain_pbct)
                employee = self.env['hr.employee'].sudo().search([('department_id', 'in', depart_ids), '|', '|', ('name', 'ilike', key),
                                                                  ('barcode', 'ilike', key), ('work_email', 'ilike', key)], order='name asc')
            elif filter_domain_project:
                project_id = self.env['bas.project.management'].sudo().search([('id', '=', filter_domain_project)], limit=1)

                employee_ids = project_id.project_employee_ids.mapped('employee_id').ids
                employee = self.env['hr.employee'].sudo().search([('id', 'in', employee_ids), '|', '|', ('name', 'ilike', key),
                                                                  ('barcode', 'ilike', key), ('work_email', 'ilike', key)],
                                                                 order='name asc')

            else:
                employee = self.env['hr.employee'].sudo().search(['|', '|', ('name', 'ilike', key), ('barcode', 'ilike', key),
                                                                  ('work_email', 'ilike', key)], order='name asc')
            if employee:
                user = model_obj.sudo().search([('employee_id', 'in', employee.ids)])
                if user:
                    # list_user_order = []
                    number_page = int(len(user) / limit)
                    if len(user) % limit != 0:
                        number_page += 1
                    if page == 1 and len(user) == 1:
                        for r in user[:1]:
                            attachment = self.env['ir.attachment'].sudo().search([('res_id', '=', r.partner_id.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                                                                                 limit=1)
                            ir_att_url = attachment.local_url
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            # avatar_url = (web_base_url or '') + (ir_att_url or '')
                            avatar_url = attachment.datas
                            val = {
                                'id': r.id,
                                'name': r.partner_id.name if r.partner_id else '',
                                'department_name': r.department_id.name or '',
                                'department_id': r.department_id.id if r.department_id else '',
                                'avatar_url': avatar_url,
                                'work_email': r.work_email or '',
                                'barcode': r.barcode or '',
                                'email_azure': r.login or '',
                            }
                            result.append(val)
                    if page == 1 and len(user) >= limit and len(user) != 1:
                        for r in user[:limit]:
                            attachment = self.env['ir.attachment'].sudo().search([('res_id', '=', r.partner_id.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                                                                                 limit=1)
                            ir_att_url = attachment.local_url
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            # avatar_url = (web_base_url or '') + (ir_att_url or '')
                            avatar_url = attachment.datas
                            val = {
                                'id': r.id,
                                'name': r.partner_id.name if r.partner_id else '',
                                'department_name': r.department_id.name or '',
                                'department_id': r.department_id.id if r.department_id else '',
                                'avatar_url': avatar_url,
                                'work_email': r.work_email or '',
                                'barcode': r.barcode or '',
                                'email_azure': r.login or '',
                            }
                            result.append(val)
                    if page == 1 and len(user) < limit and len(user) != 1:
                        for r in user:
                            attachment = self.env['ir.attachment'].sudo().search([('res_id', '=', r.partner_id.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                                                                                 limit=1)
                            ir_att_url = attachment.local_url
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            # avatar_url = (web_base_url or '') + (ir_att_url or '')
                            avatar_url = attachment.datas
                            val = {
                                'id': r.id,
                                'name': r.partner_id.name if r.partner_id else '',
                                'department_name': r.department_id.name or '',
                                'department_id': r.department_id.id if r.department_id else '',
                                'avatar_url': avatar_url,
                                'work_email': r.work_email or '',
                                'barcode': r.barcode or '',
                                'email_azure': r.login or '',
                            }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit < len(user) and len(user) != 1:
                        for r in user[(page - 1) * limit: page * limit]:
                            attachment = self.env['ir.attachment'].sudo().search([('res_id', '=', r.partner_id.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                                                                                 limit=1)
                            ir_att_url = attachment.local_url
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            # avatar_url = (web_base_url or '') + (ir_att_url or '')
                            avatar_url = attachment.datas
                            val = {
                                'id': r.id,
                                'name': r.partner_id.name if r.partner_id else '',
                                'department_name': r.department_id.name or '',
                                'department_id': r.department_id.id if r.department_id else '',
                                'avatar_url': avatar_url,
                                'work_email': r.work_email or '',
                                'barcode': r.barcode or '',
                                'email_azure': r.login or '',
                            }
                            result.append(val)
                    if page > 1 and page <= number_page and page * limit >= len(user) and len(user) != 1:
                        for r in user[(page - 1) * limit:]:
                            attachment = self.env['ir.attachment'].sudo().search([('res_id', '=', r.partner_id.id), ('res_field', '=', 'image_128'), ('res_model', '=', 'res.partner')],
                                                                                 limit=1)
                            ir_att_url = attachment.local_url
                            web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
                            # avatar_url = (web_base_url or '') + (ir_att_url or '')
                            avatar_url = attachment.datas
                            val = {
                                'id': r.id,
                                'name': r.partner_id.name if r.partner_id else '',
                                'department_name': r.department_id.name or '',
                                'department_id': r.department_id.id if r.department_id else '',
                                'avatar_url': avatar_url,
                                'work_email': r.work_email or '',
                                'barcode': r.barcode or '',
                                'email_azure': r.login or '',
                            }
                            result.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Find info successfully'),
            'list_result': result,
        }
        return return_data
