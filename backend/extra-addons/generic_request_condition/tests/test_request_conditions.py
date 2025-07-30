import logging

from odoo import exceptions
from odoo.tests.common import SavepointCase
from odoo.addons.generic_mixin.tests.common import ReduceLoggingMixin

_logger = logging.getLogger(__name__)


class TestRequestConditions(ReduceLoggingMixin, SavepointCase):
    """Test request Simple Flow
    """

    @classmethod
    def setUpClass(cls):
        super(TestRequestConditions, cls).setUpClass()
        cls.request = cls.env.ref(
            "generic_request_condition.request_conditional_demo_1")
        cls.draft_stage = cls.env.ref(
            "generic_request_condition.request_stage_type_conditional_draft")
        cls.sent_stage = cls.env.ref(
            "generic_request_condition.request_stage_type_conditional_sent")
        cls.confirmed_stage = cls.env.ref(
            "generic_request_condition."
            "request_stage_type_conditional_confirmed")

        cls.request_manager = cls.env.ref(
            'generic_request.user_demo_request_manager')
        cls.request_categ_demo = cls.env.ref(
            'generic_request.request_category_demo')
        cls.request_categ_demo_general = cls.env.ref(
            'generic_request.request_category_demo_general')
        cls.request_categ_demo_technical = cls.env.ref(
            'generic_request.request_category_demo_technical')

    def test_request_move_conditions_raise(self):
        self.assertEqual(self.request.stage_id, self.draft_stage)

        self.request.stage_id = self.sent_stage

        self.assertEqual(self.request.stage_id, self.sent_stage)

        # Ensure that confirmed stage raises error
        with self.assertRaises(exceptions.AccessError):
            self.request.stage_id = self.confirmed_stage

    def test_request_move_conditions_no_raise(self):
        self.request.stage_id = self.sent_stage
        self.assertEqual(self.request.stage_id, self.sent_stage)

        # Fix request text
        self.request.request_text = 'confirm me'

        self.assertEqual(self.request.request_text, '<p>confirm me</p>')

        # Try to move request ot confirmed stage
        self.request.stage_id = self.confirmed_stage

        # Ensure that request is confirmed
        self.assertEqual(self.request.stage_id, self.confirmed_stage)

    def test_request_can_change_request_text_no_conditions(self):
        self.request.type_id.change_request_text_condition_ids = False
        self.assertTrue(
            self.request.with_user(
                self.request_manager).can_change_request_text)

    def test_request_can_change_request_text(self):
        self.assertFalse(
            self.request.with_user(
                self.request_manager).can_change_request_text)

        self.request.created_by_id = self.request_manager
        self.request.refresh()

        self.assertTrue(
            self.request.with_user(
                self.request_manager).can_change_request_text)

    def test_request_can_change_asignee_no_conditions(self):
        self.request.type_id.change_assignee_condition_ids = False

        # Request is no assigned
        self.assertTrue(
            self.request.with_user(self.request_manager).can_change_assignee)

        self.request.user_id = self.request_manager
        self.request.refresh()

        # Request is assigned
        self.assertTrue(
            self.request.can_change_assignee)

    def test_request_can_change_asignee(self):
        # Request is not assigned, so current user (admin) can change assignee
        self.assertTrue(
            self.request.can_change_assignee)

        # Change assigneed request manager
        self.request.user_id = self.request_manager
        self.request.refresh()

        # Now only assignee can reassign request to someone else
        self.assertFalse(
            self.request.can_change_assignee)

        mrequest = self.request.with_user(self.request_manager)
        mrequest.refresh()
        self.assertTrue(mrequest.can_change_assignee)

    def test_request_assign_raise_by_condition(self):
        self.assertTrue(
            self.request.with_user(self.request_manager).can_change_assignee)
        self.assertFalse(self.request.user_id)

        self.request.stage_id = self.sent_stage
        self.request.user_id = self.request_manager
        self.assertEqual(self.request.user_id, self.request_manager)

        # Try to assing request that already assigned
        with self.assertRaises(exceptions.UserError):
            self.request.action_request_assign()

    def test_request_can_change_category_no_conditions(self):
        self.request.type_id.change_category_condition_ids = False
        self.assertEqual(self.request.stage_id, self.draft_stage)
        self.assertEqual(self.request.category_id, self.request_categ_demo)
        self.assertTrue(self.request.can_change_category)

        # move request to sent stage
        self.request.stage_id = self.sent_stage

        # Check that changing category not allowed
        self.assertEqual(self.request.stage_id, self.sent_stage)
        self.assertEqual(self.request.category_id, self.request_categ_demo)
        self.assertFalse(self.request.can_change_category)

    def test_request_can_change_category_with_conditions(self):
        self.assertEqual(self.request.stage_id, self.draft_stage)
        self.assertTrue(self.request.can_change_category)

        self.request.stage_id = self.sent_stage
        self.assertEqual(self.request.stage_id, self.sent_stage)
        self.assertTrue(self.request.can_change_category)

        self.request.request_text = 'confirm me'
        self.request.stage_id = self.confirmed_stage
        self.assertEqual(self.request.stage_id, self.confirmed_stage)
        self.assertFalse(self.request.can_change_category)

    def test_request_can_change_deadline_no_conditions(self):
        self.request.type_id.change_deadline_condition_ids = False
        self.assertEqual(self.request.stage_id, self.draft_stage)
        self.assertTrue(self.request.can_change_deadline)

        # move request to sent stage
        self.request.stage_id = self.sent_stage

        # Check that changing deadline is not allowed
        self.assertEqual(self.request.stage_id, self.sent_stage)
        self.assertTrue(self.request.can_change_deadline)

        # move request to confirmed stage
        self.request.request_text = 'confirm me'
        self.request.stage_id = self.confirmed_stage

        # Check that changing deadline is allowed
        self.assertEqual(self.request.stage_id, self.confirmed_stage)
        self.assertFalse(self.request.can_change_deadline)

    def test_request_can_change_deadline_with_conditions(self):
        self.assertFalse(self.request.can_change_deadline)
        self.request.request_text = 'confirm me'
        self.request.invalidate_cache()
        self.assertTrue(self.request.can_change_deadline)
