import json
import logging

from odoo.exceptions import ValidationError

from .common import TestRequestFieldCase

_logger = logging.getLogger(__name__)

FIELD_NOT_FOUND = 'field not found'


class TestRequestField(TestRequestFieldCase):

    @classmethod
    def setUpClass(cls):
        super(TestRequestField, cls).setUpClass()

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

    def test_request_field_name_changed(self):
        field = self.env.ref('generic_request_field.request_stage_field_cpu')

        self.assertEqual(field.name, 'CPU')
        self.assertEqual(field.code, 'cpu')

        field.name = 'Field CPU'
        field._onchange_mixin_name_set_code()

        # Ensure field code is not changed for existing record
        self.assertEqual(field.name, 'Field CPU')
        self.assertEqual(field.code, 'cpu')

        # Code have to be automatically generated for new records
        field2 = self.env['request.field'].new({
            'request_type_id': field.request_type_id.id,
            'name': 'My New Field',
        })
        field2._onchange_mixin_name_set_code()
        self.assertEqual(field2.name, 'My New Field')
        self.assertEqual(field2.code, 'my-new-field')

        # Ensure that code is not changed if it was already set
        field2.name = 'My New Field Renamed'
        field2._onchange_mixin_name_set_code()
        self.assertEqual(field2.name, 'My New Field Renamed')
        self.assertEqual(field2.code, 'my-new-field')

    def test_request_field(self):
        Request = self.env['request.request']

        # Create request with simple_type
        request = Request.new({
            'type_id': self.simple_type.id,
            'request_text': 'Request Fields text',
        })

        # Run onchange and see no values generated (simple type have no fields)
        request.onchange_type_id_fields()
        self.assertFalse(request.value_ids)

        # Set type that contains fields
        request.type_id = self.field_type

        # Run onchange and ensure that field values added
        request.onchange_type_id_fields()
        self.assertTrue(request.value_ids)

        # Test that right fields used
        fields = request.value_ids.mapped('field_id.name')
        self.assertEqual(len(request.value_ids), 5)
        self.assertIn('Memory', fields)
        self.assertIn('CPU', fields)
        self.assertIn('HDD', fields)
        self.assertIn('OS', fields)
        self.assertIn('Comment', fields)

        # map values to field codes
        values = {v.field_id.code: v.value for v in request.value_ids}

        # Ensure default values set
        self.assertEqual(values['memory'], '4 GB')
        self.assertFalse(values['cpu'])
        self.assertEqual(values['hdd'], '30 GB')
        self.assertFalse(values['os'])
        self.assertFalse(values['comment'])

    def test_request_get_fields_data(self):
        Request = self.env['request.request']

        # Create request with simple_type
        request = Request.new({
            'type_id': self.field_type.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # map values to field codes
        values = request.get_fields_data()

        # Ensure default values set
        self.assertEqual(values['memory'], '4 GB')
        self.assertFalse(values['cpu'])
        self.assertEqual(values['hdd'], '30 GB')
        self.assertFalse(values['os'])
        self.assertFalse(values['comment'])

    def test_request_get_field_value(self):
        Request = self.env['request.request']

        # Create request with simple_type
        request = Request.new({
            'type_id': self.field_type.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # Ensure default values set
        self.assertEqual(request.get_field_value('memory'), '4 GB')
        self.assertEqual(request.get_field_value('hdd'), '30 GB')
        self.assertIs(request.get_field_value('cpu'), False)

        # Field is present in request, so event if this field is False return
        # it unchanged
        self.assertIs(request.get_field_value('cpu', 'test'), False)

        # If field is not present in request, return default value for it
        self.assertIs(
            request.get_field_value('unexisting'), None)
        self.assertEqual(
            request.get_field_value('unexisting', 'test'), 'test')

    def test_show_data_without_category_in_field(self):
        Request = self.env['request.request']

        # Create request with field_type
        request = Request.new({
            'type_id': self.field_type.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND), '4 GB')
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('cpu', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value(
            'comment', FIELD_NOT_FOUND), False)

    def test_show_data_with_category_in_field(self):
        Request = self.env['request.request']

        # Create request with field_type
        request = Request.new({
            'type_id': self.field_type.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND), '4 GB')
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('cpu', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value(
            'comment', FIELD_NOT_FOUND), False)

        # Add categories to type of requests
        self.field_type.write({
            'category_ids': [(4, self.request_category_demo.id),
                             (4, self.request_category_demo_technical.id)]
        })

        # Add category to memory field
        self.request_field_memory.write({
            'category_ids': [(4, self.request_category_demo.id)]
        })

        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        # and memory field not in request
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('cpu', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND),
            FIELD_NOT_FOUND
        )

        # Add category to cpu field
        self.request_field_cpu.write({
            'category_ids': [(4, self.request_category_demo_technical.id)]
        })

        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        # and memory and cpu fields not in request
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)
        self.assertEqual(
            request.get_field_value('cpu', FIELD_NOT_FOUND), FIELD_NOT_FOUND)
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND),
            FIELD_NOT_FOUND
        )

    def test_show_data_with_category_in_field_and_request(self):

        # Add categories to type of requests
        self.field_type.write({
            'category_ids': [(4, self.request_category_demo.id),
                             (4, self.request_category_demo_technical.id)]
        })

        Request = self.env['request.request']
        # Create request with field_type
        request = Request.new({
            'type_id': self.field_type.id,
            'category_id': self.request_category_demo.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND), '4 GB')
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('cpu', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)

        # Add category to cpu field
        self.request_field_cpu.write({
            'category_ids': [(4, self.request_category_demo_technical.id)]
        })

        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        # and only cpu fields not in request
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)
        self.assertEqual(
            request.get_field_value('cpu', FIELD_NOT_FOUND), FIELD_NOT_FOUND)
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND), '4 GB'
        )

        # Add category to cpu field
        self.request_field_memory.write({
            'category_ids': [(4, self.request_category_demo_technical.id)]
        })

        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        # and memory and cpu fields not in request
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)
        self.assertEqual(
            request.get_field_value('cpu', FIELD_NOT_FOUND), FIELD_NOT_FOUND)
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND),
            FIELD_NOT_FOUND
        )

        # Add category to cpu field
        self.request_field_memory.write({
            'category_ids': [(4, self.request_category_demo.id)]
        })

        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        # and only cpu fields not in request
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)
        self.assertEqual(
            request.get_field_value('cpu', FIELD_NOT_FOUND), FIELD_NOT_FOUND)
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND), '4 GB'
        )

    def test_constrains_category_in_field(self):

        # Add categories to type of requests
        self.field_type.write({
            'category_ids': [(4, self.request_category_demo.id)]
        })

        Request = self.env['request.request']
        # Create request with field_type
        request = Request.new({
            'type_id': self.field_type.id,
            'category_id': self.request_category_demo.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND), '4 GB')
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('cpu', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)

        # Ensure ValidationError if add category to memory field
        with self.assertRaises(ValidationError):
            self.request_field_memory.write({
                'category_ids': [(4, self.request_category_demo_technical.id)]
            })

        # Unlink category from memory field
        self.request_field_memory.write({'category_ids': [(5, )]})
        self.assertEqual(self.request_field_memory.category_ids.ids, [])

        # Add categories to type of requests
        self.field_type.write({
            'category_ids': [(4, self.request_category_demo_technical.id)]
        })

        # Add category to memory field
        self.request_field_memory.write({
            'category_ids': [(4, self.request_category_demo_technical.id)]
        })

        # Ensure the category was added
        self.assertEqual(
            self.request_field_memory.category_ids.ids,
            [self.request_category_demo_technical.id]
        )

    def test_constrains_category_in_request_type(self):
        # Add categories to type of requests
        self.field_type.write({
            'category_ids': [(4, self.request_category_demo.id),
                             (4, self.request_category_demo_technical.id)]
        })

        Request = self.env['request.request']
        # Create request with field_type
        request = Request.new({
            'type_id': self.field_type.id,
            'category_id': self.request_category_demo.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # Ensure all fields without category in request
        self.assertEqual(
            request.get_field_value('memory', FIELD_NOT_FOUND), '4 GB')
        self.assertEqual(
            request.get_field_value('hdd', FIELD_NOT_FOUND), '30 GB')
        self.assertIs(request.get_field_value('cpu', FIELD_NOT_FOUND), False)
        self.assertIs(request.get_field_value('os', FIELD_NOT_FOUND), False)

        # Add categories to memory field
        self.request_field_memory.write({
            'category_ids': [(4, self.request_category_demo_technical.id)]
        })

        # Ensure ValidationError if remove category from type of requests
        with self.assertRaises(ValidationError):
            self.field_type.write({
                'category_ids': [(3, self.request_category_demo_technical.id)]
            })

    def test_request_fields_json(self):
        Request = self.env['request.request']

        # Create request with fields type
        request = Request.new({
            'type_id': self.field_type.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        # map values to field codes
        self.assertTrue(request.request_has_fields_top)
        self.assertTrue(request.request_has_fields_bottom)

        fields_top = json.loads(request.request_fields_json_top)
        fields_bottom = json.loads(request.request_fields_json_bottom)

        # Ensure fields by position 'top'
        self.assertIn(
            str(self.request_field_memory.id), fields_top['fields_info'])
        self.assertIn(
            str(self.request_field_cpu.id), fields_top['fields_info'])
        self.assertIn(
            str(self.request_field_hdd.id), fields_top['fields_info'])
        self.assertIn(
            str(self.request_field_os.id), fields_top['fields_info'])
        self.assertNotIn(
            str(self.request_field_comment.id), fields_top['fields_info'])
        self.assertEqual(
            [self.request_field_cpu.id,
             self.request_field_memory.id,
             self.request_field_hdd.id,
             self.request_field_os.id],
            fields_top['fields_order'])

        # Ensure fields by position 'bottom'
        self.assertNotIn(
            str(self.request_field_memory.id), fields_bottom['fields_info'])
        self.assertNotIn(
            str(self.request_field_cpu.id), fields_bottom['fields_info'])
        self.assertNotIn(
            str(self.request_field_hdd.id), fields_bottom['fields_info'])
        self.assertNotIn(
            str(self.request_field_os.id), fields_bottom['fields_info'])
        self.assertIn(
            str(self.request_field_comment.id), fields_bottom['fields_info'])
        self.assertEqual(
            [self.request_field_comment.id],
            fields_bottom['fields_order'])

        f_info_top = fields_top['fields_info']
        f_info_bottom = fields_bottom['fields_info']
        # Ensure default values are set
        self.assertEqual(
            f_info_top[str(self.request_field_memory.id)]['value'], '4 GB')
        self.assertFalse(
            f_info_top[str(self.request_field_cpu.id)]['value'])
        self.assertEqual(
            f_info_top[str(self.request_field_hdd.id)]['value'], '30 GB')
        self.assertFalse(
            f_info_top[str(self.request_field_os.id)]['value'])
        self.assertFalse(
            f_info_bottom[str(self.request_field_comment.id)]['value'])

        # Change some values
        f_info_top[str(self.request_field_cpu.id)]['value'] = '42'
        f_info_bottom[str(self.request_field_comment.id)]['value'] = 'Hello!'

        # Try to save request:
        request = Request.create({
            'type_id': self.field_type.id,
            'request_text': 'Request Fields text',
            'request_fields_json_top': json.dumps(fields_top),
            'request_fields_json_bottom': json.dumps(fields_bottom),
        })

        # check written values
        values = request.get_fields_data()

        # Ensure default values set
        self.assertEqual(values['memory'], '4 GB')
        self.assertEqual(values['cpu'], '42')
        self.assertEqual(values['hdd'], '30 GB')
        self.assertFalse(values['os'])
        self.assertEqual(values['comment'], 'Hello!')

    def test_request_fields_json_validation(self):
        Request = self.env['request.request']

        # Create request with fields type
        request = Request.new({
            'type_id': self.field_type.id,
            'request_text': 'Request Fields text',
        })
        request.onchange_type_id_fields()

        fields_top = json.loads(request.request_fields_json_top)
        fields_bottom = json.loads(request.request_fields_json_bottom)
        f_info_bottom = fields_bottom['fields_info']

        # Change some values
        f_info_bottom[str(self.request_field_comment.id)]['value'] = 'Hello!'

        # Try to create request without value for CPU
        with self.assertRaises(ValidationError):
            Request.create({
                'type_id': self.field_type.id,
                'request_text': 'Request Fields text',
                'request_fields_json_top': json.dumps(fields_top),
                'request_fields_json_bottom': json.dumps(fields_bottom),
            })
