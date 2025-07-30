import logging

from odoo.tests.common import SavepointCase
from odoo.addons.generic_mixin.tests.common import ReduceLoggingMixin

_logger = logging.getLogger(__name__)


class TestRequestFieldCase(ReduceLoggingMixin, SavepointCase):

    @classmethod
    def setUpClass(cls):
        super(TestRequestFieldCase, cls).setUpClass()

        cls.simple_type = cls.env.ref(
            'generic_request.request_type_simple')
        cls.field_type = cls.env.ref(
            'generic_request_field.request_type_field')
        cls.stage_field_new = cls.env.ref(
            'generic_request_field.request_stage_type_field_new')

        cls.request_field_memory = cls.env.ref(
            'generic_request_field.request_stage_field_memory')
        cls.request_field_cpu = cls.env.ref(
            'generic_request_field.request_stage_field_cpu')
        cls.request_field_hdd = cls.env.ref(
            'generic_request_field.request_stage_field_hdd')
        cls.request_field_os = cls.env.ref(
            'generic_request_field.request_stage_field_os')
        cls.request_field_comment = cls.env.ref(
            'generic_request_field.request_stage_field_comment')

        cls.request_category_demo = cls.env.ref(
            'generic_request.request_category_demo')
        cls.request_category_demo_technical = cls.env.ref(
            'generic_request.request_category_demo_technical')
