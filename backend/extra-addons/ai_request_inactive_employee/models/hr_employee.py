from odoo import models, fields
from odoo.tools import misc


class HrEmployee(models.Model):
    _inherit = "hr.employee"

    request_ids = fields.Many2many(comodel_name='request.request', compute='_compute_request_ids')

    def _compute_request_ids(self):
        domain = [
            ('closed', '=', False),
            ('user_id', 'in', self.mapped('user_id').ids)
        ]
        requests = self.env['request.request'].search(domain)

        request_dict = {}
        for request in requests:
            if not request_dict.get(request.user_id.id, False):
                request_dict[request.user_id.id] = []
            request_dict[request.user_id.id].append(request.id)

        for employee in self:
            request_ids = request_dict.get(employee.user_id.id, [])
            employee.request_ids = [(6, 0, request_ids)]

    def get_related_request_url(self, request):
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_url')
        request_url = base_url + '/detail-request/' + str(request.id)
        return request_url

    def get_format_deadline_date(self, request):
        if request.deadline_date:
            dt_format = self.env['res.lang'].search([('code', '=', "vi_VN")]).datetime_for_mail_template
            return misc.format_datetime(self.env, request.deadline_date, lang_code="vi_VN", dt_format=dt_format)
        return ''
