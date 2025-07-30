# Created by trananhdung on 17/01/2023
# -*- coding: utf-8 -*-

from odoo import models, fields, api, _


class RequestType(models.Model):
    _inherit = 'request.type'

    protected = fields.Boolean(string=_('Protected Request Type'), default=False)

    def write(self, vals):
        old_protected = self.protected
        res = super(RequestType, self).write(vals)
        completed_status = ['closed', 'flag_cancel', 'flag_reject']
        new_protected = None
        if 'protected' in vals:
            new_protected = vals['protected']

        if old_protected != new_protected and new_protected is not None:
            search_requests = self.env['request.request'].search(
                [('root_request_id.type', '=', 'cms'), ('protected_request_type', '=', old_protected),
                 ('type_id', '=', self.id), ('status', 'not in', completed_status)])
            if search_requests:
                for rec in search_requests:
                    rec.write({
                        'protected_request_type': new_protected
                    })
        return res

    def _prepare_values_create_from_api(self, values, **kwargs):
        """

        @param values:
        @param kwargs:
        @return:
        """
        vals = super(RequestType, self)._prepare_values_create_from_api(values, **kwargs)
        vals.update(protected=values.get('protected', False))
        return vals

    def _get_detail_info(self):
        data = super()._get_detail_info()
        data.update(protected=self.protected)
        return data

    def _get_info(self):
        data = super()._get_info()
        data.update(protected=self.protected)
        return data
