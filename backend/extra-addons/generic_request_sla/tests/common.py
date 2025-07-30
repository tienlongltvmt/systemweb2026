from odoo.tests.common import SavepointCase
from odoo.tools.misc import mute_logger
from odoo.addons.generic_mixin.tests.common import (
    AccessRulesFixMixinST,
    ReduceLoggingMixin,
)


class RequestSLACase(ReduceLoggingMixin, AccessRulesFixMixinST, SavepointCase):

    @classmethod
    def setUpClass(cls):
        super(RequestSLACase, cls).setUpClass()
        cls.env.user.tz = 'UTC'

        cls.cron_update_state = cls.env.ref(
            'generic_request_sla.ir_cron_request_sla_update_state')

        # Request Type
        cls.sla_type = cls.env.ref(
            'generic_request_sla_log.request_type_sla')

        # Categories
        cls.request_category_general = cls.env.ref(
            'generic_request.request_category_demo_general')
        cls.request_category_support = cls.env.ref(
            'generic_request.request_category_demo_support')
        cls.request_category_technical = cls.env.ref(
            'generic_request.request_category_demo_technical')

        # Stages
        cls.stage_draft = cls.env.ref(
            'generic_request_sla_log.request_stage_type_sla_draft')
        cls.stage_sent = cls.env.ref(
            'generic_request_sla_log.request_stage_type_sla_sent')
        cls.stage_confirmed = cls.env.ref(
            'generic_request_sla_log.request_stage_type_sla_confirmed')
        cls.stage_rejected = cls.env.ref(
            'generic_request_sla_log.request_stage_type_sla_rejected')

        # SLA rules
        cls.sla_draft = cls.env.ref(
            'generic_request_sla.request_sla_rule_8h_in_draft')
        cls.sla_sent_unassigned = cls.env.ref(
            'generic_request_sla.request_sla_rule_2h_unassigned')
        cls.sla_sent_assigned = cls.env.ref(
            'generic_request_sla.request_sla_rule_4h_assigned')

        # SLA rule lines
        cls.sla_draft_support = cls.env.ref(
            'generic_request_sla.request_sla_rule_8h_in_draft_support')
        cls.sla_draft_technical = cls.env.ref(
            'generic_request_sla.request_sla_rule_8h_in_draft_technical')

        # Users
        cls.demo_user = cls.env.ref('base.user_demo')
        cls.request_user = cls.env.ref(
            'generic_request.user_demo_request')
        cls.request_manager = cls.env.ref(
            'generic_request.user_demo_request_manager')
        cls.request_manager_2 = cls.env.ref(
            'generic_request.user_demo_request_manager_2')

        cls.sla_type.message_subscribe(
            partner_ids=cls.request_user.partner_id.ids)

        # Calendar
        cls.sla_calendar = cls.env.ref(
            'generic_request_sla_log.example_sla_calendar')
        cls.sla_calendar.tz = 'UTC'

    def run(self, *args, **kwargs):
        # Hide unnecessary log output
        with mute_logger('odoo.models.unlink',
                         'odoo.addons.mail.models.mail_mail'):
            return super(RequestSLACase, self).run(*args, **kwargs)

    def _get_sla_control(self, request, rule):
        return request.sla_control_ids.filtered(
            lambda r: r.sla_rule_id == rule)
