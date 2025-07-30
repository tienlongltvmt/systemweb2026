from odoo import models, fields, api, _
from odoo.exceptions import ValidationError, MissingError


class RequestWarning(models.Model):
    _name = 'request.config.warning'
    _description = 'Request Config Warning'
    _order = 'sla_from'

    name = fields.Char(string=_('Name'), default=_('New'), required=True)
    sla_from = fields.Integer(string=_('SLA From'), default=0, required=True)
    warning_before_deadline = fields.Integer(string=_('Warning before deadline'), default=0, required=True)
    warning_over_deadline = fields.Integer(string=_('Warning over deadline'), default=0, required=True)

    def update_name(self):
        for r in self:
            r.write({'name': _('Config Warning Time %s') % f'{r.id:03}'})
        return True

    @api.model_create_multi
    @api.returns('self', lambda value: value.id)
    def create(self, vals_list):
        records = super().create(vals_list)
        records.update_name()
        return records
