# Created by trananhdung on 23/12/2021
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
import logging

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    is_bid_forwarding = fields.Boolean(string='Cần chuyển sang HS thầu')
    bid_forwarding_request_id = fields.Many2one(comodel_name='request.request', string='Công việc chuyển thầu')
    bid_forwarding_root_request_id = fields.Many2one(comodel_name='request.request',
                                                     related='bid_forwarding_request_id.root_request_id',
                                                     readonly=True)
    bid_request_ids = fields.One2many(comodel_name='request.request',
                                      inverse_name='bid_forwarding_request_id',
                                      string='Các HS thầu')

    def _link_related_request_for_bid(self):
        """
        Using for link cms and bidding cms
        Just call after created new request
        @return:
        """
        if not self.bid_forwarding_request_id.id or self.root_request_id.id != self.id:
            return False
        self.ensure_one()
        self.write({'related_request_ids': [(6, 0, [self.bid_forwarding_request_id.root_request_id.id])]})
        self.bid_forwarding_request_id.root_request_id.write({'related_request_ids': [(4, self.id)]})
        return True

    @api.model_create_multi
    @api.returns('self', lambda value: value.id)
    def create(self, vals_list):
        """

        @param vals_list:
        @return:
        """
        records = super(RequestRequest, self).create(vals_list)
        for record in records:
            record._link_related_request_for_bid()
        return records

    def get_request_detail_data(self, get_children=False, limit_recs=False):
        res = super(RequestRequest, self).get_request_detail_data(get_children=get_children, limit_recs=limit_recs)
        bid_request_ids = []
        for bid_request in self.bid_request_ids:
            bid_request_ids.append({
                "id": bid_request.id,
                "name": bid_request.name,
                "name_request": bid_request.name_request,
                "state": bid_request.get_style_by_status(),
            })
        bid_forwarding_request_id = {}
        if self.bid_forwarding_request_id:
            bid_forwarding_request_id = {
                "id": self.bid_forwarding_request_id.id,
                "name": self.bid_forwarding_request_id.name,
                "name_request": self.bid_forwarding_request_id.name_request,
                "state": self.bid_forwarding_request_id.get_style_by_status(),
            }
        bid_forwarding_root_request_id = {}
        if self.bid_forwarding_request_id and self.bid_forwarding_request_id.root_request_id:
            bid_forwarding_root_request = self.bid_forwarding_request_id.root_request_id
            bid_forwarding_root_request_id = {
                "id": bid_forwarding_root_request.id,
                "name": bid_forwarding_root_request.name,
                "name_request": bid_forwarding_root_request.name_request,
                "state": bid_forwarding_root_request.get_style_by_status(),
            }
        res.update({
            'bid_request_ids': bid_request_ids,
            'bid_forwarding_request_id': bid_forwarding_request_id,
            'bid_forwarding_root_request_id': bid_forwarding_root_request_id,
        })
        return res

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        """
        Override from sz2_mobile_app_api/models/request_request.py
        @param api_vals:
        @param author_department:
        @return:
        """

        vals = super(RequestRequest, self)._prepare_request_vals_from_api(api_vals, author_department)
        bid_forwarding_request_id = api_vals.get('bid_forwarding_request_id', False)
        vals.update(bid_forwarding_request_id=bid_forwarding_request_id)
        return vals

    def clone_request(self, source_id, user, for_bidding_request=None, **kwargs):
        data = super(RequestRequest, self).clone_request(source_id, user, **kwargs)
        if for_bidding_request and 'clone_request' in data:
            data['clone_request'].update(bid_forwarding_request_id=int(source_id))
        return data

    def check_create_bid_cms(self):
        """Check can show button 'Chuyen thau'"""
        return self.is_bid_forwarding and not self.bid_request_ids

    def _adjust_sla(self, exclude=False):
        """
        Override from dependent to add some functions
        @return:
        """
        if not self.parent_id.id and self.bid_forwarding_request_id.id:
            return self._adjust_sla_for_bid_forwarding_request()
        else:
            return super(RequestRequest, self)._adjust_sla(exclude)

    def _update_sla(self, updated_ids=None, to_update_ids=None):
        """

        @param updated_ids: list of int
        @param to_update_ids: list of int
        @return:
        """
        res = super(RequestRequest, self)._update_sla(updated_ids, to_update_ids)
        self._adjust_sla_for_bid_forwarding_request()
        return res

    def _adjust_sla_for_bid_forwarding_request(self):
        """

        @return:
        """
        if self.bid_forwarding_request_id.id and not self.parent_id.id:
            # Change deadline of bid forwarding request to bidding cms deadline
            self.bid_forwarding_request_id.write({'deadline_date': self.deadline_date})

            # Correct sla for next requests of bid request after bid forwarding request change the deadline
            self.bid_forwarding_request_id._correct_sla_for_affected_request()

    def _action_start(self):
        """
        Override from dependent to add some functions
        @return:
        """
        res = super(RequestRequest, self)._action_start()
        self._adjust_sla_for_bid_forwarding_request()
        return res

    def _action_cancel(self, cancel_stage, reason=False):
        """

        @param cancel_stage:
        @param reason:
        @return:
        """
        res = super(RequestRequest, self)._action_cancel(cancel_stage, reason)
        if not self.parent_id.id and self.bid_forwarding_request_id.id:
            self.bid_forwarding_request_id.with_context(force_do_action=True).action_cancel(reason)
        return res

    def _action_reject(self, reason=False):
        res = super(RequestRequest, self)._action_reject(reason)
        if not self.parent_id.id and self.bid_forwarding_request_id.id:
            self.bid_forwarding_request_id.with_context(force_do_action=True)._action_reject(reason)
        return res
    
    def _action_close(self, reason=None):
        """

        @param reason:
        @return:
        """
        check_forward_done_reason = bool(self._is_last_approval_request() and self.root_request_id.bid_forwarding_request_id.id)

        if self.env.context.get(f'done_reason_for_bid_request_{self.id}', False) and self.is_bid_forwarding:
            reason = self.env.context.get(f'done_reason_for_bid_request_{self.id}', False)

        # Checking for pass done reason to bid forwarding request
        if check_forward_done_reason:
            ctx = {f'done_reason_for_bid_request_{self.root_request_id.bid_forwarding_request_id.id}': reason}
        else:
            ctx = {}

        res = super(RequestRequest, self.with_context(**ctx))._action_close(reason)

        if not self.parent_id.id and self.bid_forwarding_request_id.id:
            self.bid_forwarding_request_id.with_context(force_do_action=True)._action_close(reason)

        return res

    def _get_bid_config(self):
        return self.env['request.bid'].get_config(self.service_id, self.type_id,
                                                  self.category_id, self.assign_department)

    def _create_subrequests(self, created_wkf_ids=None):
        """
        Override function to check whether we need to mark this request is bid forwarding or not
        @param created_wkf_ids:
        @return:
        """
        if self.root_request_id.bid_forwarding_request_id.id:
            return super(RequestRequest, self)._create_subrequests(created_wkf_ids)
        elif bool(self._get_bid_config().ids):
            self.is_bid_forwarding = True
            return self
        else:
            return super(RequestRequest, self)._create_subrequests(created_wkf_ids)
