from odoo.addons.crnd_wsd.tests.phantom_common import (
    TestPhantomTour
)


class TestCrndWsdSubrequest(TestPhantomTour):

    def setUp(self):
        super(TestCrndWsdSubrequest, self).setUp()
        self.user_demo = self.env.ref(
            'crnd_wsd.user_demo_service_desk_website')

    def test_tour_crnd_wsd_subrequest(self):
        self._test_phantom_tour(
            '/', 'tour_crnd_wsd_subrequest',
            login=self.user_demo.login)

    def test_tour_crnd_wsd_subrequest_additional(self):
        self._test_phantom_tour(
            '/', 'tour_crnd_wsd_subrequest_additional',
            login=self.user_demo.login)
