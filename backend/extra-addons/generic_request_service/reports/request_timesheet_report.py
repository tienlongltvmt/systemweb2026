from odoo import models, fields


class RequestTimesheetReport(models.Model):
    _inherit = "request.timesheet.report"

    request_service_id = fields.Many2one(
        'generic.service', readonly=True)

    def _get_request_fields(self):
        """ Get list of fields to read from request.
            Return: [(request_field, select_as_field)]
        """
        res = super(RequestTimesheetReport, self)._get_request_fields()
        return res + [
            ('service_id', 'request_service_id'),
        ]
