# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError, AccessError
from odoo.osv import expression
from datetime import datetime, timedelta, date
import logging

_logger = logging.getLogger(__name__)


class RequestRequestInherit(models.Model):
    _inherit = 'request.request'

    def init(self):
        print("===========Init get_parent_request_for_leafs =================")
        self._cr.execute(
            """
            DROP FUNCTION IF EXISTS get_parent_request_for_leafs;
            CREATE OR REPLACE FUNCTION public.get_parent_request_for_leafs(leaf_ids INTEGER[])
            RETURNS TABLE (
                id                   INT,
                root_request_id      INT,
                parent_id            INT,
                leaf_id              INT
            )
            AS
            $BODY$
            BEGIN
                RETURN query (
                    WITH RECURSIVE ct_request(id, root_request_id, parent_id, leaf_id) AS (
                        SELECT t.id, t.root_request_id, t.parent_id, t.id leaf_id
                        FROM request_request t
                        WHERE t.id = ANY(leaf_ids)
                    UNION ALL
                        SELECT t.id, t.root_request_id, t.parent_id, st.leaf_id
                        FROM request_request t, ct_request st
                        WHERE t.id = st.parent_id
                    )
                    SELECT * FROM ct_request
                );
            END;
            $BODY$
                LANGUAGE plpgsql;

            DROP FUNCTION IF EXISTS get_child_request;
            CREATE OR REPLACE FUNCTION get_child_request(request_ids integer[])
            RETURNS TABLE (
                id                   INT,
                root_request_id      INT,
                parent_id            INT,
                leaf_id              INT
            )
            LANGUAGE plpgsql
            as
            $$
            BEGIN
                RETURN query (
                    WITH RECURSIVE ct_request(id, root_request_id, parent_id, leaf_id) AS (
                        SELECT t.id, t.root_request_id, t.parent_id, t.id leaf_id
                        FROM request_request t
                        WHERE t.parent_id = ANY(request_ids)
                    UNION ALL
                        SELECT t.id, t.root_request_id, t.parent_id, st.leaf_id
                        FROM request_request t, ct_request st
                        WHERE t.parent_id = st.id
                    )
                    SELECT * FROM ct_request
                );
            END;
            $$;
            """
        )
        
    def _get_published_model_action(self):
        published_model_action = super(RequestRequestInherit, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_requests_for_inspector',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestRequestInherit, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_requests_for_inspector': ['sz_request_tracking_profile.res_permissions_tracking_list_profile'],

        })
        return published_action_permissions

    def get_list_requests_for_inspector(self, filter_conditions=None, filter_statistic=None, page=1,
                                        limit=20, sort='id desc', sort_by='id desc',
                                        received_over_due=False, rq_not_done_urgency=False,
                                        rq_not_done_not_urgency=False,
                                        view_type='web'):
        if filter_conditions is None:
            filter_conditions = {}

        self._validate_params_for_list(filter_conditions)

        filter_domain = self._prepare_domain_for_list_request(filter_conditions=filter_conditions)

        keyword = filter_conditions.get('keyword', False)
        domain_for_inspector = self._prepare_domain_list_request_for_inspector(keyword=keyword)

        domain = expression.AND([filter_domain, domain_for_inspector])

        offset = limit * (page - 1) if (limit and page) else None

        count_rq_not_done_urgency = False
        count_rq_not_done_not_urgency = False
        count_received_over_due = False
        if rq_not_done_urgency:
            domain_not_done_urgency = expression.AND([domain, [('default_urgency', '=', '2')]])
            count_rq_not_done_urgency = self.search(domain_not_done_urgency, count=True)
        if rq_not_done_not_urgency:
            domain_not_done_not_urgency = expression.AND([domain, [('default_urgency', '=', '1')]])
            count_rq_not_done_not_urgency = self.search(domain_not_done_not_urgency, count=True)
        if received_over_due:
            domain_over_due = expression.AND([domain, [('deadline_date', '<', datetime.now())]])
            count_received_over_due = self.search(domain_over_due, count=True)

        self.with_context(refresh_cache=True).get_style_by_status()
        if not filter_conditions.get('group_parent', False):
            domain = expression.AND([
                domain, [('is_leaf', '=', True)]
            ])
            _logger.info('get_list_requests_for_inspector with group_parent: False has domain: %s', domain)
            # rec_all_count = self.search(domain, count=True)
            # recs = self.search(domain, offset=offset, limit=limit, order=sort)
            # result = recs.get_request_not_group_by()
            result, rec_all_count = self.get_request_not_group_by(domain, offset=offset, limit=limit, sort=sort)
        else:
            _logger.info('get_list_requests_for_inspector with group_parent: True has domain: %s', domain)

            result, rec_all_count = self.get_request_list_group_by_parent(
                domain, keyword=keyword, offset=offset, limit=limit, sort=sort)

        res = {
            'data': result,
        }

        #   Separating to increase performance when exporting excel files
        if not self.env.context.get('export_excel', False):
            res.update({
                'fields': self.get_list_view_elements(view_type),
                'total_record': rec_all_count,
                'total_over_due': count_received_over_due,
                'total_urgency': count_rq_not_done_urgency,
                'total_not_urgency': count_rq_not_done_not_urgency
            })

        return res

    def _prepare_domain_list_request_for_inspector(self, keyword=None):
        """
        @return: domain
        """
        now = datetime.now()

        # Get all tracking rule for current user
        tracking_details = self.env['request.tracking.profile.detail'].search([
            '&', '&',
            ('person_in_charge', '=', self.env.user.id),
            ('tracking_id.status', '=', 'approved'),
            '&',
            '|', ('date_from', '=', False), '&', ('date_from', '!=', False), ('date_from', '<=', now),
            '|', ('date_to', '=', False), '&', ('date_to', '!=', False), ('date_to', '>=', now)
        ])

        tracking_domain = [('id', '=', False)]
        for rec in tracking_details:
            list_profile = rec.request_group_id
            for profile in list_profile:
                group_domain = None
                group_department_domain = []
                if profile.impact:
                    group_domain = expression.AND([group_domain, [('default_impact', '=', profile.impact)]])
                if profile.urgency:
                    group_domain = expression.AND([group_domain, [('default_urgency', '=', profile.urgency)]])
                if profile.generic_service_ids.ids:
                    group_domain = expression.AND(
                        [group_domain, [('service_id.id', 'in', profile.generic_service_ids.ids)]])
                if profile.request_type_ids.ids:
                    group_domain = expression.AND(
                        [group_domain, [('type_id.id', 'in', profile.request_type_ids.ids)]])
                if profile.author_department_ids.ids:
                    group_department_domain = expression.OR([
                        group_department_domain, ['&',
                                                  '|',
                                                  ('author_department_id', 'in', profile.author_department_ids.ids),
                                                  ('partner_department_id', 'in', profile.author_department_ids.ids),
                                                  '|',
                                                  ('is_leaf', '=', True),
                                                  ('parent_id', '=', False)]])
                if profile.assign_department_ids.ids:
                    group_department_domain = expression.OR([
                        group_department_domain, ['&',
                                                  '|',
                                                  ('assign_department', 'in', profile.assign_department_ids.ids),
                                                  ('partner_department_id', 'in', profile.assign_department_ids.ids),
                                                  '|',
                                                  ('is_leaf', '=', True),
                                                  ('parent_id', '=', False)]])
                if group_department_domain:
                    group_domain = expression.AND([group_domain, group_department_domain])
                if group_domain is not None:
                    tracking_domain = expression.OR([tracking_domain, group_domain])

        tracking_domain = expression.AND([tracking_domain, [('type', '=', 'cms')]])

        # Apply keyword filter within the permitted domain
        if keyword and keyword.strip() != '':
            keyword = keyword.strip()
            keyword_domain = ['|', ('name', 'ilike', keyword), ('name_request', 'ilike', keyword)]
            tracking_domain = expression.AND([tracking_domain, keyword_domain])

        return tracking_domain

    def check_detail_request_security(self, raise_exception=True):
        # Validate recordset is not empty before ensure_one()
        if len(self) == 0 or not self.ids:
            if raise_exception:
                raise AccessError('Không tìm thấy bản ghi!')
            return False

        self.ensure_one()

        domain = []

        domain = self.with_context(active_request=False).add_department_rule(domain)

        domain = expression.OR(
            [domain, [('public', '=', True), ('assign_department', '=', self.env.user.user_department_id.id)]])

        # domain = expression.AND([domain, ['|', '|',
        #                                   ('id', '=', self.id),
        #                                   ('id', 'child_of', self.id),
        #                                   ('id', 'parent_of', self.id)]])
        
        ids = [self.id]
        self._cr.execute("""
            SELECT id FROM get_parent_request_for_leafs(%s) 
            UNION 
            SELECT id FROM get_child_request(%s)
            UNION 
            SELECT id FROM request_request 
            WHERE parent_id = (SELECT parent_id FROM request_request WHERE id = %s) 
            AND parent_id IS NOT NULL
        """, ([self.id, ], [self.id, ], self.id))
        for d in self._cr.dictfetchall():
            ids.append(d['id'])
        domain = expression.AND([domain, [('id', 'in', ids)]])

        domain_for_inspector = self._prepare_domain_list_request_for_inspector()
        # if domain_for_inspector:
        domain = expression.OR([domain, domain_for_inspector])
            # domain = expression.AND([domain, [('type', '=', 'cms')]])

        #check thêm điều kiện nhân viên đó có được đánh giá công việc
        request_rating = self.env['request.rating'].search([('request_id', '=', self.id),
                                                            ('reviewer_id', '=', self.env.user.id)])
        check_result = self.search(domain, count=True)

        if not check_result and len(request_rating) == 0:
            raise AccessError('Bạn không có quyền nhìn bản ghi này!')

    def _action_start(self):
        """
        Send notify when request is created and need to start
        @return:
        """

        res = super(RequestRequestInherit, self)._action_start()

        if not self.parent_id and self.type == 'cms':
            self.check_push_noti_cms()

        return res

    def check_push_noti_cms(self):
        domain = []
        domain_department = []

        if self.default_impact:
            domain = expression.AND([domain, [('impact', '=', self.default_impact)]])
        if self.default_urgency:
            domain = expression.AND([domain, [('urgency', '=', self.default_urgency)]])
        if self.service_id:
            domain = expression.AND([domain, [('generic_service_ids', 'in', [self.service_id.id])]])
        if self.type_id:
            domain = expression.AND([domain, [('request_type_ids', 'in', [self.type_id.id])]])

        if self.author_department_id:
            domain_department = expression.OR(
                [domain_department, [('author_department_ids', 'in', [self.author_department_id.id])]])
        if self.assign_department:
            domain_department = expression.OR(
                [domain_department, [('assign_department_ids', 'in', [self.assign_department.id])]])

        if domain_department:
            domain = expression.AND([domain, domain_department])

        list_request_group = self.env['request.group'].search(domain)
        if not list_request_group:
            return True

        list_receiver_ids = []
        for req_gr in list_request_group:
            list_tracking_detail = self.env['request.tracking.profile.detail'].search(
                [('request_group_id.id', 'in', [req_gr.id]),
                 ('date_from', '<', datetime.now()), ('date_to', '>', datetime.now())])
            if not list_tracking_detail:
                return True
            for tracking_detail in list_tracking_detail:
                if tracking_detail.tracking_id.status != 'approved':
                    continue
                if tracking_detail.person_in_charge:
                    if tracking_detail.person_in_charge.id not in list_receiver_ids:
                        list_receiver_ids.append(tracking_detail.person_in_charge.id)
                else:
                    if tracking_detail.tracking_id.create_uid.id not in list_receiver_ids:
                        list_receiver_ids.append(tracking_detail.tracking_id.create_uid.id)

        if len(list_receiver_ids) > 0:
            self.env['bas.push.noti'].action_push_noti(action_type='send_check_request_cms',
                                                       res_id=self.id,
                                                       user_ids=list_receiver_ids)

        return True

