from odoo import models, fields


class RequestCreationTemplateService(models.Model):
    _inherit = 'request.creation.template'

    request_service_id = fields.Many2one('generic.service')

    def _prepare_request_data(self):
        res = super(
            RequestCreationTemplateService, self)._prepare_request_data()
        res.update({
            'service_id': self.request_service_id.id
        })
        return res
