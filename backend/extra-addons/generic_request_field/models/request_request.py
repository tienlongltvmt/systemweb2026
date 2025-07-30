import json
import logging

from odoo import models, fields, api, exceptions, _

_logger = logging.getLogger(__name__)


# TODO: Deprecated - need to remove
class RequestRequest(models.Model):
    _inherit = "request.request"

    value_ids = fields.One2many(
        'request.field.value', 'request_id', string='Values',
        readonly=True)

    # Technical fields used to display values in user-friendly way
    request_fields_json_top = fields.Text(
        "Fields Info (JSON) [TOP]",
        compute='_compute_request_fields_json',
        inverse='_inverse_request_fields_json')
    request_fields_json_bottom = fields.Text(
        "Fields Info (JSON) [BOTTOM]",
        compute='_compute_request_fields_json',
        inverse='_inverse_request_fields_json')
    request_has_fields_top = fields.Boolean(
        compute='_compute_request_fields_json', readonly=True)
    request_has_fields_bottom = fields.Boolean(
        compute='_compute_request_fields_json', readonly=True)

    @api.depends('value_ids')
    def _compute_request_fields_json(self):
        for record in self:
            values_top = record.value_ids.filtered(
                lambda r: r.field_id.position == 'before')
            values_bottom = record.value_ids.filtered(
                lambda r: r.field_id.position == 'after')
            record.request_fields_json_top = json.dumps(
                values_top.convert_to_fields_info())
            record.request_fields_json_bottom = json.dumps(
                values_bottom.convert_to_fields_info())
            record.request_has_fields_top = bool(values_top)
            record.request_has_fields_bottom = bool(values_bottom)

    def _inverse_request_fields_json(self):
        RequestFieldValue = self.env['request.field.value']
        for record in self:
            values_map = {
                val.field_id.id: val for val in record.value_ids
            }
            if record.request_fields_json_top:
                json_data = json.loads(record.request_fields_json_top)
                for data in json_data['fields_info'].values():
                    field_id = data['field_id']
                    if field_id in values_map:
                        values_map[field_id].value = data['value']
                    else:
                        values_map[field_id] = RequestFieldValue.new({
                            'field_id': field_id,
                            'value': data['value'],
                        })
            if record.request_fields_json_bottom:
                json_data = json.loads(record.request_fields_json_bottom)
                for data in json_data['fields_info'].values():
                    field_id = data['field_id']
                    if field_id in values_map:
                        values_map[field_id].value = data['value']
                    else:
                        values_map[field_id] = RequestFieldValue.new({
                            'field_id': field_id,
                            'value': data['value'],
                        })
            values = RequestFieldValue.browse([])
            for val in values_map.values():
                values += val

            errors = values.validate_values()
            if errors:
                msg = ""
                for err in errors.values():
                    msg += "- %s\n" % err
                raise exceptions.ValidationError(_(
                    "There is following errors in request fields:\n"
                    "%s") % msg)

            record.value_ids = values

    def _helper_onchange_get_fields_search_context(self):
        return {
            'category': self.category_id,
        }

    @api.onchange('type_id', 'category_id')
    def onchange_type_id_fields(self):
        # TODO: May be it have sens to refactor code to remove this onchange,
        #       because field values could be managed also by
        #       json helpers (via javascript widget)
        RequestFieldValue = self.env['request.field.value']
        for record in self:
            values = RequestFieldValue.browse([])
            request_fields = record.type_id._get_request_fields(
                self._helper_onchange_get_fields_search_context())
            for field in request_fields:
                values |= RequestFieldValue.new({
                    'field_id': field.id,
                    'value': field.default,
                })
            record.value_ids = values

    def get_field_value(self, field_name, default=None):
        """ Get value for specified field.
            If no such field found - return default
        """
        self.ensure_one()
        for v in self.value_ids:
            if v.field_id.code == field_name:
                return v.value
        return default

    def get_fields_data(self):
        self.ensure_one()
        # TODO: implement some sort of caching as dictionary
        return {v.field_id.code: v.value for v in self.value_ids}
