from odoo.osv import expression
from odoo.tests.common import SavepointCase
from odoo.addons.generic_mixin.tests.common import (
    AccessRulesFixMixinST,
    ReduceLoggingMixin,
)


class RequestServiceCase(ReduceLoggingMixin,
                         AccessRulesFixMixinST,
                         SavepointCase):

    @classmethod
    def setUpClass(cls):
        super(RequestServiceCase, cls).setUpClass()
        cls.service_level_1 = cls.env.ref(
            'generic_service.generic_service_level_1')
        cls.service_level_2 = cls.env.ref(
            'generic_service.generic_service_level_2')
        cls.type_simple = cls.env.ref(
            'generic_request.request_type_simple')
        cls.stage_draft = cls.env.ref(
            'generic_request.request_stage_type_simple_draft')
        cls.stage_sent = cls.env.ref(
            'generic_request.request_stage_type_simple_sent')
        cls.request_partner = cls.env.ref('base.res_partner_2')
        cls.request_partner_fake = cls.env.ref('base.res_partner_3')
        cls.default_service = cls.env.ref(
            'generic_service.generic_service_default')
        cls.Request = cls.env['request.request']

    def test_service_access_rights(self):
        demo_user = self.env.ref('generic_request.user_demo_request')
        uenv = self.env(user=demo_user)

        # No services visible for request user
        self.assertFalse(uenv['generic.service'].search([]))

        # Subscribe demo user to service 'Default'
        self.default_service.message_subscribe(
            partner_ids=demo_user.partner_id.ids)

        # Check that now service 'Default' is visible for demo user
        self.assertIn(self.default_service, uenv['generic.service'].search([]))

    def test_request_onchange_service(self):

        # Category for simple type
        category_tech = self.env.ref(
            'generic_request.request_category_demo_technical_configuration')

        # Create new (empty) request
        request = self.Request.new({})
        self.assertFalse(request.stage_id)
        self.assertFalse(request.type_id)
        self.assertFalse(request.category_id)
        self.assertFalse(request.service_id)

        res = request._onchange_category_type()

        self.assertEqual(
            res['domain']['type_id'],
            expression.AND([
                [('category_ids', '=', False),
                 ('start_stage_id', '!=', False)],
                [('service_ids', '=', False)],
            ])
        )
        self.assertEqual(
            res['domain']['category_id'],
            expression.AND([
                [], [('service_ids', '=', False)],
            ])
        )

        # Set service 'Default for request
        request.service_id = self.default_service
        res = request._onchange_category_type()

        # Ensure that request type was cleared (it is not allowed for selected
        # service)
        self.assertEqual(request.service_id, self.default_service)
        self.assertFalse(request.category_id)
        self.assertFalse(request.type_id)

        request.category_id = category_tech
        res = request._onchange_category_type()
        self.assertEqual(request.service_id, self.default_service)
        self.assertFalse(request.type_id)
        self.assertEqual(request.category_id, category_tech)

        self.assertEqual(
            res['domain']['type_id'],
            expression.AND([
                [('category_ids', '=', category_tech.id),
                 ('start_stage_id', '!=', False)],
                [('service_ids', '=', self.default_service.id)],
            ])
        )
        self.assertEqual(
            res['domain']['category_id'],
            expression.AND([
                [],
                [('service_ids', '=', self.default_service.id)],
            ])
        )

    def test_request_service_change(self):
        rent_service = self.env.ref(
            'generic_service.generic_service_rent_notebook')
        self.type_simple.service_ids += rent_service

        request = self.Request.create({
            'type_id': self.type_simple.id,
            'service_id': self.default_service.id,
            'request_text': 'test',
        })
        self.assertEqual(request.can_change_service, True)
        self.assertNotIn(
            'service-changed',
            request.request_event_ids.mapped('event_code'))

        request.service_id = rent_service

        self.assertIn(
            'service-changed',
            request.request_event_ids.mapped('event_code'))
        self.assertEqual(
            request.request_event_ids.sorted()[0].event_code,
            'service-changed')
        self.assertEqual(
            request.request_event_ids.sorted()[0].old_service_id,
            self.default_service)
        self.assertEqual(
            request.request_event_ids.sorted()[0].new_service_id,
            rent_service)

    def test_request_no_service_level(self):

        # request
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'request_text': 'test',
        })

        # ensure no service level
        self.assertFalse(request.service_level_id)

        # request with partner
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'partner_id': self.request_partner_fake.id,
            'request_text': 'test',
        })

        # ensure no service level
        self.assertFalse(request.service_level_id)

    def test_request_author_service_level(self):

        # set service level 1 for request author
        self.env.user.partner_id.service_level_id = self.service_level_1.id

        # request without partner
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'request_text': 'test',
        })

        # ensure author service level
        self.assertEqual(request.service_level_id.id, self.service_level_1.id)

        # request with partner
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'partner_id': self.request_partner_fake.id,
            'request_text': 'test',
        })

        # ensure no service level (partner no service level)
        self.assertFalse(request.service_level_id)

    def test_request_partner_service_level(self):

        # set service level 1 for request author
        self.env.user.partner_id.service_level_id = self.service_level_1.id

        # request without partner
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'request_text': 'test',
        })

        # ensure author service level
        self.assertEqual(request.service_level_id.id, self.service_level_1.id)

        # request with partner
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'partner_id': self.request_partner.id,
            'request_text': 'test',
        })

        # ensure partner service level
        self.assertEqual(request.service_level_id.id, self.service_level_2.id)

    def test_write_request_partner_service_level(self):

        # set service level 1 for request author
        self.env.user.partner_id.service_level_id = self.service_level_1.id

        # request without partner
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'request_text': 'test',
        })

        # ensure author service level
        self.assertEqual(request.service_level_id.id, self.service_level_1.id)

        # relate partner to request
        request.partner_id = self.request_partner.id

        # ensure partner service level
        self.assertEqual(request.service_level_id.id, self.service_level_2.id)

        # relate partner to request
        request.partner_id = False

        # ensure author service level
        self.assertEqual(request.service_level_id.id, self.service_level_1.id)

        # relate partner to request
        request.partner_id = self.request_partner_fake.id

        # ensure False service level
        self.assertFalse(request.service_level_id)

    def test_can_change_service(self):
        request = self.Request.create({
            'type_id': self.type_simple.id,
            'request_text': 'test',
        })

        self.assertEqual(request.stage_id, self.stage_draft)
        self.assertEqual(request.can_change_service, True)

        request.stage_id = self.stage_sent
        self.assertEqual(request.stage_id, self.stage_sent)
        self.assertEqual(request.can_change_service, False)

    def test_service_id_domain_new_record(self):
        request = self.Request.new({
            'request_text': 'test',
        })
        self.assertEqual(
            request.service_id_domain, "[]")

        request.type_id = self.type_simple
        self.assertEqual(
            request.service_id_domain, "[]")

    def test_service_id_domain_created_record(self):
        request = self.Request.create({
            'request_text': 'test',
            'type_id': self.type_simple.id,
        })
        self.assertEqual(
            request.service_id_domain,
            '[["request_type_ids", "=", %s]]' % self.type_simple.id)

        search_res = self.env['generic.service'].with_context(
            request_service_id_domain=request.service_id_domain,
        ).name_search()
        expected_res = self.env['generic.service'].search(
            [('request_type_ids', '=', self.type_simple.id)],
        )

        self.assertEqual(
            {s[0] for s in search_res},
            set(expected_res.ids))
