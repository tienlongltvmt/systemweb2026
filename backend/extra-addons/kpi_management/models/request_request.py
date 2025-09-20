from odoo import models, fields, api


class RequestRequest(models.Model):
    _inherit = 'request.request'

    kpi_objective_year_main_id = fields.Many2one('kpi.objective.year.main',
                                                 string='Mục tiêu')

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        result = super(RequestRequest, self)._prepare_request_vals_from_api(
            api_vals, author_department)
        result['kpi_objective_year_main_id'] = api_vals.get(
            'kpi_objective_year_main_id', False)
        return result
