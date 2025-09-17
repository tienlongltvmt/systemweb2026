from odoo import models, fields, api


class RequestRequest(models.Model):
    _inherit = 'request.request'

    kpi_objective_id = fields.Many2one('kpi.objective', string='Mục tiêu')

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        result = super(RequestRequest, self)._prepare_request_vals_from_api(api_vals, author_department)
        result['kpi_objective_id'] = api_vals.get('kpi_objective_id', False)
        return result
