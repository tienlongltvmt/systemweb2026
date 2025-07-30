from odoo.addons.crnd_wsd.tests.phantom_common import (
    TestPhantomTour
)


class TestWebsiteServiceDeskService(TestPhantomTour):

    def setUp(self):
        super(TestWebsiteServiceDeskService, self).setUp()
        self.user_demo = self.env.ref(
            'crnd_wsd.user_demo_service_desk_website')
        self.group_portal = self.env.ref('base.group_portal')

    def test_tour_request_new(self):
        self.assertIn(self.group_portal, self.user_demo.groups_id)

        # TODO: refactor demo data to avoid using non-demo data
        # show on website notebook rent service
        self.env.ref('crnd_service_desk.request_type_incident').write({
            'website_published': True,
            'service_ids': [(4, self.env.ref(
                'generic_service.generic_service_default').id)],
            'category_ids': [(4, self.env.ref(
                'crnd_wsd.'
                'request_category_demo_website_support').id)],
        })
        self.env.ref('generic_service.generic_service_rent_notebook').write({
            'request_type_ids': [
                (4, self.env.ref(
                    'crnd_service_desk.request_type_incident').id),
            ],
            'category_ids': [
                (4, self.env.ref(
                    'crnd_wsd.'
                    'request_category_demo_website_support').id),
            ],
            'website_published': True,
        })

        new_requests = self._test_phantom_tour_requests(
            '/', 'crnd_wsd_service_tour_request_new_with_service',
            login=self.user_demo.login)

        self.assertEqual(len(new_requests), 1)
        self.assertTrue(
            new_requests.request_text.startswith(
                u'<h1>Test incident request</h1>'))
        self.assertEqual(
            new_requests.service_id,
            self.env.ref('generic_service.generic_service_default'))
