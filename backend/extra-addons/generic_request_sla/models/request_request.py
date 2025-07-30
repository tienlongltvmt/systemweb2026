import logging
from typing import Any, Union

from odoo import fields, models, api, _
from odoo.models import Model

from .request_sla_control import SLA_STATE

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    sla_control_ids = fields.One2many(
        'request.sla.control', 'request_id', 'SLA Controls', readonly=True,
        copy=False)

    # SLA state related fields
    # sla_state = fields.Selection(
    #     SLA_STATE, 'SLA State', compute='_compute_sla_state',
    #     readonly=True, store=True, index=True, compute_sudo=True)  # TODO: Deprecated - need to remove
    # sla_user_id = fields.Many2one(
    #     'res.users', readonly=True, compute='_compute_sla_state',
    #     compute_sudo=True, string='SLA Responsible User')  # TODO: Deprecated - need to remove
    # sla_warn_date = fields.Datetime(
    #     'SLA Warn date', index=True, store=True, compute='_compute_sla_state',
    #     compute_sudo=True)  # TODO: Deprecated - need to remove
    # sla_limit_date = fields.Datetime(
    #     'SLA Limit date', index=True, store=True, compute='_compute_sla_state',
    #     compute_sudo=True)  # TODO: Deprecated - need to remove
    #
    # @api.depends('sla_control_ids', 'sla_control_ids.sla_state',
    #              'sla_control_ids.sla_active',
    #              'sla_control_ids.sla_rule_id.sequence')
    # def _compute_sla_state(self):
    #     for record in self:
    #         if not record.sla_control_ids:
    #             record.update({
    #                 'sla_state': False,
    #                 'sla_warn_date': False,
    #                 'sla_limit_date': False,
    #                 # 'sla_user_id': False,
    #             })
    #             continue
    #         sla_control = record.sla_control_ids.filtered(
    #             lambda r: r.sla_rule_id == record.type_id.sla_main_rule_id)
    #         record.update({
    #             'sla_state': sla_control.sla_state,
    #             'sla_warn_date': sla_control.warn_date,
    #             'sla_limit_date': sla_control.limit_date,
    #             # 'sla_user_id': sla_control.user_id,
    #         })

    # def _filter_sla_rule_line(self, rule_line):
    #     """ Check if specified sla rule line is applicable for this request
    #     """
    #     if rule_line.sudo().category_ids:
    #         if not self.category_id:
    #             return False
    #         if self.category_id.id not in rule_line.sudo().category_ids.ids:
    #             return False
    #     return True

    # def _get_sla_rule_line(self, rule):
    #     """ Get SLA Rule line to be applied to this request.
    #
    #         :param rule: single record of 'request.sla.rule'
    #         :return: single record of 'request.sla.rule.line'
    #     """
    #     for rule_line in rule.rule_line_ids:
    #         if self._filter_sla_rule_line(rule_line):
    #             return rule_line
    #     return False

    def _prepare_sla_control_line(self, rule):
        warn_time, limit_time = rule.warn_time, rule.limit_time
        if rule.sudo().sla_calendar_id:
            calendar_id = rule.sudo().sla_calendar_id.id
        else:
            calendar_id = rule.request_type_id.sudo().sla_calendar_id.id
        return {
            'sla_rule_id': rule.id,
            'warn_time': warn_time,
            'limit_time': limit_time,
            'assigned': rule.assigned,
            'compute_time': rule.compute_time,
            'calendar_id': calendar_id,
            # 'kanban_state_normal': rule.kanban_state_normal,
            # 'kanban_state_blocked': rule.kanban_state_blocked,
            # 'kanban_state_done': rule.kanban_state_done,
        }

    def _set_request_sla_control_lines(self):
        """ Add SLA control lines to this request
        """
        sla_control_data = []

        # Create sla control lines for request
        for rule in self.type_id.sla_rule_ids:
            line_data = self._prepare_sla_control_line(rule)
            sla_control_data.append((0, 0, line_data))

        self.write({
            'sla_control_ids': sla_control_data,
        })
        return True

    def _update_request_sla_control_lines(self):
        """ Update warn and limit times for SLA Control Lines of this request
        """
        for control_line in self.sla_control_ids:
            rule = control_line.sla_rule_id
            # rline = self._get_sla_rule_line(rule)
            # if rline and rline.sla_calendar_id:
            #     calendar = rline.sla_calendar_id
            if rule.sla_calendar_id:
                calendar = rule.sla_calendar_id
            else:
                calendar = control_line.request_type_id.sla_calendar_id
            data = {'calendar_id': calendar.id}
            # if rline:
            #     data.update({
            #         'warn_time': rline.warn_time,
            #         'limit_time': rline.limit_time,
            #         'compute_time': rline.compute_time,
            #     })
            # else:
            data.update({
                'warn_time': rule.warn_time,
                'limit_time': rule.limit_time,
                'compute_time': rule.compute_time,
            })
            control_line.write(data)
            control_line._sla_update_state()

    def _postprocess_write_changes(self, changes):
        res = super(RequestRequest, self)._postprocess_write_changes(changes)

        if set([
            'stage_id',
            'user_id',
            # 'kanban_state'
        ]) & set(changes):
            self.sla_control_ids._trigger_active()

        if set(self._get_sla_recompute_fields()) & changes.keys():
            self._update_request_sla_control_lines()

        return res

    def _get_sla_recompute_fields(self):
        """ Have to be overridden in other addons.

            Have to return list of fields that will trigger recomputation of
            SLA time for request.
        """
        return ['category_id', 'priority']

    def _send_default_notification_sla_warning(self, event):
        if not self.sudo().type_id.send_default_notification_sla_warn:
            return
        if event.sla_rule_id != self.type_id.sla_main_rule_id:
            return
        if event.sla_control_line_id.assigned not in ('yes', 'none'):
            return
        if not event.sla_control_line_id.user_id:
            return

        self._send_default_notification__send(
            'generic_request_sla.message_request_sla_warning',
            event.sudo().sla_control_line_id.sudo().user_id.partner_id,
            event,
            lazy_subject=lambda self: _(
                "Warning! Your request %s reached SLA Warning date!"
            ) % self.name,
        )

    def _send_default_notification_sla_failed(self, event):
        if not self.sudo().type_id.send_default_notification_sla_limit:
            return
        if event.sla_rule_id != self.type_id.sla_main_rule_id:
            return
        if event.sla_control_line_id.assigned not in ('yes', 'none'):
            return
        if not event.sla_control_line_id.user_id:
            return

        self._send_default_notification__send(
            'generic_request_sla.message_request_sla_failed',
            event.sudo().sla_control_line_id.user_id.partner_id,
            event,
            lazy_subject=lambda self: _(
                "Warning! Your request %s reached SLA Limit date!"
            ) % self.name,
        )

    def handle_request_event(self, event):
        """ Place to handle request events
        """
        if event.event_type_id.code == 'sla_warning':
            self._send_default_notification_sla_warning(event)
        elif event.event_type_id.code == 'sla_failed':
            self._send_default_notification_sla_failed(event)
        return super(RequestRequest, self).handle_request_event(event)

    @api.model
    def create(self, vals):
        request: Union[Model, Any] = super(RequestRequest, self).create(vals)
        request._set_request_sla_control_lines()
        request._update_request_sla_control_lines()
        request.sla_control_ids._trigger_active()
        return request
