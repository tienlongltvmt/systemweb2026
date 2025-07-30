from odoo.tests.common import tagged
from odoo.addons.crnd_wsd.tests.phantom_common import (
    TestPhantomTour
)


@tagged('post_install', '-at_install')
class TestCrndWsdRelatedRequest(TestPhantomTour):

    def setUp(self):
        super(TestCrndWsdRelatedRequest, self).setUp()
        self.user_demo = self.env.ref(
            'base.user_demo')

    def test_tour_crnd_wsd_related_request(self):
        self._test_phantom_tour(
            '/', 'tour_crnd_wsd_related_request',
            login=self.user_demo.login)
