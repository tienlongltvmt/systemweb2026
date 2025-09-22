from odoo import models, fields, api


class RequestRequest(models.Model):
    _inherit = 'request.request'

    kpi_objective_year_main_id = fields.Many2one('kpi.objective.year.main',
                                                 string='Mục tiêu')
    kpi_plan_id = fields.Many2one('kpi.plan.month.main',
                                                 string='Kế hoạch tháng')
    kpi_assign_id = fields.Many2one('kpi.assign.month.main',
                                  string='Bảng giao KPI')
    # phục vụ cho gant chart KH công việc và bảng giao
    execution_start_date = fields.Date(string="Ngày bắt đầu thực hiện")
    execution_end_date = fields.Date(string="Ngày hoàn thành thực hiện")

    def _prepare_request_vals_from_api(self, api_vals, author_department):
        result = super(RequestRequest, self)._prepare_request_vals_from_api(
            api_vals, author_department)
        result['kpi_objective_year_main_id'] = api_vals.get(
            'kpi_objective_year_main_id', False)
        result['kpi_plan_id'] = api_vals.get('kpi_plan_id', False)
        result['execution_start_date'] = api_vals.get('execution_start_date', False)
        result['execution_end_date'] = api_vals.get('execution_end_date', False)
        result['kpi_assign_id'] = api_vals.get('kpi_assign_id', False)
        return result
