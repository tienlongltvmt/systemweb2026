import logging

from odoo import models, fields, api

_logger = logging.getLogger(__name__)


class RequestRequest(models.Model):
    _inherit = 'request.request'

    calendar_event_ids = fields.One2many(
        'calendar.event',
        'res_id',
        string='Meetings',
        domain=lambda self, *a, **k: [('res_model', '=', self._name)]
        )  # TODO: Deprecated - need to remove
    meeting_count = fields.Integer(compute='_compute_meeting_count')  # TODO: Deprecated - need to remove

    @api.depends()
    def _compute_meeting_count(self):
        meeting_data = self.env['calendar.event'].sudo().read_group(
            [('res_model', '=', self._name), ('res_id', 'in', self.ids)],
            ['res_id'], ['res_id']
        )
        mapped_data = {m['res_id']: m['res_id_count'] for m in meeting_data}
        for request in self:
            request.meeting_count = mapped_data.get(request.id, 0)

    def _get_view_related_meeting_context(self):
        default_partners = [
            (4, self.author_id.id),
            (4, self.env.user.partner_id.id),
        ]
        if self.user_id:
            default_partners += [(4, self.user_id.partner_id.id)]

        return {
            'default_partner_ids': default_partners,
            'default_res_id': self.id,
            'default_res_model': self._name,
        }

    def action_view_related_meeting(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'calendar.action_calendar_event',
            context=self._get_view_related_meeting_context(),
            domain=[('res_id', '=', self.id)])
