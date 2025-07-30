import time
import datetime

from odoo import models, fields
from odoo.addons.generic_request.tools.jinja import render_jinja_string

DEFAULT_ARCH_BASE = (
    "<?xml version='1.0'?>"
    "\n<t name='' t-name=''>"
    "\n\t<t t-esc='request.request_text'/>"
    "\n\t"
    "\n\t<!-- Variables available: -->"
    "\n\t<!-- <t t-esc='user.name'/> -->"
    "\n\t<!-- <t t-esc='request.name'/> -->"
    "\n\t<!-- <t t-esc='env'/> -->"
    "\n\t<!-- <t t-esc='time'/> -->"
    "\n\t<!-- <t t-esc='datetime'/> -->"
    "\n</t>")


# TODO: Deprecated - need to remove
class RequestStageRouteAction(models.Model):
    _inherit = "request.event.action"

    act_type = fields.Selection(selection_add=[('subrequest', 'Subrequest')],
                                ondelete={'subrequest': 'cascade'})

    # Subrequest info
    subrequest_type_id = fields.Many2one(
        'request.type', 'Subrequest type', ondelete='restrict',
        tracking=True)
    subrequest_category_id = fields.Many2one(
        'request.category', 'Subrequest Category',
        ondelete='restrict', tracking=True)
    subrequest_start_stage_id = fields.Many2one(
        'request.stage', 'Subrequest stage',
        related='subrequest_type_id.start_stage_id',
        tracking=True)
    subrequest_subscribe_partner_ids = fields.Many2many(
        'res.partner',
        'request_route_action_subrequest_subscribe_partner_rel',
        'action_id', 'partner_id', 'Subrequest subscribe partners')
    subrequest_subscribe_channel_ids = fields.Many2many(
        'mail.channel',
        'request_route_action_subrequest_subscribe_channel_rel',
        'action_id', 'channel_id', 'Subrequest subscribe channels')
    subrequest_trigger_route_id = fields.Many2one(
        'request.stage.route', 'Subrequest trigger route',
        ondelete='restrict', tracking=True)
    subrequest_text = fields.Html(
        help="You can use jinja2 placeholders in this field"
    )
    subrequest_text_template_id = fields.Many2one(
        'ir.ui.view', ondelete='restrict', domain=[('type', '=', 'qweb')],
        context={
            'default_type': 'qweb',
            'default_arch_base': DEFAULT_ARCH_BASE},
        tracking=True)
    subrequest_same_author = fields.Boolean()
    subrequest_same_deadline = fields.Boolean()

    def _run_subrequest_prepare_data(self, request, event):
        res = {
            'type_id': self.subrequest_type_id.id,
            'category_id': self.subrequest_category_id.id,
            'parent_id': request.id,
        }

        # Apply template for request_text for subrequest
        if self.subrequest_text_template_id:
            val = {
                'user': self.env.user,
                'env': self.env,
                'request': request,
                'time': time,
                'datetime': datetime,
            }
            res['request_text'] = self.subrequest_text_template_id.render(val)
        else:
            res['request_text'] = render_jinja_string(
                self.subrequest_text,
                dict(self.env.context,
                     request=request,
                     object=request,
                     event=event),
            )

        # Update author of subrequest if required
        if self.subrequest_same_author:
            res['author_id'] = request.author_id.id

        # Update deadline of subrequest
        if self.subrequest_same_deadline:
            res['deadline_date'] = request.deadline_date

        return res

    def _run_subrequest_create_subrequest(self, request, event):
        return self.env['request.request'].create(
            self._run_subrequest_prepare_data(request, event))

    def _run_subrequest_postprocess_subrequest(self, request, event,
                                               subrequest):
        subrequest.message_subscribe(
            partner_ids=self.subrequest_subscribe_partner_ids.mapped('id'),
            channel_ids=self.subrequest_subscribe_channel_ids.mapped('id'))

        if self.subrequest_trigger_route_id:
            trigger_route = self.subrequest_trigger_route_id
            if subrequest.stage_id == trigger_route.stage_from_id:
                # Ensure, request was not moved to other stage yet
                subrequest.write({
                    'stage_id': trigger_route.stage_to_id.id,
                })

    def _run_subrequest(self, request, event):
        subrequest = self._run_subrequest_create_subrequest(request, event)
        self._run_subrequest_postprocess_subrequest(
            request, event, subrequest)

    def _dispatch(self, request, event):
        if self.act_type == 'subrequest' and self.subrequest_type_id:
            return self._run_subrequest(request, event)
        return super(RequestStageRouteAction, self)._dispatch(request, event)
